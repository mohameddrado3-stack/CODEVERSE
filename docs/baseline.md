# CODEVERSE — Phase 0 baseline

Capture date: 2026-12-21  
Branch: `agent/phase0-foundation-acceptance`

This file distinguishes verified results from outstanding acceptance checks. Phase 0 is not marked fully accepted while the latest Android 35 ANR investigation and real-device memory measurement remain open.

## Build environment and dependency security

- CI runtime: Node.js 22 (environment check enforces Node 22.12+).
- Android build runtime: Temurin Java 21.
- Android platform/build-tools: 35.
- Gradle wrapper: 8.11.1.
- Android Gradle Plugin: 8.7.2.
- Capacitor runtime/plugins: exact versions pinned in `package-lock.json`.
- CI install: `npm ci`; no runtime lock regeneration.
- `npm run lint`: `git diff --check origin/main...HEAD`.

A dependency audit initially found high-severity advisories through the Capacitor CLI/native-run `plist` dependency. The project now pins the compatible patched `plist@5.2.2` through a root override; the regenerated lockfile is committed to this branch. The environment check loads the package through Node's CommonJS require path and verifies its `parse` and `build` exports. The dependency audit for the patched dependency tree reported **0 info, 0 low, 0 moderate, 0 high and 0 critical vulnerabilities**. Subsequent CI uses the committed lockfile directly with `npm ci`.

## Storage and characterization baseline

The single application storage adapter is `src/lib/appStorage.ts`. It hydrates synchronous in-memory reads from IndexedDB. Legacy localStorage entries are copied individually, read back and compared before the old value is removed. Failed copies remain readable in the old store; malformed records are quarantined with their raw text.

- Database: `codeverse-app`
- Schema version: `1`
- Object stores: `kv`, `quarantine`, `meta`
- Explicit metadata version key: `codeverse-schema-version`
- Checksum: FNV-1a over UTF-16 code units; detects accidental copy corruption and is not a cryptographic security hash.

Object stores are created only when absent during upgrades. Migration tests cover empty, medium, large, partially corrupt and old profiles; interrupted migration; conflicts; failed writes; failed read-back; fallback; and the explicit schema-version marker. Characterization tests cover lesson completion, the existing XP/level formula, mistake history and resume ordering. Existing streak and exam-progress tests remain in the suite.

## Web CI and screenshot baseline

The latest complete web CI run on the committed security lockfile passed the clean install, environment checks, changed-file lint, content validation, generated-content verification, TypeScript, unit tests, web build, learner-code preview, axe accessibility checks in both themes, and AI Worker checks.

The section screenshot artifact contains **24 mobile screenshots**: 12 core sections in dark theme and the same 12 in light theme. The Home captures were corrected to activate the visible mobile Home tab and assert the Home breadcrumb/hero instead of accidentally saving the previous Privacy page. The screenshot artifact is separate from emulator smoke screenshots.

## Android build and compatibility

The signed release APK built from the committed dependency tree measured **28,242,868 bytes** (approximately 26.93 MiB). The signing-certificate, non-debuggable, embedded key/secret and 60 MiB budget checks passed.

The app's supported minimum WebView is Chrome/WebView 111. A small ES5 compatibility gate runs before the modern React bundle:
- Android API 23 / WebView 44: legacy update/compatibility page is expected; the full React app is not supported on this engine.
- Android API 29 / WebView 74: legacy update/compatibility page is expected; the full React app is not supported on this engine.
- Android API 34 / WebView 113: supported path; the real React UI and internal navigation/back have passed.
- Android API 35 / WebView 124: latest evidence showed an Android "Application Not Responding" dialog after attempting to close the first-run profile dialog. This is not accepted as a pass.

The smoke script has been tightened so that a changed screenshot cannot be mistaken for a successful dialog dismissal, the focused window must be the exact CODEVERSE MainActivity, and ANR log entries fail the job. A new emulator run is required to verify this stricter check and establish whether API 35 is still encountering an app hang. Older runs' Activity `am start -W` timings are not considered end-to-end time-to-interactive.

## Outstanding physical-device requirement

Memory use on a **physical low-end Android device with 2–3 GB RAM** while opening CodeStudio and running Pyodide is still unmeasured. GitHub emulator data cannot replace this requested real-device measurement.

## Acceptance status

Foundation code, pinned toolchain, storage marker/migration protections, characterization tests, reproducible CI, dependency audit remediation, signed APK build, and 24-section screenshot capture are implemented. Phase 0 remains **pending acceptance** until (1) the latest strict Android 35 smoke run is clean or its defect is repaired, and (2) memory use is measured on the target physical device.
