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

Run only the Excel-driven login test with:

```powershell
npm run test:login
```

Each workbook row runs in its own browser context and appears as a named step in the HTML report. Add rows to extend coverage; preserve at least one success and one failure case.
