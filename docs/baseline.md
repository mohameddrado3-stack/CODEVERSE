# CODEVERSE — Phase 0 baseline

Capture date: 2026-12-21  
Working branch: `agent/comprehensive-overhaul-phase0`  
Commit visible when this baseline was written: `558af5ea101d55661749e0cc89b8caa7f3a991e1`

This document separates measured values, historical reference values, and measurements that still require a physical low-memory Android device. Historical emulator results are not represented as measurements of the current branch.

## 1. Build environment

The repository CI workflow currently selects Node.js 22. The Android APK workflow selects Temurin Java 21 and Android platform/build-tools 35. The committed Gradle wrapper uses Gradle 8.11.1.

The CI build path uses:
- `npm install`
- `npm run content:validate`
- `npm run content:check`
- `npm run typecheck`
- `npm test`
- `npm run build`

The Android release path uses `npm ci`, `npm run build`, `npx cap sync android`, then `./gradlew assembleRelease`.

## 2. Storage baseline

The application storage adapter is `src/lib/appStorage.ts`. After startup hydration, synchronous reads are served from an in-memory map. Existing localStorage entries are migrated individually into IndexedDB; each copy is read back and compared before the original is removed. Failed copies remain available in the old store. Corrupt records are quarantined with their raw text rather than silently discarded.

Current IndexedDB details:
- Database: `codeverse-app`
- Schema version: `1`
- Stores: `kv`, `quarantine`, `meta`
- Explicit metadata key: `codeverse-schema-version`
- Record-copy checksum: FNV-1a over UTF-16 code units. It detects accidental copy corruption; it is not a cryptographic security hash.

The migration tests cover empty, medium, large, partially-corrupt and legacy profiles, interrupted migration, conflicting copies, failed writes, read-back mismatch, and localStorage fallback.

## 3. Historical performance and package measurements

### Android cold start

The checked-in `android-ci/cold-start-baseline.json` records measurements from build 1.0.258 in workflow run 49820884590:

| Android API | TotalTime |
| ---: | ---: |
| 23 | 932 ms |
| 29 | 2,910 ms |
| 34 | 3,105 ms |
| 35 | 3,146 ms |

The regression checker allows both a 50% relative increase and an absolute margin of 3,000 ms. These are historical values from the recorded build, not a fresh measurement of this branch.

### APK size

Release 1.0.262 was published on 2026-12-16. Its `app-release.apk` asset is 28,234,651 bytes (approximately 26.9 MiB). The current APK workflow enforces a 60 MiB ceiling. This is a published-release reference, not the size of an APK built from the current branch.

## 4. Automated evidence

At commit `c7fbdd0b8e6bf18a66ed170e517e1264462f8da0`, the secret scanner inspected 478 tracked files and found no credential patterns. The dependency audit reported zero vulnerabilities, including zero high/critical findings. The AI Worker typecheck, request tests and non-deploying package dry run passed.

At the subsequent content-validation run, the validator and generated-content checks both passed after the duplicate Node.js quiz wording was corrected. The first TypeScript run then caught three identical type errors in the resume test helper's default parameter; the helper was corrected in commit `e75990a6d9a32c04d75dc93a75126043cfefa589`. CI run 50884379351 is the verification run for the newer branch head; its final result must be checked before declaring Phase 0 green.

## 5. Screenshot baseline

The Android 34 screenshot tour artifact from workflow run 50107722141 contains 52 files, but the tour failed its own completeness assertions for five screens:
- Dark lesson duplicated the dark course frame.
- Dark exam duplicated the dark baccalaureate frame.
- Light home was captured in the wrong theme.
- Light academy duplicated the light home frame.
- Light exam duplicated the light baccalaureate frame.

Those images are retained as diagnostic material only. They are not accepted as a complete per-section baseline.

## 6. Measurements still pending

The following cannot be honestly inferred from GitHub CI or the historical release:

- Cold-start measurement of the current branch APK on a clean install.
- Memory usage on a physical low-end Android device with 2–3 GB RAM, including opening CodeStudio and running Pyodide.
- Final APK size of the current branch build.
- A fresh, complete screenshot inventory of each major section, with dark/light theme captured correctly.

The emulator smoke matrix can verify install, launch, crash state, navigation/back behavior and screenshots on its configured emulator images. It does not replace the requested physical-device memory measurement.
