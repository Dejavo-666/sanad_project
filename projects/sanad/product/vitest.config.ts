import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';

const testConfig = {
  environment: 'node',
  include: ['tests/unit/**/*.test.ts'],
  setupFiles: ['./tests/unit/stubs/next-intl-setup.ts'],
  server: {
    deps: {
      inline: ['next-intl'],
    },
  },
};

export default defineConfig({
  ssr: {
    noExternal: ['next-intl'],
  },
  resolve: {
    alias: [
      {
        find: '@',
        replacement: fileURLToPath(new URL('./src', import.meta.url)),
      },
      {
        find: 'server-only',
        replacement: fileURLToPath(
          new URL('./tests/unit/stubs/server-only.ts', import.meta.url),
        ),
      },
      {
        find: 'next/navigation',
        replacement: fileURLToPath(
          new URL('./node_modules/next/navigation.js', import.meta.url),
        ),
      },
      {
        find: 'next/link',
        replacement: fileURLToPath(
          new URL('./node_modules/next/link.js', import.meta.url),
        ),
      },
      {
        find: /^next-intl$/,
        replacement: fileURLToPath(
          new URL('./tests/unit/stubs/next-intl.tsx', import.meta.url),
        ),
      },
    ],
  },
  test: testConfig,
});
