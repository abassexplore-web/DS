import { defineConfig } from 'vitest/config'
import { resolve } from 'path'

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['tests/unit/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['lib/**/*.ts'],
      exclude: ['lib/prisma.ts', 'lib/notifier.ts', 'lib/scraper.ts'],
    },
  },
  resolve: {
    alias: { '@': resolve(__dirname, '.') },
  },
})
