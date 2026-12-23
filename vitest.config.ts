import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: [
        'src/lib/appStorage.ts',
        'src/lib/profile-store.ts',
        'src/lib/spaced-repetition.ts',
        'src/lib/exam-progress.ts',
        'src/lib/exam-selection.ts',
        'src/lib/examRecords.ts',
        'src/data/completion-store.ts',
        'src/data/exam-session.ts',
        'src/data/mistakes-store.ts',
        'src/data/resume-state.ts',
      ],
      reporter: ['text', 'json-summary'],
      reportsDirectory: 'coverage',
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
    },
  },
})
