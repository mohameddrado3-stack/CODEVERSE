import test from 'node:test'
import assert from 'node:assert/strict'
import worker from '../.test-dist/index.js'

const ORIGIN = 'https://localhost'
const IP = '203.0.113.42'

function makeEnv(options = {}) {
  const calls = {
    ai: [],
    limits: [],
  }
  const env = {
    APP_ORIGINS: ORIGIN,
    AI_MODEL: '@cf/google/gemma-4-26b-a4b-it',
    CHAT_RATE_LIMITER: {
      async limit(input) {
        calls.limits.push(input)
        if (options.rateLimitError) throw new Error('rate limiter unavailable')
        return { success: options.rateAllowed !== false }
      },
    },
    AI: {
      async run(model, input) {
        calls.ai.push({ model, input })
        if (options.aiError) throw new Error('AI unavailable')
        if (options.aiResultsByType) {
          const prompt = input.messages?.[1]?.content ?? ''
          const type = prompt.includes('multiple-choice') ? 'mcq' : 'essay'
          const queue = options.aiResultsByType[type]
          if (Array.isArray(queue) && queue.length) return queue.shift()
        }
        if (Array.isArray(options.aiResults) && options.aiResults.length) return options.aiResults.shift()
        return options.aiResult ?? { response: 'Hello from CODEVERSE.' }
      },
    },
  }
  return { env, calls }
}

function makeRequest(path = '/chat', options = {}) {
  const headers = new Headers({
    Origin: options.origin ?? ORIGIN,
    'CF-Connecting-IP': options.ip ?? IP,
    ...(options.contentType ? { 'Content-Type': options.contentType } : { 'Content-Type': 'application/json' }),
  })
  for (const [key, value] of Object.entries(options.headers ?? {})) headers.set(key, value)
  if (options.noIp) headers.delete('CF-Connecting-IP')
  const init = {
    method: options.method ?? 'POST',
    headers,
  }
  if (options.body !== undefined) init.body = options.body
  if (options.stream !== undefined) {
    init.body = options.stream
    init.duplex = 'half'
  }
  return new Request('https://codeverse-worker.test' + path, init)
}

const validBody = {
  messages: [{ role: 'user', content: 'Explain a JavaScript closure.' }],
}


function makeExamBody(count = 10) {
  return { count, lessons: [{ id: '1-1', title: 'IT and society', content: 'Lesson material '.repeat(40) }] }
}

function makeExamBatchResult(type, count) {
  const questions = Array.from({ length: count }, (_, index) => type === 'mcq'
    ? {
        lessonId: '1-1',
        prompt: 'Which statement best explains the lesson concept ' + index + '?',
        options: ['Option one', 'Option two', 'Option three', 'Option four'],
        answerIndex: 1,
        explanation: 'Option two follows from the supplied lesson content.',
        level: index < Math.ceil(count / 3) ? 'عليا' : 'متوسط',
      }
    : {
        lessonId: '1-1',
        prompt: 'Analyze and justify the lesson concept ' + index + ' in a new situation.',
        marks: 6,
        rubric: [
          { criterion: 'Explain the key concept.', marks: 2 },
          { criterion: 'Apply it to the situation.', marks: 2 },
          { criterion: 'Justify the conclusion.', marks: 2 },
        ],
        explanation: 'The answer should use lesson evidence and show the reasoning.',
        level: index < Math.ceil(count / 3) ? 'عليا' : 'متوسط',
        modelAnswer: 'A concise answer grounded in the lesson material.',
      })
  return { response: JSON.stringify({ questions }) }
}


test('rejects an origin not present in the allowlist before using bindings', async () => {
  const { env, calls } = makeEnv()
  const response = await worker.fetch(makeRequest('/chat', { origin: 'https://untrusted.example', body: JSON.stringify(validBody) }), env)
  assert.equal(response.status, 403)
  assert.equal(calls.limits.length, 0)
  assert.equal(calls.ai.length, 0)
})

test('answers CORS preflight without invoking rate limiter or AI', async () => {
  const { env, calls } = makeEnv()
  const response = await worker.fetch(makeRequest('/chat', { method: 'OPTIONS' }), env)
  assert.equal(response.status, 204)
  assert.equal(response.headers.get('access-control-allow-origin'), ORIGIN)
  assert.equal(calls.limits.length, 0)
  assert.equal(calls.ai.length, 0)
})

test('health endpoint returns the configured model without calling AI', async () => {
  const { env, calls } = makeEnv()
  const response = await worker.fetch(makeRequest('/health', { method: 'GET' }), env)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { ok: true, model: env.AI_MODEL })
  assert.equal(calls.limits.length, 0)
  assert.equal(calls.ai.length, 0)
})

test('fails closed when the request has no client IP for rate limiting', async () => {
  const { env, calls } = makeEnv()
  const response = await worker.fetch(makeRequest('/chat', { noIp: true, body: JSON.stringify(validBody) }), env)
  assert.equal(response.status, 503)
  assert.equal(calls.limits.length, 0)
  assert.equal(calls.ai.length, 0)
})

test('rejects a request after the per-client rate limit is exceeded', async () => {
  const { env, calls } = makeEnv({ rateAllowed: false })
  const response = await worker.fetch(makeRequest('/chat', { body: JSON.stringify(validBody) }), env)
  assert.equal(response.status, 429)
  assert.equal(response.headers.get('retry-after'), '60')
  assert.equal(calls.limits.length, 1)
  assert.deepEqual(calls.limits[0], { key: IP })
  assert.equal(calls.ai.length, 0)
})

test('fails closed when the rate limiter is unavailable', async () => {
  const { env, calls } = makeEnv({ rateLimitError: true })
  const response = await worker.fetch(makeRequest('/chat', { body: JSON.stringify(validBody) }), env)
  assert.equal(response.status, 503)
  assert.equal(calls.ai.length, 0)
})

test('rejects non-JSON content types', async () => {
  const { env, calls } = makeEnv()
  const response = await worker.fetch(makeRequest('/chat', { contentType: 'text/plain', body: JSON.stringify(validBody) }), env)
  assert.equal(response.status, 415)
  assert.equal(calls.ai.length, 0)
})

test('rejects oversized streamed bodies even without a Content-Length header', async () => {
  const { env, calls } = makeEnv()
  let cancelled = false
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(140001))
    },
    cancel() {
      cancelled = true
    },
  })
  const request = makeRequest('/chat', { stream })
  assert.equal(request.headers.has('content-length'), false)
  const response = await worker.fetch(request, env)
  assert.equal(response.status, 413)
  assert.equal(cancelled, true)
  assert.equal(calls.ai.length, 0)
})

test('rejects JSON values that are valid syntax but not request objects', async t => {
  for (const body of ['null', '[]', '"text"', '42']) {
    await t.test(body, async () => {
      const { env, calls } = makeEnv()
      const response = await worker.fetch(makeRequest('/chat', { body }), env)
      assert.equal(response.status, 400)
      assert.equal(calls.ai.length, 0)
    })
  }
})

test('rejects Content-Type values that only begin with application/json', async () => {
  const { env, calls } = makeEnv()
  const response = await worker.fetch(makeRequest('/chat', {
    contentType: 'application/jsonp',
    body: JSON.stringify(validBody),
  }), env)
  assert.equal(response.status, 415)
  assert.equal(calls.ai.length, 0)
})

test('rejects malformed JSON', async () => {
  const { env, calls } = makeEnv()
  const response = await worker.fetch(makeRequest('/chat', { body: '{"messages":' }), env)
  assert.equal(response.status, 400)
  assert.equal(calls.ai.length, 0)
})

test('rejects missing, empty, or too many messages', async t => {
  const cases = [
    { name: 'missing list', body: {} },
    { name: 'empty list', body: { messages: [] } },
    { name: 'more than twelve', body: { messages: Array.from({ length: 13 }, () => ({ role: 'user', content: 'x' })) } },
  ]
  for (const item of cases) {
    await t.test(item.name, async () => {
      const { env, calls } = makeEnv()
      const response = await worker.fetch(makeRequest('/chat', { body: JSON.stringify(item.body) }), env)
      assert.equal(response.status, 400)
      assert.equal(calls.ai.length, 0)
    })
  }
})

test('rejects a conversation whose last message is not from the learner', async () => {
  const { env, calls } = makeEnv()
  const response = await worker.fetch(makeRequest('/chat', {
    body: JSON.stringify({ messages: [{ role: 'assistant', content: 'Previous answer.' }] }),
  }), env)
  assert.equal(response.status, 400)
  assert.equal(calls.ai.length, 0)
})

test('rejects conversations that exceed the total character limit', async () => {
  const { env, calls } = makeEnv()
  const response = await worker.fetch(makeRequest('/chat', {
    body: JSON.stringify({ messages: [
      { role: 'assistant', content: 'a'.repeat(30000) },
      { role: 'user', content: 'b'.repeat(23001) },
    ] }),
  }), env)
  assert.equal(response.status, 413)
  assert.equal(calls.ai.length, 0)
})

test('rejects an individual message that exceeds the per-message limit', async () => {
  const { env, calls } = makeEnv()
  const response = await worker.fetch(makeRequest('/chat', {
    body: JSON.stringify({ messages: [{ role: 'user', content: 'x'.repeat(38001) }] }),
  }), env)
  assert.equal(response.status, 400)
  assert.equal(calls.ai.length, 0)
})

test('passes valid conversation to AI with the server-owned system prompt', async () => {
  const { env, calls } = makeEnv()
  const response = await worker.fetch(makeRequest('/chat', { body: JSON.stringify(validBody) }), env)
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
  assert.equal(response.headers.get('referrer-policy'), 'no-referrer')
  assert.deepEqual(await response.json(), { response: 'Hello from CODEVERSE.' })
  assert.equal(calls.ai.length, 1)
  assert.equal(calls.ai[0].model, env.AI_MODEL)
  assert.equal(calls.ai[0].input.messages[0].role, 'system')
  assert.match(calls.ai[0].input.messages[0].content, /official in-app CODEVERSE assistant/i)
  assert.deepEqual(calls.ai[0].input.messages[1], validBody.messages[0])
  assert.equal(calls.ai[0].input.max_completion_tokens, 3000)
  assert.equal(calls.ai[0].input.temperature, 0.35)
  assert.deepEqual(calls.ai[0].input.chat_template_kwargs, { enable_thinking: false })
})

test('returns a gateway error when AI returns an empty answer', async () => {
  const { env, calls } = makeEnv({ aiResult: { response: '   ' } })
  const response = await worker.fetch(makeRequest('/chat', { body: JSON.stringify(validBody) }), env)
  assert.equal(response.status, 502)
  assert.equal(calls.ai.length, 1)
})

test('returns a gateway error when the AI binding fails', async () => {
  const { env, calls } = makeEnv({ aiError: true })
  const response = await worker.fetch(makeRequest('/chat', { body: JSON.stringify(validBody) }), env)
  assert.equal(response.status, 502)
  assert.equal(calls.ai.length, 1)
})


test('accepts the creative mode and applies the selected generation profile', async () => {
  const { env, calls } = makeEnv()
  const response = await worker.fetch(makeRequest('/chat', {
    body: JSON.stringify({ ...validBody, mode: 'creative' }),
  }), env)
  assert.equal(response.status, 200)
  assert.match(calls.ai[0].input.messages[0].content, /Creative mode/)
  assert.equal(calls.ai[0].input.temperature, 0.78)
})

test('redirects clearly unrelated questions back to CODEVERSE without invoking AI', async () => {
  const { env, calls } = makeEnv()
  const response = await worker.fetch(makeRequest('/chat', {
    body: JSON.stringify({ messages: [{ role: 'user', content: 'What is the weather forecast today?' }] }),
  }), env)
  assert.equal(response.status, 200)
  assert.match((await response.json()).response, /CODEVERSE/i)
  assert.equal(calls.ai.length, 0)
})

test('redirects unrelated lifestyle, entertainment, food, and sports prompts without invoking AI', async t => {
  const prompts = [
    'Recommend a movie for tonight.',
    'What should I cook for dinner?',
    'Who won the football match yesterday?',
    'Tell me a joke.',
    'اكتبلي قصيدة عن البحر.',
    'رشحلي مطعم كويس في القاهرة.',
    'احكيلي نكتة.',
    'مين كسب ماتش الأهلي؟',
  ]
  for (const prompt of prompts) {
    await t.test(prompt, async () => {
      const { env, calls } = makeEnv()
      const response = await worker.fetch(makeRequest('/chat', {
        body: JSON.stringify({ messages: [{ role: 'user', content: prompt }] }),
      }), env)
      assert.equal(response.status, 200)
      assert.match((await response.json()).response, /CODEVERSE/i)
      assert.equal(calls.ai.length, 0)
    })
  }
})

test('defaults to CODEVERSE scope for unrelated questions without known off-topic keywords', async t => {
  const prompts = [
    'What should I wear to a wedding?',
    'Can you write a story about a cat?',
    'اكتب لي قصة عن رحلة إلى البحر.',
    'How do I plan a birthday party?',
  ]
  for (const prompt of prompts) {
    await t.test(prompt, async () => {
      const { env, calls } = makeEnv()
      const response = await worker.fetch(makeRequest('/chat', {
        body: JSON.stringify({ messages: [{ role: 'user', content: prompt }] }),
      }), env)
      assert.equal(response.status, 200)
      assert.match((await response.json()).response, /CODEVERSE/i)
      assert.equal(calls.ai.length, 0)
    })
  }
})

test('allows programming questions and technical follow-ups', async t => {
  const cases = [
    [{ role: 'user', content: 'How do I reverse a string in JavaScript?' }],
    [
      { role: 'user', content: 'I am debugging a JavaScript array method.' },
      { role: 'assistant', content: 'The map method returns a new array.' },
      { role: 'user', content: 'Why does it return a new array?' },
    ],
  ]
  for (const messages of cases) {
    await t.test(messages[messages.length - 1].content, async () => {
      const { env, calls } = makeEnv()
      const response = await worker.fetch(makeRequest('/chat', {
        body: JSON.stringify({ messages }),
      }), env)
      assert.equal(response.status, 200)
      assert.equal(calls.ai.length, 1)
    })
  }
})

test('greets briefly without invoking the AI model', async () => {
  const { env, calls } = makeEnv()
  const response = await worker.fetch(makeRequest('/chat', {
    body: JSON.stringify({ messages: [{ role: 'user', content: 'السلام عليكم' }] }),
  }), env)
  assert.equal(response.status, 200)
  assert.match((await response.json()).response, /CODEVERSE/i)
  assert.equal(calls.ai.length, 0)
})

test('answers creator questions deterministically with Mohamed Samir', async () => {
  const { env, calls } = makeEnv()
  const response = await worker.fetch(makeRequest('/chat', {
    body: JSON.stringify({ messages: [{ role: 'user', content: 'مين اللي عاملك؟' }] }),
  }), env)
  assert.deepEqual(await response.json(), { response: 'تم تصميم وتطوير CODEVERSE بواسطة Mohamed Samir.' })
  assert.equal(calls.ai.length, 0)
})

test('rejects unknown assistant modes', async () => {
  const { env, calls } = makeEnv()
  const response = await worker.fetch(makeRequest('/chat', {
    body: JSON.stringify({ ...validBody, mode: 'unrestricted' }),
  }), env)
  assert.equal(response.status, 400)
  assert.equal(calls.ai.length, 0)
})

test('generates a validated cumulative exam with an exact 50/50 split using two batches', async () => {
  const { env, calls } = makeEnv({ aiResultsByType: { mcq: [makeExamBatchResult('mcq', 5)], essay: [makeExamBatchResult('essay', 5)] } })
  const response = await worker.fetch(makeRequest('/exam', { body: JSON.stringify(makeExamBody(10)) }), env)
  assert.equal(response.status, 200)
  const payload = await response.json()
  assert.equal(payload.exam.questions.length, 10)
  assert.equal(payload.exam.questions.filter(question => question.type === 'mcq').length, 5)
  assert.equal(payload.exam.questions.filter(question => question.type === 'essay').length, 5)
  assert.equal(calls.ai.length, 2)
  assert.match(calls.ai[0].input.messages[1].content, /multiple-choice/)
  assert.match(calls.ai[1].input.messages[1].content, /essay/)
  assert.equal(payload.exam.questions.filter(question => question.type === 'essay').every(question =>
    question.rubric.reduce((sum, point) => sum + point.marks, 0) === question.marks), true)
})

test('generates a 20-question exam using two 10-question batches', async () => {
  const { env, calls } = makeEnv({ aiResultsByType: { mcq: [makeExamBatchResult('mcq', 10)], essay: [makeExamBatchResult('essay', 10)] } })
  const response = await worker.fetch(makeRequest('/exam', { body: JSON.stringify(makeExamBody(20)) }), env)
  assert.equal(response.status, 200)
  const payload = await response.json()
  assert.equal(payload.exam.questions.length, 20)
  assert.equal(payload.exam.questions.filter(question => question.type === 'mcq').length, 10)
  assert.equal(payload.exam.questions.filter(question => question.type === 'essay').length, 10)
  assert.equal(calls.ai.length, 2)
})

test('retries an invalid question batch once before returning a validated exam', async () => {
  const invalid = { response: JSON.stringify({ questions: [{ prompt: 'broken' }] }) }
  const { env, calls } = makeEnv({ aiResultsByType: { mcq: [invalid, makeExamBatchResult('mcq', 5)], essay: [makeExamBatchResult('essay', 5)] } })
  const response = await worker.fetch(makeRequest('/exam', { body: JSON.stringify(makeExamBody(10)) }), env)
  assert.equal(response.status, 200)
  assert.equal(calls.ai.length, 3)
})

test('rejects an essay rubric when its allocated marks do not equal the question total', async () => {
  const invalidEssay = makeExamBatchResult('essay', 5)
  const parsed = JSON.parse(invalidEssay.response)
  parsed.questions[0].rubric[0].marks = 1
  invalidEssay.response = JSON.stringify(parsed)
  const { env, calls } = makeEnv({ aiResultsByType: { mcq: [makeExamBatchResult('mcq', 5)], essay: [invalidEssay, invalidEssay] } })
  const response = await worker.fetch(makeRequest('/exam', { body: JSON.stringify(makeExamBody(10)) }), env)
  assert.equal(response.status, 502)
  assert.equal(calls.ai.length, 3)
})

test('rejects an exam request with an odd or unsupported question count', async () => {
  const { env, calls } = makeEnv()
  const response = await worker.fetch(makeRequest('/exam', { body: JSON.stringify(makeExamBody(9)) }), env)
  assert.equal(response.status, 400)
  assert.equal(calls.ai.length, 0)
})

test('does not return an exam when a batch remains structurally invalid after retry', async () => {
  const broken = { response: JSON.stringify({ questions: [] }) }
  const { env, calls } = makeEnv({ aiResultsByType: { mcq: [broken, broken], essay: [makeExamBatchResult('essay', 5)] } })
  const response = await worker.fetch(makeRequest('/exam', { body: JSON.stringify(makeExamBody(10)) }), env)
  assert.equal(response.status, 502)
  assert.equal(calls.ai.length, 3)
})

test('accepts dedicated mentor and code-review modes with server-owned prompts', async t => {
  for (const mode of ['mentor', 'code-review-beginner', 'code-review-professional']) {
    await t.test(mode, async () => {
      const { env, calls } = makeEnv()
      const response = await worker.fetch(makeRequest('/chat', { body: JSON.stringify({ ...validBody, mode }) }), env)
      assert.equal(response.status, 200)
      assert.equal(calls.ai.length, 1)
      const systemPrompt = calls.ai[0].input.messages[0].content
      assert.match(systemPrompt, /CODEVERSE assistant/)
      if (mode === 'mentor') assert.match(systemPrompt, /Personal mentor mode/)
      if (mode === 'code-review-beginner') assert.match(systemPrompt, /Beginner code review/)
      if (mode === 'code-review-professional') assert.match(systemPrompt, /Professional code review/)
    })
  }
})

test('extracts a final answer from chat-completion response format', async () => {
  const { env } = makeEnv({ aiResult: {
    choices: [{ message: { role: 'assistant', content: 'Final Arabic answer.' }, finish_reason: 'stop' }],
  } })
  const response = await worker.fetch(makeRequest('/chat', { body: JSON.stringify(validBody) }), env)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { response: 'Final Arabic answer.' })
})

test('does not expose reasoning-only output when the final answer is empty', async () => {
  const { env } = makeEnv({ aiResult: {
    choices: [{ message: { role: 'assistant', content: '', reasoning_content: 'private reasoning text' }, finish_reason: 'length' }],
  } })
  const response = await worker.fetch(makeRequest('/chat', { body: JSON.stringify(validBody) }), env)
  assert.equal(response.status, 502)
  const payload = await response.json()
  assert.equal(payload.response, undefined)
  assert.match(payload.error, /invalid or oversized response/)
})
