import { test, expect } from '@playwright/test';
import { PageObjectManager } from '../../pages/PageObjectManager';

let pageObjectManager: PageObjectManager;
let dashboardPage: PageObjectManager['dashboardPage'];
let cartPage: PageObjectManager['cartPage'];
let checkoutPage: PageObjectManager['checkoutPage'];

const productName = 'ZARA COAT 3';
const productPrice = '$ 11500';
const country = 'India';
const authFile = 'playwright/.auth/user.json';

test.use({
    storageState: authFile
});

test.beforeAll(async ({ browser }) => {

    const context = await browser.newContext({
        storageState: undefined
    });

    const page = await context.newPage();

    const { loginPage } = new PageObjectManager(page);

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

    pageObjectManager = new PageObjectManager(page);
    ({ dashboardPage, cartPage, checkoutPage } = pageObjectManager);

    await page.goto(
        'https://rahulshettyacademy.com/client/#/dashboard/dash'
    );

    await dashboardPage.addProductToCart(productName);

    await dashboardPage.navigateToCart();

    await cartPage.proceedToCheckout();

    await expect(page).toHaveURL(/\/dashboard\/order\?/);
});

test('Verify product details on the checkout page', async ({ page }) => {

    await expect(checkoutPage.productName).toHaveText(productName);

    await expect(checkoutPage.productPrice).toHaveText(productPrice);
});

test('Verify successful order placement', async ({ page }) => {

    await checkoutPage.selectCountry(country);

    await checkoutPage.placeOrder();

    await expect(page.getByText('Thankyou for the order.', {
        exact: true
    })).toBeVisible();
});
