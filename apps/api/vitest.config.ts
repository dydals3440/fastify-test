import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',

    clearMocks: true,
    mockReset: true,
    restoreMocks: true,

    testTimeout: 5_000,
    hookTimeout: 5_000,

    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['test/unit/**/*.unit.test.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'api',
          include: ['test/api/**/*.api.test.ts'],
        },
      },
    ],
  },
})
