import { test as setup, expect } from '@playwright/test';
import { PageObjectManager } from '../../pages/PageObjectManager';

setup('Authenticate user', async ({ page }) => {

    const { loginPage } = new PageObjectManager(page);
    const email = process.env.APP_EMAIL;
    const password = process.env.APP_PASSWORD;

    if (!email || !password) {
        throw new Error(
            'APP_EMAIL and APP_PASSWORD must be configured before running authentication setup'
        );
    }

    await loginPage.goTo();

    await loginPage.login(email, password);

    await expect(page).toHaveURL(/dashboard/);

    await page.context().storageState({
        path: 'playwright/.auth/user.json'
    });

});
