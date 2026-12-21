import { describe, expect, it } from 'vitest'
import { courseIndex, curriculumLessonCount } from '../../data/course-index'
import { hasCourseLessons, loadCourseLessons } from '../../data/course-lessons'
import { CURRICULUM_STATS } from '../../data/course-directory'

describe('expanded programming curriculum', () => {
  it('publishes sixteen tracks and 350 authored lessons in the academy index', () => {
    expect(courseIndex).toHaveLength(16)
    expect(curriculumLessonCount).toBe(350)
    expect(CURRICULUM_STATS).toEqual({ tracks: 16, authoredLessons: 350 })
  })

  it('exposes React and Node.js as loadable academy tracks', () => {
    expect(hasCourseLessons('react')).toBe(true)
    expect(hasCourseLessons('node')).toBe(true)
    expect(hasCourseLessons('unknown-track')).toBe(false)

    expect(courseIndex.find(course => course.id === 'react')?.lessonIds).toHaveLength(30)
    expect(courseIndex.find(course => course.id === 'node')?.lessonIds).toHaveLength(30)
    expect(courseIndex.find(course => course.id === 'javascript')?.lessonIds).toHaveLength(30)
  })

  it('loads the generated React and Node lesson chunks with module and assessment data', async () => {
    const [react, node] = await Promise.all([
      loadCourseLessons('react'),
      loadCourseLessons('node'),
    ])

    expect(react).toHaveLength(30)
    expect(node).toHaveLength(30)
    expect(react[0]).toMatchObject({ id: 'react-01', moduleId: 'react-m1' })
    expect(react.at(-1)).toMatchObject({ id: 'react-30', moduleId: 'react-m6', stage: 'مشروع' })
    expect(node[0]).toMatchObject({ id: 'node-01', moduleId: 'node-m1' })
    expect(node.at(-1)).toMatchObject({ id: 'node-30', moduleId: 'node-m6', stage: 'مشروع' })

    for (const lesson of [...react, ...node]) {
      expect(lesson.explanation.length).toBeGreaterThanOrEqual(2)
      expect(lesson.code.length).toBeGreaterThan(0)
      expect(lesson.exercise.length).toBeGreaterThan(0)
      expect(lesson.quiz.options.length).toBeGreaterThanOrEqual(3)
      expect(lesson.quiz.answer).toBeGreaterThanOrEqual(0)
      expect(lesson.quiz.answer).toBeLessThan(lesson.quiz.options.length)
      expect(lesson.commonMistakes).toBeDefined()
      expect(lesson.commonMistakes?.length ?? 0).toBeGreaterThanOrEqual(2)
    }
  })

  it('keeps generated JavaScript flagship lessons available as one thirty-lesson pack', async () => {
    const javascript = await loadCourseLessons('javascript')
    expect(javascript).toHaveLength(30)
    expect(javascript[23]).toMatchObject({ id: 'js-24', moduleId: 'js-m8' })
    expect(javascript.at(-1)).toMatchObject({ id: 'js-33', moduleId: 'js-m8', stage: 'مشروع' })
  })

  it('returns an empty list for an unknown course without rejecting', async () => {
    await expect(loadCourseLessons('not-a-real-course')).resolves.toEqual([])
  })
})
