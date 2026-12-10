import { test, expect } from '../fixtures/test-fixtures';

test.use({
    storageState: undefined,
});

test('Verify successful login with valid credentials', async ({ page, pageObjects, testAccount }) => {
    const { loginPage } = pageObjects;

    await loginPage.goTo();
    await loginPage.login(
        testAccount.email,
        testAccount.password
    );

    await expect(page).toHaveURL('https://rahulshettyacademy.com/client/#/dashboard/dash');
});

test('Verify invalid login with incorrect password', async ({ page, pageObjects, testAccount }) => {
    const { loginPage } = pageObjects;

    await loginPage.goTo();

    await loginPage.login(
        testAccount.email,
        'WrongPassword123'
    );

    await expect(page.getByText('Incorrect email or password.')).toBeVisible();

    await expect(page).toHaveURL('https://rahulshettyacademy.com/client/#/auth/login');
});
