#!/usr/bin/env node
// Build the compressed local assessment payload from the validated source bank.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync, gunzipSync } from 'node:zlib'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const sourcePath = join(root, 'content', 'questions', 'bank.json')
const outputPath = join(root, 'public', 'assessment-bank.json.gz')
const checkOnly = process.argv.includes('--check')

const source = await readFile(sourcePath)
let questions
try {
  questions = JSON.parse(source.toString('utf8'))
} catch (error) {
  throw new Error('The source assessment bank is not valid JSON: ' + String(error))
}

if (!Array.isArray(questions) || questions.length === 0) {
  throw new Error('The source assessment bank must contain at least one question')
}

const invalid = questions.find(question =>
  !question ||
  !Array.isArray(question.options) ||
  question.options.length !== 4 ||
  !Number.isInteger(question.answer) ||
  question.answer < 0 ||
  question.answer >= question.options.length ||
  typeof question.explanation !== 'string' ||
  !question.explanation.trim()
)
if (invalid) throw new Error('The source assessment bank contains an incomplete question: ' + (invalid.id ?? 'unknown id'))

const compressed = gzipSync(source, { level: 9, mtime: 0 })
if (compressed.length > 350 * 1024) {
  throw new Error('Compressed assessment bank is over 350 KiB: ' + compressed.length + ' bytes')
}
if (!gunzipSync(compressed).equals(source)) {
  throw new Error('Compressed assessment bank failed its round-trip check')
}

if (checkOnly) {
  console.log('assessment asset verified: ' + questions.length + ' questions, ' + compressed.length + ' compressed bytes')
} else {
  await mkdir(dirname(outputPath), { recursive: true })
  await writeFile(outputPath, compressed)
  console.log('wrote public/assessment-bank.json.gz: ' + questions.length + ' questions, ' + compressed.length + ' bytes')
}
