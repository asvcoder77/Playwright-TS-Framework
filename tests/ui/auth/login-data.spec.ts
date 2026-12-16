import { test, expect } from '../../../src/fixtures/test.fixture';
import { PageObjectManager } from '../../../src/pages/page-object-manager';
import { readLoginTestCases } from '../../../src/data/login-test-data';

test.use({
    storageState: undefined,
});

test('Verify login outcomes from Excel test data', async ({ browser }, testInfo) => {
    const baseURL = testInfo.project.use.baseURL;
    if (typeof baseURL !== 'string') {
        throw new Error('The login-data project must define a string baseURL.');
    }

    const loginCases = await readLoginTestCases();

    for (const loginCase of loginCases) {
        await test.step(`Login case: ${loginCase.caseId}`, async () => {
            const context = await browser.newContext({ baseURL });
            try {
                const page = await context.newPage();
                const { loginPage } = new PageObjectManager(page);

                await loginPage.goTo();
                await loginPage.login(loginCase.username, loginCase.password);

                if (loginCase.expectedOutcome === 'success') {
                    await expect.soft(page).toHaveURL(/dashboard\/dash$/);
                } else {
                    await expect.soft(
                        page.getByText(loginCase.expectedMessage, { exact: true })
                    ).toBeVisible();
                    await expect.soft(page).toHaveURL(/auth\/login$/);
                }
            } finally {
                await context.close();
            }
        });
    }
});
