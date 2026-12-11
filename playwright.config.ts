import { defineConfig } from '@playwright/test';

// Loads the e2e build of the extension (dist-e2e/, made by `npm run build:e2e`)
// into Chromium. That build talks to the stub website below, never the real one.
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  reporter: 'list',
  webServer: {
    command: 'node tests/e2e/support/stub-website.mjs',
    url: 'http://localhost:4020/health',
    reuseExistingServer: false,
  },
});
