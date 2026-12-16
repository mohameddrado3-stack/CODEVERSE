// Fails the build if something that looks like a credential is committed.
//
// This is a pattern scan over the files git tracks, not a history scan: it catches a key pasted
// into a source file, a workflow, a config or a doc before it ships. It says nothing about keys
// that were committed and removed earlier, and nothing about the runtime configuration of the
// deployed Worker.

import { execFileSync } from 'node:child_process'
import { readFileSync, statSync } from 'node:fs'

const PATTERNS = [
  { name: 'GitHub token', re: /\bgh[pousr]_[A-Za-z0-9]{20,}/g },
  { name: 'GitHub fine-grained token', re: /\bgithub_pat_[A-Za-z0-9_]{20,}/g },
  { name: 'OpenAI-style key', re: /\bsk-[A-Za-z0-9]{20,}/g },
  { name: 'Google API key', re: /\bAIza[0-9A-Za-z_-]{30,}/g },
  { name: 'AWS access key id', re: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: 'private key block', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
  { name: 'Slack token', re: /\bxox[baprs]-[A-Za-z0-9-]{10,}/g },
  { name: 'Stripe secret key', re: /\bsk_(live|test)_[A-Za-z0-9]{16,}/g },
]

// Generated or vendored files that legitimately contain long random-looking strings.
const SKIP = new Set(['package-lock.json', 'android/app/debug.keystore'])
const MAX_BYTES = 2 * 1024 * 1024

const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean)
const findings = []

for (const file of files) {
  if (SKIP.has(file) || file.startsWith('node_modules/') || file.startsWith('dist/')) continue
  let size = 0
  try {
    size = statSync(file).size
  } catch {
    continue
  }
  if (size === 0 || size > MAX_BYTES) continue
  let text = ''
  try {
    text = readFileSync(file, 'utf8')
  } catch {
    continue
  }
  if (text.includes('\0')) continue
  for (const pattern of PATTERNS) {
    pattern.re.lastIndex = 0
    let match
    while ((match = pattern.re.exec(text)) !== null) {
      const line = text.slice(0, match.index).split('\n').length
      // Never print the value itself: the report goes into CI logs.
      findings.push({ file, line, kind: pattern.name, length: match[0].length })
      break
    }
  }
}

if (findings.length) {
  console.error('FAIL: something that looks like a credential is committed')
  for (const finding of findings) console.error(`  ${finding.file}:${finding.line}  ${finding.kind} (${finding.length} chars)`)
  process.exitCode = 1
} else {
  console.log(`secret scan: ${files.length} tracked files, no credential patterns found`)
}
