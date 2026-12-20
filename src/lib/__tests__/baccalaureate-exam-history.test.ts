import { describe, expect, it } from 'vitest'
import { previousBaccalaureateExamPrompts } from '../baccalaureate-exam-history'

describe('previousBaccalaureateExamPrompts', () => {
  const lessonText = 'الدرس الأول: محتوى المنهج'

  it('uses only completed papers for the same selected lesson material', () => {
    const prompts = previousBaccalaureateExamPrompts([
      { completedAt: 30, lessonText: 'درس مختلف', questions: [{ prompt: 'سؤال من درس آخر؟' }] },
      { completedAt: 20, lessonText, questions: [{ prompt: 'ما وظيفة واجهة برمجة التطبيقات؟' }] },
    ], lessonText)

    expect(prompts).toEqual(['ما وظيفة واجهة برمجة التطبيقات؟'])
  })

  it('returns the newest prompts first and removes normalized duplicates', () => {
    const prompts = previousBaccalaureateExamPrompts([
      { completedAt: 20, lessonText, questions: [{ prompt: 'ما وظيفة API؟' }, { prompt: 'ما وظيفة API؟' }] },
      { completedAt: 10, lessonText, questions: [{ prompt: '  ما وظيفة API؟  ' }, { prompt: 'اشرح مفهوم قاعدة البيانات.' }] },
    ], lessonText)

    expect(prompts).toEqual(['ما وظيفة API؟', 'اشرح مفهوم قاعدة البيانات.'])
  })

  it('respects the Worker prompt limit', () => {
    const prompts = previousBaccalaureateExamPrompts([
      { completedAt: 10, lessonText, questions: Array.from({ length: 8 }, (_, index) => ({ prompt: 'سؤال اختباري رقم ' + index })) },
    ], lessonText, 3)

    expect(prompts).toHaveLength(3)
    expect(prompts[0]).toContain('0')
  })

  it('returns no history for an empty scope or a zero limit', () => {
    const records = [{ completedAt: 10, lessonText, questions: [{ prompt: 'سؤال سابق؟' }] }]
    expect(previousBaccalaureateExamPrompts(records, '  ')).toEqual([])
    expect(previousBaccalaureateExamPrompts(records, lessonText, 0)).toEqual([])
  })
})
