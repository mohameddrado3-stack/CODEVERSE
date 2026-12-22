import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const css = readFileSync(join(process.cwd(), 'src/styles/tokens.css'), 'utf8')
const block = selector => {
  const match = css.match(new RegExp(selector + '\\s*\\{([\\s\\S]*?)\\}'))
  if (!match) throw new Error('Missing theme token block: ' + selector)
  return Object.fromEntries([...match[1].matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/g)].map(item => [item[1], item[2].trim()]))
}
const base = block(':root')
const light = block(":root\\\\[data-theme=['\\\"]light['\\\"]\\\\]")
const resolve = (name, theme, seen = new Set()) => {
  if (seen.has(name)) return null
  seen.add(name)
  const value = theme[name] ?? base[name]
  if (!value) return null
  const alias = value.match(/^var\\(--([a-z0-9-]+)\\)$/)
  if (alias) return resolve(alias[1], theme, seen)
  return /^#[0-9a-f]{6}$/i.test(value) ? value : null
}
const luminance = hex => {
  const channels = [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255)
  const linear = channels.map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
  return .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2]
}
const ratio = (first, second) => {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a)
  return (values[0] + .05) / (values[1] + .05)
}
const foregrounds = ['text', 'text-muted', 'text-dim', 'accent', 'success', 'warning', 'danger', 'info']
const backgrounds = ['bg', 'surface', 'surface-raised', 'surface-sunken']
const failures = []
let pairs = 0
for (const [name, theme] of [['dark', base], ['light', light]]) {
  for (const foreground of foregrounds) {
    for (const background of backgrounds) {
      const fg = resolve(foreground, theme)
      const bg = resolve(background, theme)
      if (!fg || !bg) {
        failures.push(name + ': cannot resolve ' + foreground + ' on ' + background)
        continue
      }
      const value = ratio(fg, bg)
      pairs += 1
      if (value < 4.5) failures.push(name + ': ' + foreground + ' on ' + background + ' is ' + value.toFixed(2) + ':1 (minimum 4.5:1)')
    }
  }
  const inverse = resolve('text-inverse', theme)
  const accent = resolve('accent', theme)
  if (!inverse || !accent || ratio(inverse, accent) < 4.5) failures.push(name + ': text-inverse on accent does not meet 4.5:1')
  const codeText = resolve('code-text', theme)
  const codeBg = resolve('code-bg', theme)
  if (!codeText || !codeBg || ratio(codeText, codeBg) < 4.5) failures.push(name + ': code text does not meet 4.5:1')
}
if (failures.length) {
  for (const failure of failures) console.error('THEME CONTRAST ERROR: ' + failure)
  process.exitCode = 1
} else {
  console.log('Theme contrast verified: ' + pairs + ' semantic foreground/background pairs across light and dark themes, all at least 4.5:1.')
}
