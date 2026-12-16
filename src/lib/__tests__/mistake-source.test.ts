import { describe, expect, it } from 'vitest'
import { describeMistakeSource } from '../mistake-source'

const names = new Map([['html', 'HTML'], ['css', 'CSS']])
const sources = new Map([['ما هو الوسم؟', { course: 'HTML', lesson: 'الوسوم الدلالية' }]])

describe('describeMistakeSource', () => {
  it('names the lesson when the question belongs to that course', () => {
    expect(describeMistakeSource('html', 'ما هو الوسم؟', names, sources)).toBe('HTML · الوسوم الدلالية')
  })

  it('never names a lesson from a different course', () => {
    expect(describeMistakeSource('css', 'ما هو الوسم؟', names, sources)).toBe('CSS')
  })

  it('falls back to the course name when nothing matches', () => {
    expect(describeMistakeSource('css', 'سؤال تاني', names, sources)).toBe('CSS')
  })

  it('calls a mixed exam what it is', () => {
    expect(describeMistakeSource('all', 'سؤال تاني', names, sources)).toBe('اختبار شامل')
  })
})
