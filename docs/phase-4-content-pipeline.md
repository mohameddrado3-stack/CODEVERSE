# Phase 4 — the content pipeline and the book search (engineering half)

What changed, what is proved, what is left, and where the plan document and the code
disagree.

This document began as the engineering half of section 9 of the plan: the pipeline,
the checks, the search fix and the size gate. The curriculum-authoring workstream has
since advanced in the draft branch agent/curriculum-expansion-25-lessons:
phase eight adds 112 lessons (eight per language/technology path), and 21 repeated
topics in earlier phase packs have been re-authored. Every one of the 14 paths now
contains 25 distinct authored lessons, linked to lesson-level assessment checks.

The readiness manifest now covers 384 ready entries: 350 language/technology lessons,
14 Baccalaureate lessons and 20 defensive cybersecurity lessons. This is not the end
of the wider content plan: the separate 8–10 cybersecurity lab expansion, the target
of five assessment questions per lesson, a full language/editorial review, and the
penultimate AI service/provider verification remain separate work. These changes are
still on a draft branch and have not been merged into main.

## 1. The content left the bundle

The curricula and the question bank were TypeScript literals inside `src/data/`. They
are JSON under `content/` now, described by the schemas in `content/schema/`.

`src/data/*.ts` kept every path and every exported name, so the app, the lazy imports
and the chunking in `vite.config.ts` all stayed as they were. Each module is a loader
now. `vite.config.ts` groups the JSON with the loader it belongs to, which is why the
built chunks still split the way they did before (see the size section).

`scripts/migrate-content.mjs` is the one-time migration. It reads the modules with
esbuild, writes the JSON, and materialises the question bank: the hand-written
questions plus the ones the lessons and chapters carry in their quizzes, now with a
`lessonIds` link and the tags. It stays in the repository as the record of how the
files were produced; it is not part of the build.

Two things the migration had to decide, both recorded in `CHANGES.md`:

- **Twenty-four questions were asked more than once.** The same question was written
  into a lesson quiz and into the hand-written bank, sometimes with reworded
  distractors (`java-06` and `java-10` both ask about try-with-resources; `css-q6` and
  `css-05` both ask about `prefers-reduced-motion`). This is the repeat he saw in the
  cumulative exams. The bank keeps one record per wording and lists every lesson that
  asks it, so the validator can prove the two stay in step.
- **42 earlier lessons were missing their common-mistake notes.** Those gaps have now
  been filled in the foundation, additional and advanced packs, and the lesson bundles
  expose the same arrays to the app. The readiness manifest has been regenerated and
  its ratchet raised to 384, so those notes cannot quietly disappear in a later change.

## 2. The validator

`npm run content:validate` runs in CI before typecheck. It validates every file
against its schema and then checks the things a schema cannot express: unique ids,
lesson to module links, chapter membership, question shape, question to lesson links,
duplicate questions, the page map, and the book text.

The tests in `src/lib/__tests__/content-validation.test.ts` prove it works both ways.
They run it on the content the app ships (must pass) and on eighteen deliberately
broken copies of a small valid tree, each broken in one way, and require the matching
error code:

    E_DUPLICATE_ID            a lesson id used twice
    E_LESSON_MODULE           a lesson pointing at a module that does not exist
    E_READINESS_REGRESSION    an available lesson losing its common mistakes
    E_READINESS_FLOOR         the ready count dropping below the floor
    E_QUESTION_OPTIONS        a question with five options
    E_QUESTION_ANSWER         an answer that does not point at an option
    E_QUESTION_EXPLANATION    a question with no explanation
    E_QUESTION_TAGS           a question with no topic
    E_QUESTION_COURSE         a question for a course that does not exist
    E_DUPLICATE_QUESTION      the same wording twice
    E_LESSON_QUIZ_LINK        a lesson quiz that is not in the bank
    E_CHAPTER_LESSON          a lesson missing from its chapter
    E_SCHEMA                  a required part missing
    E_PAGE_MAP_LESSON         a page mapped to a lesson that does not exist
    E_PAGE_MAP_RANGE          a page missing from the map
    E_BOOK_TEXT_DIRTY         presentation forms still in the book text
    E_COURSE_NO_LIBRARY       a course with no modules
    (and one run that breaks two things at once, to show it reports both)

## 3. Question tags and the repeat rule

The bank is tagged with `difficulty`, `topic`, `skill` and `lessonIds`.
`src/lib/exam-selection.ts` is the draw:

- a third of the paper comes from «أخطائي» when there is anything there;
- the difficulty mix is 30/40/30;
- questions are interleaved by skill, so a paper covers the curriculum instead of
  stacking the course with the most questions;
- a window of the last three exams is kept. A question inside it is not asked while
  the pool can fill the paper without it. When it cannot, the paper is completed from
  the oldest exam first, and the draw reports what it repeated.

Tests cover the window across four consecutive exams, the oldest-first fill, the
difficulty mix, skill balance, the weak share, the course filter and the questions
that are dropped for a bad answer.

**This module is not wired into the app yet.** The draw lives in `App.tsx`, which is
the other workstream's file, so wiring it is a two-line change there: call
`selectExamQuestions({ bank, courseId, window: readExamWindow(), weakQuestionIds })`
where `createExam` is called, and `writeExamWindow(pushExamToWindow(readExamWindow(),
ids))` when an exam is finished. Until that lands, the app still uses the old draw and
the old thirty-id list.

## 4. The book search

Four separate faults, four fixes:

| Fault | Fix |
| --- | --- |
| 151 characters of Arabic presentation forms on pages 1, 72, 77, 94 and 95, so «البرمجة» was stored as «اﻟﺒﺮﻣﺠﺔ» | `scripts/normalize-book-text.mjs` folds them with NFKC; the file is repaired in place and the script is idempotent |
| 12 invisible control characters left by the extractor | removed by the same pass, and rejected by the validator if they come back |
| A query typed with harakat was split into pieces before it was normalised, so it found nothing | `src/lib/arabic-normalize.ts` folds the query first; it removes tashkeel and tatweel and unifies alef, yaa, waw and taa marbuta |
| Search only worked after the book tab had been opened once, because the index was built on the first search | `public/book-search-index.json` is built at build time; the first search fetches it, and the fallback to building from the page text is kept only for an older cached bundle |

`src/data/page-lesson-map.ts` reads the generated page to lesson map, so a lesson can
offer «اقرأ صفحة كذا». The map is derived, not authored: the book prints the lesson
number in the running header of every lesson page, and 90 of the 95 pages are mapped
from that header. Three more are mapped by rare-keyword overlap, and the cover, the
English cover, the credits page and the back cover are left unmapped rather than
guessed at. Every lesson has between six and ten pages.

`src/lib/__tests__/book-search.test.ts` is the proof: twenty terms from the book are
searched four ways each — as written, with harakat, with a tatweel, and with alef,
taa marbuta and yaa spelled the other way — and every variant has to bring back the
page the term is on. Two more tests cover the extraction bug itself (a word typed in
the presentation forms still finds page 1) and the index being ready without the book
tab ever being opened.

## 5. The size gate

`scripts/report-bundle-size.mjs` walks `dist/`, groups it by kind, gzips what is
compressible, writes `dist/bundle-size.json` and compares the result with
`content/bundle-budget.json`. `npm run build` ends with it, so a build that grows past
the budget fails before it can ship.

Measured when the budget was introduced:

    total      39.0 MB      (11.9 MB of it Pyodide, 16.5 MB of it the book images)
    javascript  8.2 MB      largest chunk 3.5 MB (the TypeScript compiler, loaded on demand)
    css         233 kB
    book-text.json         295 kB
    book-search-index.json 606 kB

The search index adds 606 kB (130 kB gzipped) to what the app ships, because it keeps
the original line next to the folded one: the reader is shown the book's own spelling
rather than the folded copy. That is the one deliberate increase in this phase, and
the budget is set above it.

## What is deferred

- **The exam draw is not wired into `App.tsx`** (see section 3). The rule is written
  and tested; the app still uses the old draw.
- **The page map is not shown in a lesson yet.** The data and the lookup module are
  there; the lesson screen belongs to the other workstream.
- **Re-extraction and OCR of the damaged pages** is not done. NFKC repairs the
  character forms; it does not repair text that the extractor put in the wrong order
  around a figure. That needs the original PDF and an Arabic OCR pass.
- **Five questions per lesson** is a report, not a gate, because the content does not
  meet it yet.
- **The ministry book's rights** are the owner's decision and are untouched here.

## Risks

- `src/data/*.ts` are now loaders with a cast to the existing types. The types are not
  generated from the schemas, so a JSON field could drift from the TypeScript type
  without a compile error. The validator and the schema tests are what catch that; a
  zod-based loader would catch it at compile time at the cost of a runtime dependency
  in the bundle.
- `App.tsx` builds an `AssessmentQuestion` on the fly when it rebuilds an exam from
  «أخطائي», which is why `topic`, `skill`, `lessonIds` and `origin` are optional in
  the type. The validator requires them in the bank.
- The 606 kB index is a real cost on a slow connection. If it becomes a problem, the
  folded lines alone would halve it, at the price of a second fetch for the original
  text when a snippet is shown.
