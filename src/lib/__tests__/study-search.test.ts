import { describe, expect, it, vi } from 'vitest'
import { searchLessons } from '../../data/study-search'

describe('original curriculum search', () => {
  it('finds a baccalaureate lesson and returns a readable matching excerpt', async () => {
    const result = await searchLessons('تطور تكنولوجيا المعلومات', 6)
    const lesson = result.bac.find(hit => hit.id === '1-1')
    expect(lesson).toBeDefined()
    expect(lesson?.title).toContain('تكنولوجيا المعلومات')
    expect(lesson?.snippets[0]?.match.length).toBeGreaterThan(0)
  })

  it('searches the authored curriculum without requesting the scanned book index', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    const result = await searchLessons('البرمجة', 8)
    expect(result.bac.length + result.academy.length).toBeGreaterThan(0)
    expect(fetchSpy).not.toHaveBeenCalled()
    fetchSpy.mockRestore()
  })

  it('returns an empty result for punctuation-only input', async () => {
    await expect(searchLessons('--- !!!', 8)).resolves.toEqual({ bac: [], academy: [] })
  })
})
