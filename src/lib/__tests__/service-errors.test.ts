import { describe, expect, it } from 'vitest'
import {
  EXAMS_SERVICE_DOWN,
  REQUEST_TOO_LARGE,
  SERVICE_BUSY,
  SERVICE_DOWN,
  SERVICE_NOT_IN_THIS_BUILD,
  serviceFailure,
} from '../service-errors'

// What a learner reads must never contain a status code or the name of anything we run.
const looksTechnical = (text: string) => /worker|binding|http|status|429|503|500|502|api|json|token|origin/i.test(text)

describe('serviceFailure', () => {
  it('says the service is down, in the assistant\'s words, for a 503 with no body', () => {
    expect(serviceFailure(503)).toBe(SERVICE_DOWN)
    expect(serviceFailure(503, undefined, EXAMS_SERVICE_DOWN)).toBe(EXAMS_SERVICE_DOWN)
  })

  it('uses the service\'s own Arabic sentence when it sent one', () => {
    const server = 'خدمة الذكاء الاصطناعي غير متاحة مؤقتًا. جرّب تاني بعد شويّة.'
    expect(serviceFailure(503, server)).toBe(server)
  })

  it('ignores a body that is written for a machine', () => {
    expect(serviceFailure(503, 'AI binding unavailable')).toBe(SERVICE_DOWN)
    expect(serviceFailure(500, 'HTTP 500 from worker')).toBe(SERVICE_DOWN)
    expect(serviceFailure(503, 'rate limit exceeded')).toBe(SERVICE_DOWN)
  })

  it('keeps busy, too-large and out-of-date apart from down', () => {
    expect(serviceFailure(429)).toBe(SERVICE_BUSY)
    expect(serviceFailure(413)).toBe(REQUEST_TOO_LARGE)
    expect(serviceFailure(404)).toBe(SERVICE_NOT_IN_THIS_BUILD)
  })

  it('never lets a technical word or a status code reach the learner', () => {
    const bodies = [undefined, 'AI binding unavailable', 'HTTP 502', '{"error":"worker crashed"}', 'خدمة الذكاء الاصطناعي غير متاحة مؤقتًا.']
    const statuses = [400, 404, 413, 429, 500, 502, 503]
    for (const status of statuses) {
      for (const body of bodies) {
        const text = serviceFailure(status, body)
        expect(text.trim().length).toBeGreaterThan(10)
        expect(looksTechnical(text)).toBe(false)
        expect(/[\u0600-\u06FF]/.test(text)).toBe(true)
      }
    }
  })
})
