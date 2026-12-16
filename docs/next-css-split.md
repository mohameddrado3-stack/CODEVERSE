# Next work: split the screen stylesheets without moving the cascade

Status: decided, not started. Written down so it can be picked up cold.

## What is wrong today

`src/main.tsx` imports every screen's stylesheet eagerly:

    tokens.css, index.css, academy.css, assessment.css, ai-assistant.css,
    code-studio.css, cyber-academy.css, cyber-tools.css, learning-suite.css,
    progress.css, system.css

That is one 34 kB gzipped file blocking the first paint, of which the first screen
needs only tokens, index, assessment and system.

Every screen component already imports its own sheet as well, so the sheets could
travel with the lazy chunks they belong to. The reason they do not is ordering:
`system.css` is imported **last on purpose**, because it carries overrides for the
per-screen sheets. Load `academy.css` after `system.css` and the overrides lose.

That was not a theory. It happened: moving the sheets out of the entry made the
baccalaureate hero icon turn teal and the active tab lose its gold fill, because
`academy.css` then arrived after `system.css`. It was caught by comparing computed
colours on the same screen across two builds, not by looking at a screenshot.

## What the override surface actually is

Rules in `system.css` whose selectors target a screen's own classes:

| prefix      | rules |
| ----------- | ----- |
| `.ai-*`     | 113   |
| `.bac-*`    | 17    |
| `.progress-*` | 16  |
| `.cyber-*`  | 7     |
| `.studio-*` | 4     |
| `.learning-*` | 2   |
| **total**   | **159** |

Those 159 rules are the work. The other ~208 rules in `system.css` are shared
component and utility styles that belong where they are.

## The two options

**Option 1, the proper split.** Move each of the 159 override rules into the sheet
of the screen it belongs to, then remove that sheet from `main.tsx` and let it ride
with its chunk. Order stops mattering because each screen's rules live in one file.
Cost: a careful pass over 159 rules, and a per-screen comparison to prove nothing
moved. Benefit: the entry stylesheet drops from 34 kB gzipped to roughly 22 kB, and
each screen only pays for its own rules.

**Option 2, the cheap one, rejected.** Leave the rules where they are and have each
lazy component import `system.css` after its own sheet. Order becomes deterministic
and the entry CSS drops the same amount, but `system.css` (61 kB raw) is then
duplicated into five or six chunks. Paying ~300 kB of duplicated CSS across the
build to save 12 kB of render-blocking CSS is the wrong trade on a phone.

**Decision: option 1, as its own batch.** The gain is 12 kB gzipped of
render-blocking CSS. After the first-paint work already merged (723 kB to 142 kB on
first load) that is a small win, and it is not worth risking a cascade shift across
every screen at the same time as other changes.

## How to verify it, and why this method

Per screen, before and after, at **390 and 360 wide, dark theme, largest text
(24px root)**:

1. Record computed `color`, `background-color`, `border-color`, `font-size` and
   `display` for a fixed list of selectors on each screen.
2. Diff the two runs. Any difference is either intended and named in the commit, or
   a regression.
3. Screenshot both and read them.

A screenshot alone is not enough. The cascade regression above was invisible until
the numbers were compared, and it is the class of bug that ships looking fine to
anyone who opens the screen right after the change.

## Not in scope

- Shared component styles stay in `system.css`.
- No token changes: the type scale and the contrast tokens are settled.
- No visual redesign: this is a loading change that must look identical afterwards.
