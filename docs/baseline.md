# CODEVERSE — Phase 0 baseline

Capture date: 2026-12-21  
Branch: `agent/phase0-foundation-acceptance`  
Verified commit: `eb1bd7e1d59401d986c623103f95010e19ae4437`

This baseline distinguishes measured current-branch values from historical references and physical-device measurements that remain pending.

## Build environment

- CI runtime: Node.js 22.
- Android build runtime: Temurin Java 21.
- Android platform/build-tools: 35.
- Gradle wrapper: 8.11.1.
- Android Gradle Plugin: 8.7.2.
- Capacitor runtime/plugins: exact versions pinned to the versions resolved in `package-lock.json`.

CI uses `npm ci`, then `npm run env:check` verifies Node, Java, Gradle, Android Gradle Plugin and Capacitor pins. `npm run lint` checks the PR diff with `git diff --check`; the checkout uses full history so the base comparison is available.

## Storage baseline

The single application storage adapter is `src/lib/appStorage.ts`. It hydrates synchronous in-memory reads from IndexedDB. Legacy localStorage entries are copied individually, read back and compared before the old value is removed. Failed copies remain readable in the old store; malformed records are quarantined with their raw text.

- Database: `codeverse-app`
- Schema version: `1`
- Object stores: `kv`, `quarantine`, `meta`
- Explicit version metadata key: `codeverse-schema-version`
- Checksum: FNV-1a over UTF-16 code units. This detects accidental copy corruption; it is not a cryptographic security hash.

IndexedDB object stores are created only when absent during upgrade. Migration tests cover empty, medium, large, partially corrupt and old profiles; interrupted migration; conflicts; failed writes; failed read-back; fallback; and the explicit schema-version marker.

Characterization tests cover lesson completion, the existing XP/level formula, mistake history, resume ordering, exam progress and streak behavior. The XP formula was extracted without changing its arithmetic.

## Current branch — CI and visual baseline

CI run: `50893913338` — **success**. The main job passed environment verification, diff lint, content validation, generated-content verification, TypeScript, unit tests, web build, learner-code preview, axe accessibility checks in both themes, and screenshot capture. The AI Worker typecheck, request-handling tests and dry-run packaging also passed. No Worker deployment was performed.

The screenshot artifact `codeverse-section-screenshots` (run `50893913338`) contains **24/24** mobile screenshots: 12 core sections in dark theme and the same 12 in light theme. The manifest reports no failed captures. The Home images were visually checked to confirm they show the Home screen rather than the previous Privacy screen.

## Current branch — signed Android APK

Android workflow run: `50893913321` — **success**.

The signed `app-release.apk` is **28,242,874 bytes** (approximately **26.93 MiB**). The existing signing certificate matched; the APK is not debuggable; no signing-key/secret material was detected in the package; and the 60 MiB budget passed.

## Current branch — Android emulator results

The smoke test distinguishes WebView engines below the app's supported minimum (Chrome/WebView 111) from supported engines. Old engines get a standalone compatibility/update screen before the modern app bundle is evaluated; supported engines must show the real app and pass internal navigation/back checks.

| Android API | WebView/Chrome | Expected path | Cold Activity TotalTime | Result |
| ---: | ---: | --- | ---: | --- |
| 23 | 44 | Compatibility/update screen | 990 ms | PASS |
| 29 | 74 | Compatibility/update screen | 1,774 ms | PASS |
| 34 | 113 | Full React UI + internal navigation/back | 3,351 ms | PASS |
| 35 | 124 | Full React UI + internal navigation/back | 2,574 ms | PASS |

The timing values are from Android `am start -W` `TotalTime`, not end-to-end time-to-interactive. Every value stayed within the existing regression allowance relative to the historical baseline below. API 34 and API 35 reached an internal screen, and pressing Back kept the CODEVERSE Activity in the foreground. API 23 and API 29 correctly displayed a compatibility screen because their installed WebViews are below the supported minimum; these two environments are not counted as supporting the full React feature set. The four emulator jobs also checked install, launch and the crash log.

The previous smoke script was found to have false positives: an old app boot screen and a stale resumed-Activity value could be reported as success. The test now checks actual visible screenshot pixels, the currently focused window, WebView provider/version, and the real compatibility/full-app path. The previous API 34 ANR screenshot was also investigated; the latest API 34 run passed and its screenshot shows the real Assistant screen with no ANR dialog.

## Historical comparison

The committed `android-ci/cold-start-baseline.json` records build 1.0.258 from workflow run `49820884590`:

| Android API | Historical TotalTime |
| ---: | ---: |
| 23 | 932 ms |
| 29 | 2,910 ms |
| 34 | 3,105 ms |
| 35 | 3,146 ms |

The regression checker allows both a 50% relative increase and an additional 3,000 ms. Current-branch timings are shown above and are within this allowance.

## Remaining physical-device measurement

One Phase 0 baseline item is still open: **real memory-use measurement on a physical low-end Android device with 2–3 GB RAM while opening CodeStudio and running Pyodide**. GitHub's emulator images do not substitute for that physical-device test. It must be measured on the actual target device before Phase 0 can be declared fully accepted.

