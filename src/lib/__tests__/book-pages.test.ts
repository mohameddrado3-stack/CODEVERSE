import { describe, expect, it } from 'vitest'
import { citedBookPages, resolveBookStartPage } from '../../data/book-link'

describe('resolveBookStartPage', () => {
  it('opens the page a search hit or citation named', () => {
    expect(resolveBookStartPage(15, 5)).toBe(15)
  })

  it('falls back to the remembered page when nothing was asked for', () => {
    expect(resolveBookStartPage(undefined, 42)).toBe(42)
  })

  it('starts at page 5 the first time', () => {
    expect(resolveBookStartPage(undefined, null)).toBe(5)
  })

  it('cannot open a page past the end of the 95-page book', () => {
    expect(resolveBookStartPage(200, null)).toBe(95)
    expect(resolveBookStartPage(undefined, 400)).toBe(95)
  })

  it('cannot open page zero', () => {
    expect(resolveBookStartPage(0, 0)).toBe(5)
    expect(resolveBookStartPage(-3, null)).toBe(5)
  })
})

describe('citedBookPages', () => {
  it('reads a page number out of an Arabic answer', () => {
    expect(citedBookPages('راجع الصفحة 32 من الكتاب')).toEqual([32])
  })

  it('ignores a page the book does not have', () => {
    expect(citedBookPages('الصفحة 150')).toEqual([])
  })

  it('reads Arabic-Indic digits', () => {
    expect(citedBookPages('الصفحة ٣٢')).toEqual([32])
  })
})
