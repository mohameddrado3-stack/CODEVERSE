// Deterministically build the additional assessment questions needed to reach five per lesson.
 // Existing hand-authored lesson checks remain in bank.json. This script adds four
 // focused questions per lesson (or only the missing number when a lesson already has more).
 // It draws only on each lesson's own objective, key points, common mistakes, and practice criteria.
 import { readFile, writeFile } from 'node:fs/promises'
 import { dirname, join, resolve } from 'node:path'
 import { fileURLToPath } from 'node:url'

 const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
 const CONTENT = join(ROOT, 'content')
 const BANK_PATH = join(CONTENT, 'questions', 'bank.json')
 const COURSES_PATH = join(CONTENT, 'curriculum', 'courses.json')
 const CYBER_PATH = join(CONTENT, 'curriculum', 'cyber.json')
 const TARGET_PER_LESSON = 5
 const EXPANSION_ORIGINS = new Set(['lesson-expansion', 'cyber-expansion'])
 const fallbackOptions = [
   'تنفيذ الإجراء دون الرجوع إلى متطلبات الدرس أو سياقه.',
   'اعتماد النتيجة قبل فحصها أو اختبارها على حالة مناسبة.',
   'استبدال القاعدة المحددة بتصرف عام لا يحقق هدف التطبيق.',
   'تجاهل القيود والحالات الحدّية التي يوضحها المحتوى.'
 ]

 const readJson = async path => JSON.parse(await readFile(path, 'utf8'))
 const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim()
 const key = value => clean(value).normalize('NFKC').toLocaleLowerCase('ar')
   .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
   .replace(/[^\p{L}\p{N}]+/gu, '')

 function collectDistinct(values) {
   const seen = new Set()
   return values.map(clean).filter(value => {
     const normalized = key(value)
     if (!normalized || seen.has(normalized)) return false
     seen.add(normalized)
     return true
   })
 }

 function makeOptions(correct, pool, seed) {
   const target = clean(correct)
   const seen = new Set([key(target)])
   const distractors = []
   for (let step = 0; step < pool.length && distractors.length < 3; step += 1) {
     const candidate = clean(pool[(seed + step) % pool.length])
     const normalized = key(candidate)
     if (!normalized || seen.has(normalized)) continue
     seen.add(normalized)
     distractors.push(candidate)
   }
   for (const candidate of fallbackOptions) {
     if (distractors.length >= 3) break
     const normalized = key(candidate)
     if (seen.has(normalized)) continue
     seen.add(normalized)
     distractors.push(candidate)
   }
   if (distractors.length !== 3) throw new Error('Could not build three distinct distractors for: ' + target)
   const answer = seed % 4
   const options = distractors.slice()
   options.splice(answer, 0, target)
   return { options, answer }
 }

 function questionRecord({ id, courseId, lessonId, topic, skill, origin, difficulty, question, correct, pool, explanation, seed }) {
   const choice = makeOptions(correct, pool, seed)
   return {
     id, courseId, difficulty, topic, skill,
     lessonIds: [lessonId], origin, question,
     options: choice.options, answer: choice.answer,
     explanation: clean(explanation)
   }
 }

 function languageQuestions(course, lessons, baseCounts) {
   const rows = []
   for (let index = 0; index < lessons.length; index += 1) {
     const lesson = lessons[index]
     const existing = baseCounts.get(lesson.id) ?? 0
     const needed = Math.max(0, TARGET_PER_LESSON - existing)
     if (needed > 4) throw new Error(lesson.id + ' needs ' + needed + ' checks; expected a lesson quiz already in the bank')
     if (!needed) continue

     const objectivePool = lessons.filter(item => item.id !== lesson.id).map(item => item.objective)
     const principlePool = lessons.filter(item => item.id !== lesson.id).flatMap(item => item.keyPoints ?? [])
     const mistakePool = lessons.filter(item => item.id !== lesson.id).flatMap(item => item.commonMistakes ?? [])
     const practicePool = lessons.filter(item => item.id !== lesson.id).flatMap(item => [
       ...(item.practiceTasks ?? []).flatMap(task => task.acceptance ?? []),
       item.exercise
     ])
     const criteria = (lesson.practiceTasks ?? []).flatMap(task => task.acceptance ?? [])
     const practiceCriterion = criteria.find(value => clean(value)) ?? lesson.exercise
     const title = '«' + clean(lesson.title) + '»'
     const label = course.toUpperCase()
     const source = [
       {
         kind: 'objective', difficulty: 'easy',
         question: 'في مسار ' + label + '، ما الهدف الأساسي من درس ' + title + '؟',
         correct: lesson.objective,
         pool: objectivePool,
         explanation: 'الإجابة تصف الهدف التعليمي المعلن للدرس: ' + clean(lesson.objective)
       },
       {
         kind: 'principle', difficulty: 'medium',
         question: 'في مسار ' + label + '، أي مبدأ أساسي يوضحه درس ' + title + '؟',
         correct: (lesson.keyPoints ?? [])[0],
         pool: principlePool,
         explanation: 'هذه من النقاط الأساسية المرتبطة مباشرة بالدرس: ' + clean((lesson.keyPoints ?? [])[0])
       },
       {
         kind: 'pitfall', difficulty: 'medium',
         question: 'في مسار ' + label + '، أي ممارسة تمثل خطأً شائعًا يجب تجنبه في ' + title + '؟',
         correct: (lesson.commonMistakes ?? [])[0],
         pool: mistakePool,
         explanation: 'يعرض الدرس هذا التصرف باعتباره خطأً ينبغي تجنبه: ' + clean((lesson.commonMistakes ?? [])[0])
       },
       {
         kind: 'application', difficulty: 'hard',
         question: 'في مسار ' + label + '، أي معيار يساعد على التأكد من نجاح تطبيق درس ' + title + '؟',
         correct: practiceCriterion,
         pool: practicePool,
         explanation: 'يرتبط هذا المعيار بالتمرين العملي للدرس: ' + clean(practiceCriterion)
       }
     ]
     for (let typeIndex = 0; typeIndex < needed; typeIndex += 1) {
       const item = source[typeIndex]
       if (!clean(item.correct)) throw new Error(lesson.id + ' is missing source material for ' + item.kind)
       rows.push(questionRecord({
         id: 'lx-' + course + '-' + lesson.id + '-' + item.kind,
         courseId: course, lessonId: lesson.id, topic: lesson.moduleId ?? lesson.id,
         skill: course, origin: 'lesson-expansion', difficulty: item.difficulty,
         question: item.question, correct: item.correct, pool: collectDistinct(item.pool),
         explanation: item.explanation, seed: index + typeIndex * 2
       }))
     }
   }
   return rows
 }

 function cyberQuestions(cyber, baseCounts) {
   const all = (cyber.tracks ?? []).flatMap(track => track.lessons ?? [])
   const rows = []
   for (let index = 0; index < all.length; index += 1) {
     const lesson = all[index]
     const existing = baseCounts.get(lesson.id) ?? 0
     const needed = Math.max(0, TARGET_PER_LESSON - existing)
     if (needed > 4) throw new Error(lesson.id + ' needs ' + needed + ' checks; expected its original cyber quiz in the bank')
     if (!needed) continue
     const title = '«' + clean(lesson.title) + '»'
     const summaryPool = all.filter(item => item.id !== lesson.id).map(item => item.summary)
     const principlePool = all.filter(item => item.id !== lesson.id).flatMap(item => item.keyPoints ?? [])
     const practicePool = all.filter(item => item.id !== lesson.id).map(item => item.example?.note)
     const explanationPool = all.filter(item => item.id !== lesson.id).map(item => item.quiz?.explanation)
     const source = [
       {
         kind: 'summary', difficulty: 'easy',
         question: 'في درس ' + title + '، ما الفكرة الأساسية التي ينبغي أن يتذكرها المتعلم؟',
         correct: lesson.summary, pool: summaryPool,
         explanation: 'تلخص هذه العبارة محور الدرس: ' + clean(lesson.summary)
       },
       {
         kind: 'principle', difficulty: 'medium',
         question: 'أي مبدأ يرتبط مباشرة بمحتوى درس ' + title + '؟',
         correct: (lesson.keyPoints ?? [])[0], pool: principlePool,
         explanation: 'هذا المبدأ وارد ضمن النقاط الأساسية للدرس: ' + clean((lesson.keyPoints ?? [])[0])
       },
       {
         kind: 'practice', difficulty: 'medium',
         question: 'أي ممارسة تعليمية صحيحة يوصي بها مثال درس ' + title + '؟',
         correct: lesson.example?.note, pool: practicePool,
         explanation: 'ملاحظة المثال توضح الممارسة الملائمة في هذا السياق: ' + clean(lesson.example?.note)
       },
       {
         kind: 'reasoning', difficulty: 'hard',
         question: 'لماذا تُعد القاعدة التالية مهمة عند تطبيق درس ' + title + '؟',
         correct: lesson.quiz?.explanation, pool: explanationPool,
         explanation: 'هذه العبارة تشرح سبب صحة القاعدة التي يعرضها الدرس: ' + clean(lesson.quiz?.explanation)
       }
     ]
     for (let typeIndex = 0; typeIndex < needed; typeIndex += 1) {
       const item = source[typeIndex]
       if (!clean(item.correct)) throw new Error(lesson.id + ' is missing cyber source material for ' + item.kind)
       rows.push(questionRecord({
         id: 'cx-' + lesson.id + '-' + item.kind,
         courseId: 'cyber', lessonId: lesson.id, topic: lesson.diagram ?? lesson.id,
         skill: 'cyber', origin: 'cyber-expansion', difficulty: item.difficulty,
         question: item.question, correct: item.correct, pool: collectDistinct(item.pool),
         explanation: item.explanation, seed: index + typeIndex * 2
       }))
     }
   }
   return rows
 }

 async function main() {
   const [courses, cyber, currentBank] = await Promise.all([
     readJson(COURSES_PATH), readJson(CYBER_PATH), readJson(BANK_PATH)
   ])
   const baseBank = currentBank.filter(question => !EXPANSION_ORIGINS.has(question.origin))
   const baseCounts = new Map()
   for (const question of baseBank) {
     for (const lessonId of question.lessonIds ?? []) {
       baseCounts.set(lessonId, (baseCounts.get(lessonId) ?? 0) + 1)
     }
   }
   const additions = []
   for (const course of courses) {
     const file = join(CONTENT, 'curriculum', 'lessons', 'by-course', course.id + '.json')
     const bundle = await readJson(file)
     if (bundle.id !== course.id || !Array.isArray(bundle.lessons)) throw new Error('Invalid course bundle: ' + course.id)
     additions.push(...languageQuestions(course.id, bundle.lessons, baseCounts))
   }
   additions.push(...cyberQuestions(cyber, baseCounts))
   additions.sort((left, right) => left.id.localeCompare(right.id))
   const expected = [...baseBank, ...additions]
   const seenIds = new Set()
   const seenQuestions = new Set()
   for (const question of expected) {
     const normalizedId = question.id
     const normalizedQuestion = key(question.question)
     if (seenIds.has(normalizedId)) throw new Error('Duplicate assessment id: ' + normalizedId)
     if (seenQuestions.has(normalizedQuestion)) throw new Error('Duplicate assessment wording: ' + question.question)
     seenIds.add(normalizedId)
     seenQuestions.add(normalizedQuestion)
   }
   const mode = process.argv.includes('--check') ? 'check' : 'write'
   const output = JSON.stringify(expected, null, 2) + '\n'
   if (mode === 'check') {
     const actual = JSON.stringify(currentBank, null, 2) + '\n'
     if (actual !== output) throw new Error('bank.json is stale; run npm run content:questions')
     console.log('lesson assessment expansion is up to date: ' + additions.length + ' added questions, ' + expected.length + ' total')
   } else {
     await writeFile(BANK_PATH, output, 'utf8')
     console.log('wrote ' + additions.length + ' additional assessment questions; ' + expected.length + ' total')
   }
 }

 await main()
