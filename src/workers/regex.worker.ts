type RegexRequest = { pattern: string; sample: string; flags: string }
type RegexMatch = { text: string; index: number; groups: string[] }

self.addEventListener('message', (event: MessageEvent<RegexRequest>) => {
  const { pattern, sample, flags } = event.data
  try {
    const normalizedFlags = Array.from(new Set(flags.replace(/[^dgimsuvy]/g, '').split(''))).join('')
    const effectiveFlags = normalizedFlags.includes('g') ? normalizedFlags : normalizedFlags + 'g'
    const expression = new RegExp(pattern, effectiveFlags)
    const matches: RegexMatch[] = []
    for (const match of sample.matchAll(expression)) {
      matches.push({
        text: match[0],
        index: match.index ?? 0,
        groups: match.slice(1, 5).map(value => value ?? ''),
      })
      if (matches.length >= 50) break
    }
    self.postMessage({ matches })
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'Invalid regular expression.' })
  }
})
