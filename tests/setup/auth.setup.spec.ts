import { test as setup, expect } from '@playwright/test';
import { PageObjectManager } from '../../src/pages/page-object-manager';
import { getTestAccount } from '../../src/data/accounts';

for (const accountNumber of [1, 2]) {
    setup(`Authenticate account ${accountNumber}`, async ({ page }) => {
        const account = getTestAccount(accountNumber);
        const { loginPage } = new PageObjectManager(page);

        await loginPage.goTo();
        await loginPage.login(account.email, account.password);

        await expect(page).toHaveURL(/dashboard/);
        await page.context().storageState({
            path: account.storageState,
        });
    });
}
