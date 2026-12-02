import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

setup('Authenticate user', async ({ page }) => {

    const loginPage = new LoginPage(page);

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