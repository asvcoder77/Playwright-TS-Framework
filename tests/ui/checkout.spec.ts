import { test, expect } from '../fixtures/test-fixtures';
import { PageObjectManager } from '../../pages/PageObjectManager';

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

test.beforeEach(async ({ page, pageObjects }) => {
    const { dashboardPage, cartPage, checkoutPage } = pageObjects;

    await page.goto(
        'https://rahulshettyacademy.com/client/#/dashboard/dash'
    );

    await dashboardPage.addProductToCart(productName);

    await dashboardPage.navigateToCart();

    await cartPage.proceedToCheckout();

    await expect(page).toHaveURL(/\/dashboard\/order\?/);
});

test('Verify product details on the checkout page', async ({ pageObjects }) => {
    const { checkoutPage } = pageObjects;

    await expect(checkoutPage.productName).toHaveText(productName);

    await expect(checkoutPage.productPrice).toHaveText(productPrice);
});

test('Verify successful order placement', async ({ page, pageObjects }) => {
    const { checkoutPage } = pageObjects;

    await checkoutPage.selectCountry(country);

    await checkoutPage.placeOrder();

    await expect(page.getByText('Thankyou for the order.', {
        exact: true
    })).toBeVisible();
});
