# Assistant API (Worker)

The app talks to one Cloudflare Worker. System prompts live on the Worker only. The client sends a
mode name and data, never text that becomes a prompt.

## Routes
- `POST /v1/chat` is the documented route.
- `POST /chat` is the same handler. It stays until the installed builds that call it are gone.
- `POST /exam`, `GET /health`, `GET /book` are unchanged.

## Request (JSON, at most 140 KB)
Allowed fields: `mode`, `message`, `history`, `messages` (older shape), `page_text`, `lesson_title`,
`lesson_text`, `items`, `device_id`, `stream`. Any other field is refused with 400, it is never ignored.
- `mode` must be one of the approved modes.
- `history`: at most 120 entries, each `{role, content}`, content under 38,000 characters.
- `page_text`: clipped to 8,000 characters. It is data, delivered to the model inside a delimited
  block in the learner turn, never in a system message.
- `device_id`: opaque, 8 to 64 characters of `A-Z a-z 0-9 _ -`. Random, made on the device.
- `stream`: boolean.

## Responses
- Plain: `200 {"response": "..."}`.
- Streaming (`stream: true`, remote provider, ordinary answers): `200 text/event-stream`.
  Events: `{"delta":"..."}` repeated, then `{"done":true,"text":"..."}`. `text` is what the app keeps:
  if the answer fails the language guard, the checked answer replaces what streamed. `{"error":"server"}`
  ends a stream that failed. Turns about the project are reshaped after the model writes them, so they
  return plain JSON even when `stream` is true. The client reads the content type.
- Closing the connection aborts the upstream model request.
- Errors carry a `code` where the app needs one: `ai_busy` (503), `ai_quota_exhausted` (503),
  `daily_limit` (429), `assistant_disabled` (503, Arabic notice). A 429 without a code is the
  20 per minute limiter.

## Limits
20 per minute per address, then a daily cap per address (default 200) and per device (default 60),
`ASSISTANT_DAILY_IP_LIMIT` and `ASSISTANT_DAILY_DEVICE_LIMIT` override them. They are counted in the
colo cache: a speed bump for a runaway client, not a global quota. A global cap would need a KV
namespace, an account change that is deliberately out of scope.

## Switches
`ASSISTANT_DISABLED=true` turns the assistant off with an Arabic sentence. Conversation content is not
logged. CORS allows only the app origins in `APP_ORIGINS`.

## Client
Worker address: build variable `VITE_AI_PROXY_URL`. There is no remote override, on purpose: the CSP names one Worker host, and widening it to every workers.dev subdomain is the wrong trade for an app that carries exam answers. Conversations are in IndexedDB
(`codeverse-assistant`), capped at 4 MB in total and 200 messages per thread, and are included in current Android OS backups because the backup rules include the shared WebView IndexedDB directory. The app cannot yet select the progress database without the assistant database. See `docs/release-hardening.md` for the documented privacy trade-off.
