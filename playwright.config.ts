import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

export default defineConfig({
  testDir: './tests',
  timeout: 20000,
  expect: {
    timeout: 5000,
  },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 2,
  reporter: 'html',
  use: {
    browserName: 'chromium',
    baseURL: 'https://rahulshettyacademy.com/client/',
    trace: 'on-first-retry',
    headless: false,
  },

  projects: [
    {
      name: 'setup',
      testMatch: '**/setup/auth.setup.spec.ts',
    },
    {
      name: 'login-data',
      testMatch: '**/ui/login.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'chromium',
      dependencies: ['setup'],
      testIgnore: ['**/setup/auth.setup.spec.ts', '**/ui/login.spec.ts'],
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});