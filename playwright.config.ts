import fs from 'fs';
import path from 'path';
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

const envLocalPath = path.join(__dirname, 'apps/pre-login/.env.local');
if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
}

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'pnpm --filter pre-login dev',
      url: 'http://localhost:3000',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: {
        ...process.env,
        SITE_URL: process.env.SITE_URL ?? 'http://localhost:3000',
        POST_LOGIN_URL: process.env.POST_LOGIN_URL ?? 'http://localhost:5173',
        NEXT_PUBLIC_POST_LOGIN_URL:
          process.env.NEXT_PUBLIC_POST_LOGIN_URL ?? 'http://localhost:5173',
      },
    },
    {
      command: 'pnpm --filter post-login dev',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
