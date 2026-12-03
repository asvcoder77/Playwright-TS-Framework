import { test as setup, expect } from '@playwright/test';
import { PageObjectManager } from '../../pages/PageObjectManager';

setup('Authenticate user', async ({ page }) => {

    const { loginPage } = new PageObjectManager(page);

    await loginPage.goTo();

    await loginPage.login(
        process.env.EMAIL!,
        process.env.PASSWORD!
    );

    await expect(page).toHaveURL(/dashboard/);

    await page.context().storageState({
        path: 'playwright/.auth/user.json'
    });

});
