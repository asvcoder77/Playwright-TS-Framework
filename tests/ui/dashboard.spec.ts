import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';

let dashboardPage: DashboardPage;

const productName = 'ZARA COAT 3';
const authFile = 'playwright/.auth/user.json';

test.use({
    storageState: authFile
});

test.beforeAll(async ({ browser }) => {

    const context = await browser.newContext({
        storageState: undefined
    });
    const page = await context.newPage();

    const loginPage = new LoginPage(page);

    await loginPage.goTo();

    await loginPage.login(
        process.env.APP_EMAIL!,
        process.env.APP_PASSWORD!
    );

    await expect(page).toHaveURL(
        'https://rahulshettyacademy.com/client/#/dashboard/dash'
    );

    await context.storageState({ path: authFile });

    await context.close();
});

test.beforeEach(async ({ page }) => {

    dashboardPage = new DashboardPage(page);

    await page.goto(
        'https://rahulshettyacademy.com/client/#/dashboard/dash'
    );
});

test('Verify product search', async ({ page }) => {

    await dashboardPage.searchProduct(productName);
    await expect(dashboardPage.productNames).toHaveText([productName]);
});

test('Verify viewing product details', async ({ page }) => {

    await dashboardPage.viewProduct(productName);

    await expect(page).toHaveURL(/\/dashboard\/product-details\//);

    await expect(page.locator('h2')).toHaveText(productName);
});

test('Verify adding a product to the cart', async ({ page }) => {

    await dashboardPage.addProductToCart(productName);

    await expect(page.getByText('Product Added To Cart', {
        exact: true
    })).toBeVisible();
});

test('Verify navigation to cart and validate product', async ({ page }) => {

    await dashboardPage.addProductToCart(productName);

    await dashboardPage.navigateToCart();

    await expect(page).toHaveURL(/\/dashboard\/cart$/);

    await expect(page.locator('.cartSection h3').filter({
        hasText: productName
    })).toHaveText(productName);
});