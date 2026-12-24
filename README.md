# Playwright TypeScript Framework

Playwright Test automation framework for UI, API, and end-to-end testing.

## Project layout

- `config/`: environment configuration
- `src/fixtures/`: shared Playwright test fixtures
- `src/pages/`: page objects grouped by application area
- `src/data/`: account and test-data loading helpers
- `src/utils/`: generic reusable helpers such as Excel workbook reading
- `tests/`: setup, configuration, API, UI, and end-to-end tests
- `test-data/`: external test data such as the login workbook
- `playwright/.auth/`, `playwright-report/`, `test-results/`, `allure-results/`, and
  `allure-report/`: generated files

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`.
3. Set `BASE_URL`, `API_BASE_URL`, and valid test-account credentials in `.env`.
4. Run tests with `npm test`.

Use the environment scripts to select a target:

```powershell
npm run test:qa
npm run test:staging
npm run test:production
```

Run specific test groups:

```powershell
npm run test:config
npm run test:api
npm run test:login
npx playwright test tests/e2e/orders/order-flow.spec.ts --project=chromium
```

## Allure reports

All test runs generate both the Playwright HTML report and Allure result files.
After running tests, generate and open the Allure report:

```powershell
npm run test:login
npm run allure:generate
npm run allure:open
```

Replace `test:login` with `npm test` or another test script to report on a
different test run. The Allure CLI requires Java to be installed and available
on `PATH`.

Do not commit real credentials or generated authentication state.
