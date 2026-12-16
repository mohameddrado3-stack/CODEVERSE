# CODEVERSE 1.0 — release notes

## Getting the build

1. Open the latest green run of the **CODEVERSE Android APK** workflow in the Actions tab.
2. Download the **CODEVERSE-release-apk** artifact and unzip it. It contains `app-release.apk`.
3. Install it on the phone. It is signed with the same certificate as the build already on the
   device, so it installs over it and keeps the local data (progress, notes, projects, settings).
4. If Android refuses the install, the older build was signed with a different key: uninstall the
   old app first. That erases local data, so export a backup from inside the app before doing it.

The version name is `<major>.<minor>.<run number>`, and the version code is the CI run number, so a
newer download always installs over an older one.

## What is in it

- The whole curriculum and the ministry book are inside the APK. Nothing is downloaded on first
  run, so the book and the lessons work with no connection.
- The baccalaureate section: lessons, cumulative exams, and the project guidance.
- The editor with a real preview frame: the learner's own script runs, and an infinite loop is
  stopped after four seconds.
- The assistant: a plain chat, with the header, toolbar and composer laid out for both normal and
  200% system text size.
- System text size is followed across the app up to 200%, and the layout holds at a 320dp-wide
  screen.
- Local-only profile, progress, notes, snippets, projects, and versioned JSON backup export and
  import.
- An in-app privacy screen in Arabic and English.

## Known limits

- The manual TalkBack pass on five paths (Home, Baccalaureate, editor, assistant, a lesson) has not
  been done. The automated accessibility checks cover axe at the WCAG A/AA tags, named controls in
  the emulator tree, and the tab bar's right-to-left order; they do not replace a screen-reader
  walk-through.
- The AI assistant needs the Cloudflare Worker to be reachable and its origin allowlist to include
  the app's origin. When it is not, the screen says so and offers a retry; the rest of the app is
  unaffected.
- Only HTML, CSS and JavaScript run inside the app. The other language tracks can be edited but not
  executed.
- There is no Play Store listing. Distribution is the APK link, and `docs/play-checklist.md` lists
  what a store release would still need.
