# CODEVERSE — Phase 0 baseline

Capture date: 2026-12-21. This baseline separates measured values, historical references, and physical-device measurements that remain pending.

## Build environment

CI uses Node.js 22. Android CI uses Temurin Java 21 and Android platform/build-tools 35. The Gradle wrapper is pinned to 8.11.1 and the Android Gradle Plugin to 8.7.2. Capacitor runtime/plugins are pinned to the exact versions in package-lock.json. CI uses npm ci, and npm run env:check verifies these constraints.

## Storage baseline

The appStorage adapter hydrates synchronous in-memory reads from IndexedDB. Legacy localStorage keys are copied one at a time, read back and compared before the old value is removed. Failed writes remain readable in localStorage; malformed records are quarantined with their raw text.

- Database: codeverse-app
- Schema version: 1
- Object stores: kv, quarantine, meta
- Explicit metadata version key: codeverse-schema-version
- Copy checksum: FNV-1a over UTF-16 code units. It detects accidental corruption; it is not a cryptographic hash.

Migration tests cover empty, medium, large, partially corrupt and old profiles, interrupted migration, conflicts, failed writes, failed read-back and localStorage fallback.

## Historical performance and package references

The committed android-ci/cold-start-baseline.json records build 1.0.258 from workflow run 49820884590: API 23 = 932 ms; API 29 = 2,910 ms; API 34 = 3,105 ms; API 35 = 3,146 ms. The regression checker allows both 50% relative and 3,000 ms absolute margins. These are not current-branch measurements.

Release 1.0.262 was published 2026-12-16. The app-release.apk asset is 28,234,651 bytes (about 26.9 MiB). The APK workflow's ceiling is 60 MiB. This is not the size of a fresh Phase 0 APK.

## Existing automated evidence

At commit c7fbdd0b8e6bf18a66ed170e517e1264462f8da0, secret scanning checked 478 tracked files and found no credential patterns. The dependency audit reported zero high/critical vulnerabilities. AI Worker typecheck, request tests and non-deploying packaging passed.

The previous Android screenshot tour uploaded 52 files but failed completeness assertions for five screens: dark lesson duplicated dark course; dark exam duplicated dark baccalaureate; light home had the wrong theme; light academy duplicated light home; light exam duplicated light baccalaureate. This artifact is diagnostic, not a complete baseline.

## Pending measurements

- Cold start of the current branch APK after clean install.
- Memory use on a physical 2–3 GB Android device while using CodeStudio and running Pyodide.
- Final APK size of the current branch's signed build.
- Complete current-branch screenshots of all major sections and correct dark/light themes.

The emulator matrix can verify install, launch, crash state, navigation/back behaviour and emulator screenshots. It cannot replace memory measurement on the requested physical low-memory device.


## Current Phase 0 branch — Android measurement status

The signed APK built by workflow run 50886218134 was 28,234,612 bytes (26.9 MB). Its signing-certificate check passed, the APK was not debuggable, no signing/secret patterns were detected, and the 60 MiB size ceiling passed.

The old smoke run recorded these Android Activity launch times with `am start -W`:

| Android API | Historical reference | Activity TotalTime |
| ---: | ---: | ---: |
| 23 | 932 ms | 1,041 ms |
| 29 | 2,910 ms | 1,836 ms |
| 34 | 3,105 ms | 3,821 ms |
| 35 | 3,146 ms | 4,933 ms |

**Important correction:** these values are Activity-launch timing, not proof that the app UI was ready. Visual inspection of the screenshot artifacts showed API 23 and API 29 remained on the inline HTML boot screen (`بنجهّز مساحتك…`) even though the earlier smoke script marked them PASS. API 34 and API 35 reached the React-rendered profile dialog. The earlier "all four passed" statement was therefore a false positive and is not accepted as Phase 0 evidence.

The smoke test has since been hardened to wait for an explicit `[CODEVERSE_BOOT] React root render requested` marker and to save the Android WebView provider and Chromium console diagnostics. The native shell initialization was reordered so SplashScreen.hide is attempted before optional StatusBar setup, and plugin failures are isolated. Re-run on the latest Phase 0 head is required before app readiness can be claimed.

## Screenshot baseline status

The first full-section pass created 23 of 24 requested images. The missing/incorrect item was `light-home`: the screenshot showed the Privacy page because the theme pass ended on Privacy and did not reliably navigate to Home before capturing. The capture script now explicitly activates the visible mobile Home tab and verifies the page breadcrumb is `الرئيسية` together with the Home hero before saving. Re-run the capture workflow on the latest head is required before accepting the full screenshot baseline.

## Physical-device measurement still pending

Memory use on a physical low-end Android device with 2–3 GB RAM while opening CodeStudio and running Pyodide cannot be inferred from GitHub emulators. This still requires a real device measurement and remains pending.
