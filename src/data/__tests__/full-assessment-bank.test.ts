import { afterEach, describe, expect, it, vi } from 'vitest'
import { loadAssessmentQuestions } from '../full-assessment-bank'

afterEach(() => vi.restoreAllMocks())

describe('compressed local assessment bank', () => {
  it('decompresses the packaged bank and reuses the loaded result', async () => {
    const questions = [{
      id: 'sample-question',
      courseId: 'html',
      difficulty: 'easy',
      question: 'ما وظيفة HTML؟',
      options: ['بناء هيكل الصفحة', 'تنسيق الألوان', 'تخزين البيانات', 'إدارة الشبكة'],
      answer: 0,
      explanation: 'HTML يحدد بنية محتوى الصفحة.'
    }]
    const source = new TextEncoder().encode(JSON.stringify(questions))
    const compressedStream = new Blob([source]).stream().pipeThrough(new CompressionStream('gzip'))
    const compressed = await new Response(compressedStream).arrayBuffer()
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(compressed, { status: 200, headers: { 'content-type': 'application/gzip' } })
    )

    const loaded = await loadAssessmentQuestions()
    expect(loaded).toEqual(questions)
    await expect(loadAssessmentQuestions()).resolves.toBe(loaded)
    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(fetchSpy).toHaveBeenCalledWith('/assessment-bank.json.gz')
  })
})
