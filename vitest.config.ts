import { defineConfig } from 'vitest/config'

// Unit tests for app-domain logic. The Worker owns a separate node:test suite.
export default defineConfig({
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/lib/**/*.ts', 'src/features/**/logic/**/*.ts'],
      exclude: ['src/**/*.test.ts', 'src/**/__tests__/**'],
      reporter: ['text-summary', 'lcov', 'json-summary'],
      thresholds: { lines: 80, statements: 80, functions: 80, branches: 80 },
      reportsDirectory: './coverage',
    },
  },
})
