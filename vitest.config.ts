import { defineConfig } from 'vitest/config'

// Unit tests for the rules behind the app's own fixes. The Worker has its own
// suite (workers/ai-proxy/test) that runs under node --test against a tsc build,
// so vitest stays inside src and never picks it up.
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
})
