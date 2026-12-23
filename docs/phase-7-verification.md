# Phase 7 — verification and observability

## Automated checks

CI runs TypeScript checks, unit tests, Worker request tests, content validation, generated-content checks, the custom secret scan, dependency audit, production build gate, preview-frame execution, axe in both themes, and mobile screenshot assertions. Phase 7 adds browser-driven core-flow coverage for:
- opening an academy lesson, completing its knowledge check, and recording completion;
- opening the baccalaureate cumulative-exam builder and checking lesson selection controls;
- completing a local assessment, checking its result, and verifying an incorrect response is captured in the mistakes panel;
- searching the curriculum;
- creating a CodeStudio project and verifying it survives a reload.

The AI-generated baccalaureate exam itself is not called against a production model in CI. The builder and selection UI are verified in the browser; Worker request handling is checked by the local Worker suite. A staging-only contract test against an owner-configured staging Worker remains a release gate.

## Coverage

The focused coverage gate targets progress, resume, mistakes, exam selection/progress, spaced-repetition and durable-storage modules. It enforces at least 80% statements, lines, functions and branches on those modules. A coverage failure blocks acceptance; the project must not lower the threshold just to get a green check.

## Load and security

A small k6 run hits only the local Worker's health route. It verifies local process responsiveness and p95 latency without sending requests to a provider or spending API quota. It is not evidence of model-throughput capacity, per-user quota correctness across Cloudflare regions, cost ceilings, or production SLOs. Those need a separately authorized staging test with explicit budgets.

The repository's custom secret scan and dependency audit remain required. Worker request-shape, CORS, limiter, output guard and privacy regression tests run locally in CI.

## Device-only acceptance

The following still require actual supported Android devices and cannot be inferred from desktop Chromium:
- 2 GB RAM pressure while CodeStudio and Python runtime are open;
- force-stop/relaunch durability, including an unfinished quiz and editor draft;
- TalkBack manual pass, large text, keyboard focus, landscape, tablet and 320 dp layouts;
- cold-start time on a mid-range phone and APK/AAB download size;
- Android notification permission and back-stack behavior.

No telemetry is enabled by this phase. Any future diagnostics must be explicit opt-in, minimized, documented, and must never contain question answers, code, conversation content, or personal profile data.
