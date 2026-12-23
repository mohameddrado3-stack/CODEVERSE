# CHANGES — where the plan document and the code disagree

The plan (`خطة تطوير وتعديل شاملة لتطبيق CODEVERSE`) was written from the APK, before the
source was available. Section 0 of that plan says the code is the reference when the two
disagree, and that the difference is recorded here. Each phase appends its own section.

## Phase 4 — content and learning quality

### Field names

- The plan names the correct answer `answerIndex`. The app's question type has always
  used `answer`, and every question in the bank, the exam session and the mistake log
  is written that way. The bank keeps `answer`. `answerIndex` is still the field name
  inside the baccalaureate lessons' own questions, where it already existed.

### The question bank is one file, not two

- The plan describes moving `assessment-data` and `curriculum-*` out of the bundle.
  In the code the bank was not one list: `assessment-bank.ts` held 84 hand-written
  questions and `full-assessment-bank.ts` added a question derived from every lesson
  quiz. Both are now `content/questions/bank.json`, with the derived questions
  materialised and linked back to their lesson by `lessonIds`. A validator check keeps
  a lesson's quiz and its bank question worded the same, so the two cannot drift.

### Duplicate questions

- Twenty-four questions were asked twice: the same wording in a lesson quiz and in the
  hand-written bank, sometimes with different distractors. `java-06` and `java-10` both
  ask about try-with-resources, `css-05` and `css-q6` both ask about
  `prefers-reduced-motion`, `rust-05` and `rust-13` both ask when `Result` is better
  than a panic. One record per wording is kept, and every lesson that asks it is listed
  in `lessonIds`. This is what made the cumulative exams repeat a question.

### Five questions per lesson

- The plan asks for at least five questions per published lesson, one of them applied.
  The content has one per lesson. The validator reports the gap (`W_COVERAGE`) and does
  not fail on it, because filling it is authoring work, not pipeline work. The number is
  in the validator output on every run.

### «الدرس جاهز» is a ratchet, not a snapshot

- The plan asks that a lesson show as available only when it has an explanation, an
  example, an application task, its common mistakes, a quiz and glossary terms. Applying
  that to today's content would hide 42 lessons (the foundation lessons of the fourteen
  courses, which have no `commonMistakes`), which the plan also says not to do — it asks
  to keep the current transparency for unwritten lessons. So the state is recorded in
  `content/curriculum/readiness.json`: which lessons meet the bar, and a floor that only
  goes up. CI fails if an available lesson loses a part or the count drops. Nothing was
  hidden, and nothing was invented to fill the 42.

### Glossary

- The plan asks for a single `glossary.json`. The app's cards are built from the
  baccalaureate lessons' `terms` and the language lessons' `keyPoints`. Rather than add a
  second source of terms that could disagree with the first, the validator checks those
  two fields as the lesson's glossary.

### Book search

- The plan lists re-extraction and Arabic OCR of the damaged pages next to the NFKC
  normalisation. NFKC and the removal of invisible characters are done. Reordering text
  around figures is not: it needs the original PDF and an OCR pass, and guessing at it
  would be worse than the current text.
- The search index is built at build time and committed
  (`public/book-search-index.json`) rather than generated into `dist` only, so the dev
  server and the tests read the same index the app ships, and CI can prove the committed
  copy matches the book text.

## Phase 7 and 8 — release gate and version

### The version name came from nowhere the docstring admitted

`android-ci/pin-android-build.py` says in its own docstring that the app's semver comes from
`package.json` and the build number is the patch position. The code hardcoded `0.1.<run>`, so the
first release would have shipped as 0.1.NNN no matter what `package.json` said. The script now
reads `package.json` and writes `<major>.<minor>.<run>`, and `package.json` is 1.0.0 for this
release. `versionCode` is still the CI run number, so it keeps increasing on its own.

### The credential scan is in CI

`scripts/scan-secrets.mjs` scans every tracked file for GitHub, OpenAI, Google, AWS, Slack, Stripe
and private-key patterns and fails the build on a hit. It reports the file, the line and the kind,
never the value. It is a working-tree scan, not a history scan, and it says nothing about the
runtime configuration of the deployed Worker.



## Phase 8 — release readiness

- The repository currently builds a signed APK artifact for testing, retained for 14 days. This is not a Google Play release and is not a permanent distribution page. Google Play requires an owner-confirmed channel and a dedicated AAB signing/upload process; it is not assumed by the current APK workflow.
- The previous Play checklist incorrectly treated the ministry textbook as part of the published APK. The production book feature is gated off pending written reuse permission; the build shows the official portal and rights notice.
- Data safety must account for user messages/context sent to the active AI provider, client IP processing for rate limiting, and Android backup of the entire WebView IndexedDB directory (including assistant conversations).
- App uninstall/clear-data removes local data only; it does not establish deletion of third-party provider data.
- Audience/age range, monetization, distribution channel, public privacy URL/contact and backup policy remain owner decisions. No Play submission or public release is authorized by this PR.
