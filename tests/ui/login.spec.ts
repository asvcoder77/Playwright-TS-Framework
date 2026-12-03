import { test, expect } from '@playwright/test';
import { PageObjectManager } from '../../pages/PageObjectManager';

test('Verify successful login with valid credentials', async ({ page }) => {

    const { loginPage } = new PageObjectManager(page);

    await loginPage.goTo();
    // await page.pause();
    await loginPage.login(
        process.env.APP_EMAIL!,
        process.env.APP_PASSWORD!
    );

    await expect(page).toHaveURL('https://rahulshettyacademy.com/client/#/dashboard/dash');
});

test('Verify invalid login with incorrect password', async ({ page }) => {

    const { loginPage } = new PageObjectManager(page);

    await loginPage.goTo();

    await loginPage.login(
        process.env.APP_EMAIL!,
        'WrongPassword123'
    );

    await expect(page.getByText('Incorrect email or password.')).toBeVisible();

    await expect(page).toHaveURL('https://rahulshettyacademy.com/client/#/auth/login');
});
