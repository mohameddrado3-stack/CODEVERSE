import { describe, expect, it } from 'vitest'
import { findTemplate, studioTemplates } from '../studio-templates'

describe('studio templates', () => {
  it('offers the three the plan names', () => {
    expect(studioTemplates.map(template => template.label)).toEqual(['صفحة', 'لعبة بسيطة', 'API تجريبي'])
  })

  it('each template is a whole runnable project: an HTML page, a stylesheet and a script', () => {
    for (const template of studioTemplates) {
      const names = template.files.map(file => file.name)
      expect(names).toContain('index.html')
      expect(names.some(name => name.endsWith('.css'))).toBe(true)
      expect(names.some(name => name.endsWith('.js'))).toBe(true)
      const html = template.files.find(file => file.name === 'index.html')!.content
      expect(html).toContain('<!doctype html>')
      expect(html).toContain('dir="rtl"')
      for (const file of template.files) expect(file.content.trim().length).toBeGreaterThan(20)
    }
  })

  it('the demo API answers from inside the project, with no network call', () => {
    const api = findTemplate('api')!
    const script = api.files.find(file => file.name.endsWith('.js'))!.content
    expect(script).not.toMatch(/fetch\(|XMLHttpRequest/)
    expect(script).toContain('getLessons')
  })

  it('the game moves a target on every hit and counts score', () => {
    const game = findTemplate('game')!
    const script = game.files.find(file => file.name.endsWith('.js'))!.content
    expect(script).toContain('addEventListener')
    expect(script).toContain('Math.random')
    expect(script).toContain('score')
  })
})
