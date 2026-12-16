// Where the assistant Worker lives: a build variable, so a new build can point anywhere.
// There is deliberately no remote override. The app carries a student's exam answers, and the
// Worker's address has never been the thing that changed, so the network allowlist (CSP) names
// exactly one Worker host and nothing else.
const env = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env ?? {}

export const BUILD_PROXY_URL = (env.VITE_AI_PROXY_URL ?? 'https://codeverse-ai-proxy.mohameddrado3.workers.dev').trim().replace(/\/+$/, '')
export const proxyUrl = (): string => BUILD_PROXY_URL
