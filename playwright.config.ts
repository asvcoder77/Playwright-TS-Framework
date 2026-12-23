import { defineConfig, devices } from '@playwright/test';
import { env } from './config/environment.config';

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
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['allure-playwright', { resultsDir: 'allure-results' }],
  ],
  use: {
    browserName: 'chromium',
    baseURL: env.baseURL,
    trace: 'on-first-retry',
    headless: false,
  },

  projects: [
    {
      name: 'setup',
      testMatch: '**/setup/auth.setup.spec.ts',
    },
    {
      name: 'api',
      testMatch: '**/api/**/*.spec.ts',
      use: {
        baseURL: env.apiBaseURL,
      },
    },
    {
      name: 'login-data',
      testMatch: '**/ui/auth/login-data.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'chromium',
      dependencies: ['setup'],
      testIgnore: [
        '**/setup/auth.setup.spec.ts',
        '**/ui/auth/login-data.spec.ts',
        '**/api/**/*.spec.ts',
      ],
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});