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
  assert.equal(calls.ai.length, 3)
  assert.match((await response.json()).error, /empty response after 3 attempts/)
})

test('retries an empty completion and answers the request', async () => {
  const { env, calls } = makeEnv({ aiResults: [{ response: '' }, { response: 'المتغير هو اسم يخزن قيمة.' }] })
  const response = await worker.fetch(makeRequest('/chat', { body: JSON.stringify(validBody) }), env)
  assert.equal(response.status, 200)
  assert.equal(calls.ai.length, 2)
  assert.equal((await response.json()).response, 'المتغير هو اسم يخزن قيمة.')
})

test('uses the configured fallback model for the second attempt', async () => {
  const { env, calls } = makeEnv({ aiResults: [{ response: '  ' }, { response: 'إجابة من النموذج البديل.' }] })
  env.AI_FALLBACK_MODEL = '@cf/meta/llama-3.1-8b-instruct'
  const response = await worker.fetch(makeRequest('/chat', { body: JSON.stringify(validBody) }), env)
  assert.equal(response.status, 200)
  assert.equal(calls.ai.length, 2)
  assert.equal(calls.ai[0].model, env.AI_MODEL)
  assert.equal(calls.ai[1].model, env.AI_FALLBACK_MODEL)
})

test('retries the exam model call when a batch comes back empty', async () => {
  const empty = { response: '' }
  const { env, calls } = makeEnv({ aiResultsByType: { mcq: [empty, makeExamBatchResult('mcq', 5)], essay: [makeExamBatchResult('essay', 5)] } })
  const response = await worker.fetch(makeRequest('/exam', { body: JSON.stringify(makeExamBody(10)) }), env)
  assert.equal(response.status, 200)
  assert.equal(calls.ai.length, 3)
})

test('returns a gateway error when the AI binding fails', async () => {
  const { env, calls } = makeEnv({ aiError: true })
  const response = await worker.fetch(makeRequest('/chat', { body: JSON.stringify(validBody) }), env)
  assert.equal(response.status, 502)
  assert.equal(calls.ai.length, 3)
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
  assert.equal(calls.ai[0].input.max_completion_tokens, 2500)
  assert.equal(calls.ai[1].input.max_completion_tokens, 3000)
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
  assert.equal(calls.ai[0].input.max_completion_tokens, 4200)
  assert.equal(calls.ai[1].input.max_completion_tokens, 4800)
})

test('generates one half per request when the app asks for a single batch type', async () => {
  const { env, calls } = makeEnv({ aiResultsByType: { mcq: [makeExamBatchResult('mcq', 5)] } })
  const body = { ...makeExamBody(10), type: 'mcq' }
  const response = await worker.fetch(makeRequest('/exam', { body: JSON.stringify(body) }), env)
  assert.equal(response.status, 200)
  const payload = await response.json()
  assert.equal(payload.exam.questions.length, 5)
  assert.equal(payload.exam.questions.every(question => question.type === 'mcq'), true)
  assert.equal(calls.ai.length, 1)
  assert.match(calls.ai[0].input.messages[1].content, /multiple-choice/)
})

test('honours a smaller batch size and uses the chat generation profile', async () => {
  const { env, calls } = makeEnv({ aiResultsByType: { mcq: [makeExamBatchResult('mcq', 2)] } })
  const body = { ...makeExamBody(10), type: 'mcq', batch: 2 }
  const response = await worker.fetch(makeRequest('/exam', { body: JSON.stringify(body) }), env)
  assert.equal(response.status, 200)
  const payload = await response.json()
  assert.equal(payload.exam.questions.length, 2)
  assert.match(calls.ai[0].input.messages[1].content, /Write exactly 2 /)
  assert.equal(calls.ai[0].input.chat_template_kwargs.enable_thinking, false)
  assert.equal(calls.ai[0].input.max_completion_tokens, 1200)
  assert.equal(calls.ai[0].input.max_tokens, undefined)
})

test('rejects a batch size larger than half the exam', async () => {
  const { env, calls } = makeEnv()
  const body = { ...makeExamBody(10), type: 'mcq', batch: 6 }
  const response = await worker.fetch(makeRequest('/exam', { body: JSON.stringify(body) }), env)
  assert.equal(response.status, 400)
  assert.equal(calls.ai.length, 0)
})

test('sends the questions already written with the request', async () => {
  const { env, calls } = makeEnv({ aiResultsByType: { mcq: [makeExamBatchResult('mcq', 2)] } })
  const avoid = ['ما الذي يخزنه المتغير في البرنامج؟']
  const body = { ...makeExamBody(10), type: 'mcq', batch: 2, avoid }
  const response = await worker.fetch(makeRequest('/exam', { body: JSON.stringify(body) }), env)
  assert.equal(response.status, 200)
  const prompt = calls.ai[0].input.messages[1].content
  assert.match(prompt, /Already written/)
  assert.match(prompt, /ما الذي يخزنه المتغير في البرنامج/)
})

test('rejects a batch that repeats a question already served in the exam', async () => {
  const repeated = { response: JSON.stringify({ questions: [
    { lessonId: '1-1', prompt: 'Which statement best explains the lesson concept 0?', options: ['Option one', 'Option two', 'Option three', 'Option four'], answerIndex: 1, explanation: 'Option two follows from the supplied lesson content.', level: 'عليا' },
    { lessonId: '1-1', prompt: 'Which statement best explains the lesson concept 9?', options: ['Option one', 'Option two', 'Option three', 'Option four'], answerIndex: 1, explanation: 'Option two follows from the supplied lesson content.', level: 'عليا' },
  ] }) }
  const { env, calls } = makeEnv({ aiResultsByType: { mcq: [repeated, repeated] } })
  const body = { ...makeExamBody(10), type: 'mcq', batch: 2, avoid: ['Which statement best explains the lesson concept 0?'] }
  const response = await worker.fetch(makeRequest('/exam', { body: JSON.stringify(body) }), env)
  assert.equal(response.status, 502)
  assert.equal(calls.ai.length, 2)
})

test('accepts a reworded question so a whole batch is not lost to it', async () => {
  const repeated = { response: JSON.stringify({ questions: [
    { lessonId: '1-1', prompt: 'Which statement best explains the lesson concept in this material?', options: ['Option one', 'Option two', 'Option three', 'Option four'], answerIndex: 1, explanation: 'Option two follows from the supplied lesson content.', level: 'عليا' },
    { lessonId: '1-1', prompt: 'Which statement best explains the lesson concept 9?', options: ['Option one', 'Option two', 'Option three', 'Option four'], answerIndex: 1, explanation: 'Option two follows from the supplied lesson content.', level: 'عليا' },
  ] }) }
  const { env } = makeEnv({ aiResultsByType: { mcq: [repeated, repeated] } })
  const body = { ...makeExamBody(10), type: 'mcq', batch: 2, avoid: ['Which statement best explains the lesson concept?'] }
  const response = await worker.fetch(makeRequest('/exam', { body: JSON.stringify(body) }), env)
  assert.equal(response.status, 200)
})

test('rejects an avoid list that is not a list of question texts', async () => {
  const { env, calls } = makeEnv()
  const body = { ...makeExamBody(10), type: 'mcq', avoid: ['ok', 42] }
  const response = await worker.fetch(makeRequest('/exam', { body: JSON.stringify(body) }), env)
  assert.equal(response.status, 400)
  assert.equal(calls.ai.length, 0)
})

test('rejects an unknown exam batch type', async () => {
  const { env, calls } = makeEnv()
  const body = { ...makeExamBody(10), type: 'mixed' }
  const response = await worker.fetch(makeRequest('/exam', { body: JSON.stringify(body) }), env)
  assert.equal(response.status, 400)
  assert.equal(calls.ai.length, 0)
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
  assert.match(payload.error, /empty response after 3 attempts/)
})

const BOOK_SOURCE = 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Programming-ArtificialIntelligence-Ar-EB-part1.pdf'
const PDF_BYTES = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37, 0x0a, 0x25, 0xe2, 0xe3, 0xcf, 0xd3])

function stubBookSource(handler) {
  const originalFetch = globalThis.fetch
  const requests = []
  globalThis.fetch = async (input, init = {}) => {
    const headers = new Headers(init.headers ?? {})
    requests.push({ url: String(input), method: init.method ?? 'GET', range: headers.get('range') })
    if (handler) return handler(String(input), init, headers)
    return new Response(PDF_BYTES, {
      status: 200,
      headers: { 'content-type': 'application/octet-stream', 'content-length': String(PDF_BYTES.byteLength) },
    })
  }
  return { requests, restore: () => { globalThis.fetch = originalFetch } }
}

test('streams the ministry book from the Worker origin for an allowed origin', async () => {
  const { env, calls } = makeEnv()
  const source = stubBookSource()
  try {
    const response = await worker.fetch(makeRequest('/book', { method: 'GET' }), env)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('content-type'), 'application/pdf')
    assert.equal(response.headers.get('access-control-allow-origin'), ORIGIN)
    assert.equal(response.headers.get('cache-control'), 'public, max-age=86400')
    assert.equal(response.headers.get('content-length'), String(PDF_BYTES.byteLength))
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
    assert.deepEqual(new Uint8Array(await response.arrayBuffer()), PDF_BYTES)
    assert.equal(source.requests.length, 1)
    assert.equal(source.requests[0].url, BOOK_SOURCE)
    assert.equal(source.requests[0].method, 'GET')
    assert.equal(calls.limits.length, 0)
    assert.equal(calls.ai.length, 0)
  } finally {
    source.restore()
  }
})

test('passes a range request through to the book source', async () => {
  const { env } = makeEnv()
  const source = stubBookSource(() => new Response(PDF_BYTES.subarray(0, 4), {
    status: 206,
    headers: { 'content-type': 'application/pdf', 'content-range': 'bytes 0-3/14', 'content-length': '4' },
  }))
  try {
    const response = await worker.fetch(makeRequest('/book', { method: 'GET', headers: { Range: 'bytes=0-3' } }), env)
    assert.equal(response.status, 206)
    assert.equal(source.requests[0].range, 'bytes=0-3')
    assert.equal(response.headers.get('content-range'), 'bytes 0-3/14')
    assert.equal(response.headers.get('access-control-allow-origin'), ORIGIN)
  } finally {
    source.restore()
  }
})

test('rejects the book route from an origin outside the allowlist without touching the source', async () => {
  const { env } = makeEnv()
  const source = stubBookSource()
  try {
    const response = await worker.fetch(makeRequest('/book', { method: 'GET', origin: 'https://untrusted.example' }), env)
    assert.equal(response.status, 403)
    assert.deepEqual(await response.json(), { error: 'Origin not allowed.' })
    assert.equal(source.requests.length, 0)
  } finally {
    source.restore()
  }
})

test('rejects the book route when the request carries no origin', async () => {
  const { env } = makeEnv()
  const source = stubBookSource()
  try {
    const response = await worker.fetch(new Request('https://codeverse-worker.test/book', { method: 'GET' }), env)
    assert.equal(response.status, 403)
    assert.equal(source.requests.length, 0)
  } finally {
    source.restore()
  }
})

test('serves the book route to the vite preview and private LAN dev origins', async () => {
  const { env } = makeEnv()
  delete env.APP_ORIGINS
  for (const origin of ['http://localhost:4173', 'http://127.0.0.1:4173', 'http://192.168.1.24:5173', 'http://10.0.0.7:4173', 'http://172.20.5.9:5173']) {
    const source = stubBookSource()
    try {
      const response = await worker.fetch(makeRequest('/book', { method: 'GET', origin }), env)
      assert.equal(response.status, 200, origin)
      assert.equal(response.headers.get('access-control-allow-origin'), origin)
    } finally {
      source.restore()
    }
  }
})

test('answers the book route preflight without touching the source', async () => {
  const { env, calls } = makeEnv()
  const source = stubBookSource()
  try {
    const response = await worker.fetch(makeRequest('/book', { method: 'OPTIONS' }), env)
    assert.equal(response.status, 204)
    assert.equal(response.headers.get('access-control-allow-origin'), ORIGIN)
    assert.equal(source.requests.length, 0)
    assert.equal(calls.limits.length, 0)
  } finally {
    source.restore()
  }
})

test('refuses non-read methods on the book route', async () => {
  const { env } = makeEnv()
  const source = stubBookSource()
  try {
    const response = await worker.fetch(makeRequest('/book', { method: 'POST', body: JSON.stringify(validBody) }), env)
    assert.equal(response.status, 405)
    assert.equal(response.headers.get('allow'), 'GET, HEAD, OPTIONS')
    assert.equal(source.requests.length, 0)
  } finally {
    source.restore()
  }
})

test('returns 502 when the book source fails so the app can fall back to import', async () => {
  const { env } = makeEnv()
  const unreachable = stubBookSource(() => { throw new Error('network down') })
  try {
    const response = await worker.fetch(makeRequest('/book', { method: 'GET' }), env)
    assert.equal(response.status, 502)
    assert.equal(response.headers.get('access-control-allow-origin'), ORIGIN)
    assert.match((await response.json()).error, /could not be reached/)
  } finally {
    unreachable.restore()
  }
  const missing = stubBookSource(() => new Response('not found', { status: 404 }))
  try {
    const response = await worker.fetch(makeRequest('/book', { method: 'GET' }), env)
    assert.equal(response.status, 502)
    assert.match((await response.json()).error, /HTTP 404/)
  } finally {
    missing.restore()
  }
})

test('accepts the preview and private LAN dev origins that the Worker ships with', async () => {
  const { env } = makeEnv()
  delete env.APP_ORIGINS
  for (const origin of ['https://localhost', 'capacitor://localhost', 'http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173', 'http://127.0.0.1:4173', 'http://192.168.1.24:5173', 'http://10.4.2.9:4173', 'http://172.16.0.5:5173']) {
    const response = await worker.fetch(makeRequest('/health', { method: 'GET', origin }), env)
    assert.equal(response.status, 200, origin)
    assert.equal(response.headers.get('access-control-allow-origin'), origin)
  }
})

test('keeps rejecting origins outside the allowlist and private ranges', async () => {
  const { env } = makeEnv()
  delete env.APP_ORIGINS
  for (const origin of [
    'http://192.168.1.24:8080',
    'https://192.168.1.24:5173',
    'http://192.168.1.24.example.com:5173',
    'http://localhost:3000',
    'http://8.8.8.8:5173',
    'http://172.32.0.1:5173',
    'http://192.168.1.24',
    'null',
  ]) {
    const response = await worker.fetch(makeRequest('/health', { method: 'GET', origin }), env)
    assert.equal(response.status, 403, origin)
  }
})
