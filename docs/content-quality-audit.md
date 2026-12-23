# Content quality audit

This report is tied to the content validator output from CI run 51107478683 on
commit 87d0b14ba9806bdfdf52fa345d6a7c3b3b5d49b4 (22 December 2026).

## Current inventory

| Area | Count |
|---|---:|
| Authored language lessons | 238 |
| Baccalaureate lessons | 14 |
| Defensive cyber lessons | 20 |
| Total lesson records | 272 |
| Lessons marked ready | 230 |
| Lessons not yet ready | 42 |
| Assessment-bank questions | 388 |
| General-bank questions without a direct lesson link | 82 |
| Scanned book pages currently in source | 95 |
| Book search index lines | 4,510 |

The readiness manifest is a ratchet at 230. The 42 incomplete lessons are not to be advertised as
ready until their missing learning elements are authored and reviewed.

## Assessment coverage

CI reports that **258 of 272 lesson records have fewer than five linked questions**. A direct
join of the 388-question bank to the 230 ready lesson IDs gives. The reproducible, per-lesson detail is in `content/reports/question-coverage.json`.

| Ready-lesson question coverage | Lessons |
|---|---:|
| 0 linked questions | 0 |
| 1 linked question | 216 |
| 2–4 linked questions | 0 |
| 5 or more linked questions | 14 |
| Total ready lessons | 230 |

The 14 ready lessons with five linked questions are the four lessons in each of the four
baccalaureate chapters. The other 216 ready language/cyber lessons currently have one linked
question each. In addition, 82 bank questions have no direct lesson link; these remain general
bank items and do not count toward lesson-level coverage. The validator's all-lesson result is the release-quality measure; the ready-only
join is included to make the immediate learner-facing gap visible.

The five-question target therefore requires at least four additional reviewed questions for each
of those 216 ready lessons, plus coverage for the incomplete lessons once they meet the readiness
bar. Do not fill this gap by bulk-generating questions and calling them approved. Every new item
needs a subject-matter review for the correct answer, plausible distractors, explanation, level,
curriculum alignment, and duplication.

## Book mapping and rights

The source contains 95 scanned pages and a page map for all 95 pages. Four pages (1, 2, 94, 95)
are not mapped to lesson IDs; they are front matter / rights / back-matter pages, not missing
curriculum lessons. The source book includes an explicit rights notice requiring written permission
before reproduction.

No permission document is recorded in this repository. Consequently the production build now
excludes the 95 page images, extracted page text, and search index by default. The original
educational lessons and page-number references remain in source; the local book reader is hidden in
production until authorization is recorded and the explicit build gates are enabled. See
docs/book-rights-authorization.md.

## Remaining human review

- Complete the 42 incomplete lessons without lowering the 230-ready ratchet.
- Increase question coverage through reviewed, lesson-linked questions.
- Review content correctness, terminology, and sources with a qualified subject teacher.
- Verify the original book use rights before any production redistribution.
