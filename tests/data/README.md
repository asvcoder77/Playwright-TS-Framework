# Login test data

The login scenarios are stored in `login-test-data.xlsx` on the `LoginCases` worksheet. Keep the header row and use these columns:

| Column | Description |
| --- | --- |
| `caseId` | Unique name for the scenario, shown in the Playwright report |
| `username` | Login email; `{{APP_EMAIL_1}}` reads the value from the environment |
| `password` | Login password; `{{APP_PASSWORD_1}}` reads the value from the environment |
| `expectedOutcome` | `success` or `failure` |
| `expectedMessage` | Required for failure cases; the exact error text to assert |

The workbook contains a successful login case and an invalid-password case. Keep credentials out of the workbook and repository; configure `APP_EMAIL_1` and `APP_PASSWORD_1` in the ignored `.env` file. The Playwright config loads `.env` before the test runs.

Environment configuration supports QA, staging, and production:

- `.env` contains shared local configuration.
- `.env.qa`, `.env.staging`, and `.env.production` contain environment-specific configuration.
- `TEST_ENV` selects the environment and defaults to `qa`.
- Environment-specific values override `.env`; operating-system environment variables have the highest precedence.
- Copy `.env.example` to `.env` or create environment-specific files locally. Never commit real credentials.

Run tests for a specific environment:

```powershell
npm run test:qa
npm run test:staging
npm run test:production
```

Run only the Excel-driven login test with:

```powershell
npm run test:login
```

Each workbook row runs in its own browser context and appears as a named step in the HTML report. Add rows to extend coverage; preserve at least one success and one failure case.
