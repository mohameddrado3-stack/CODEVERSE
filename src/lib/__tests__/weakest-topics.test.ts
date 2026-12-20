import { describe, expect, it } from 'vitest'
import { getWeakestTopics } from '../weakest-topics'
import type { AssessmentQuestion } from '../../data/assessment-bank'

const question = (id: string, topic: string, answer: number, lessonIds: string[] = []): AssessmentQuestion => ({
  id, courseId: topic === 'chapter-1' ? 'baccalaureate' : 'html',
  difficulty: 'easy', topic, skill: topic, lessonIds,
  question: 'Question ' + id, options: ['A', 'B'], answer, explanation: 'Explanation',
})

describe('weak-topic feedback', () => {
  it('returns the three topics with the most wrong answers and keeps linked lessons', () => {
    const questions = [
      question('q1', 'html', 0),
      question('q2', 'html', 0),
      question('q3', 'css', 0),
      question('q4', 'chapter-1', 0, ['1-1']),
      question('q5', 'chapter-1', 0, ['1-1']),
      question('q6', 'chapter-1', 0, ['1-2']),
      question('q7', 'javascript', 0),
    ]
    const result = getWeakestTopics(questions, [1, 1, 1, 1, 1, 1, 0])
    expect(result.map(item => [item.topic, item.wrongCount])).toEqual([
      ['chapter-1', 3],
      ['html', 2],
      ['css', 1],
    ])
    expect(result[0].label).toBe('الفصل 1')
    expect(result[0].lessonIds).toEqual(['1-1', '1-2'])
  })

  it('does not call correctly answered topics weak and limits output to three', () => {
    const questions = ['html', 'css', 'javascript', 'python'].map((topic, index) => question('q' + index, topic, 0))
    expect(getWeakestTopics(questions, [0, 1, 1, 1], 4).map(item => item.topic)).toEqual(['css', 'javascript', 'python'])
    expect(getWeakestTopics(questions, [0, 0, 0, 0])).toEqual([])
  })

  it('handles missing topic tags with the question course as fallback', () => {
    const item = { ...question('q', 'html', 0), topic: undefined, skill: undefined }
    expect(getWeakestTopics([item], [1])[0].label).toBe('HTML')
  })
})
