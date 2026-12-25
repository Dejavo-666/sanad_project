import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  // Two files side by side; the tests inside one file stay in order. Each test
  // signs up its own people or starts its own server (tests/e2e/own-port.ts).
  workers: 2,
  use: {
    baseURL: 'http://localhost:3100',
    channel: 'msedge',
    locale: 'en-US',
  },
  projects: [
    {
      name: 'phone',
      use: {
        viewport: { width: 375, height: 812 },
      },
      grepInvert: /@workspace-desktop/,
    },
    {
      name: 'tablet',
      use: {
        viewport: { width: 768, height: 1024 },
      },
      grepInvert: /@workspace-desktop/,
    },
    {
      name: 'desktop',
      use: {
        viewport: { width: 1280, height: 800 },
      },
    },
  ],
  webServer: {
    command:
      'node tests/e2e/global-setup.ts && npm run build && npx next start -H 127.0.0.1 -p 3100',
    url: 'http://localhost:3100/api/health',
    timeout: 240_000,
    reuseExistingServer: false,
    env: {
      AI_PROVIDER: 'scripted',
      ALLOW_TEST_AI: '1',
      RELAX_AUTH_LIMITS: '1',
      DATA_DIR: '.data-e2e',
      EMAIL_PROVIDER: 'file',
      ACADEMY_PICTURES_DIR: '.e2e-pictures/',
      APP_URL: 'http://localhost:3100',
      BETTER_AUTH_SECRET: 'sanad-e2e-test-only-placeholder-00000000',
    },
  },
});
