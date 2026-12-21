import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('../assistantConfig', () => ({ proxyUrl: () => 'https://worker.example.test' }))
vi.mock('../assistantStore', () => ({ deviceId: vi.fn(async () => 'test-device-123456') }))

import { GRADE_TIMEOUT_MS, EXAM_GRADE_PATH, gradeAbortController, gradeExam } from '../examGrading'
import { deviceId } from '../assistantStore'

const item = { question: 'ما ناتج 2 + 2؟', maxMarks: 2, studentAnswer: '4' }
const validPayload = {
  ok: true,
  total: 2,
  max_total: 2,
  results: [{ marks: 2, feedback: 'إجابة صحيحة', why: 'الحساب سليم' }],
}
const response = (body: string | object, status = 200) => new Response(
  typeof body === 'string' ? body : JSON.stringify(body),
  { status, headers: { 'Content-Type': 'application/json' } },
)

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('gradeExam', () => {
  it('sends the lesson, items, and device id to the Worker and accepts a complete grade', async () => {
    const fetchMock = vi.fn().mockResolvedValue(response(validPayload))
    vi.stubGlobal('fetch', fetchMock)

    await expect(gradeExam('الحساب', 'شرح الدرس', [item])).resolves.toEqual({
      status: 'graded',
      total: 2,
      maxTotal: 2,
      results: [{ marks: 2, feedback: 'إجابة صحيحة', why: 'الحساب سليم' }],
    })

    expect(fetchMock).toHaveBeenCalledOnce()
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://worker.example.test' + EXAM_GRADE_PATH)
    expect(init.method).toBe('POST')
    expect(init.cache).toBe('no-store')
    const body = JSON.parse(String(init.body))
    expect(body).toMatchObject({
      mode: 'grade',
      device_id: 'test-device-123456',
      lesson_title: 'الحساب',
      lesson_text: 'شرح الدرس',
      items: [{ question: item.question, max_marks: 2, student_answer: '4' }],
      history: [],
    })
    expect(deviceId).toHaveBeenCalledOnce()
  })

  it('uses an empty explanation when the Worker omits why', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({
      ...validPayload,
      results: [{ marks: 1, feedback: 'جزئي' }],
    })))
    await expect(gradeExam('درس', 'نص', [item])).resolves.toMatchObject({
      status: 'graded',
      results: [{ marks: 1, feedback: 'جزئي', why: '' }],
    })
  })

  it('rejects invalid totals, mismatched result lengths, and incomplete result records', async () => {
    const invalid = [
      { ...validPayload, total: '2' },
      { ...validPayload, max_total: 0 },
      { ...validPayload, results: [] },
      { ...validPayload, results: [null] },
      { ...validPayload, results: [{ marks: '2', feedback: 'x' }] },
      { ...validPayload, results: [{ marks: 2, feedback: 3 }] },
    ]
    for (const body of invalid) {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(body)))
      await expect(gradeExam('درس', 'نص', [item])).resolves.toMatchObject({ status: 'failed' })
    }
  })

  it('returns a Worker-provided reason when ok is false', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ ok: false, reason: 'المفتاح غير متاح' })))
    await expect(gradeExam('درس', 'نص', [item])).resolves.toEqual({ status: 'failed', reason: 'المفتاح غير متاح' })
  })

  it('rejects malformed and non-object responses', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response('not json')))
    await expect(gradeExam('درس', 'نص', [item])).resolves.toEqual({ status: 'failed', reason: 'استجابة التصحيح غير مفهومة.' })

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(JSON.stringify('unexpected'))))
    await expect(gradeExam('درس', 'نص', [item])).resolves.toEqual({ status: 'failed', reason: 'استجابة التصحيح غير مفهومة.' })
  })

  it('maps a non-JSON HTTP failure to the service error message', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response('gateway down', 503)))
    await expect(gradeExam('درس', 'نص', [item])).resolves.toMatchObject({ status: 'failed' })
  })

  it('distinguishes an aborted request from a network failure', async () => {
    const controller = new AbortController()
    controller.abort()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('aborted')))
    await expect(gradeExam('درس', 'نص', [item], controller.signal)).resolves.toEqual({
      status: 'failed',
      reason: 'التصحيح خد وقت أطول من دقيقة. ورقتك زي ما هي، جرّب التسليم تاني.',
    })

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
    await expect(gradeExam('درس', 'نص', [item])).resolves.toEqual({
      status: 'failed',
      reason: 'مقدرناش نوصل لخدمة التصحيح.',
    })
  })

  it('provides a bounded abort controller and clears its timer', () => {
    vi.useFakeTimers()
    vi.stubGlobal('window', {
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
    })
    const { controller, clear } = gradeAbortController()
    expect(GRADE_TIMEOUT_MS).toBe(60_000)
    expect(controller.signal.aborted).toBe(false)
    vi.advanceTimersByTime(GRADE_TIMEOUT_MS)
    expect(controller.signal.aborted).toBe(true)
    clear()
  })
})
