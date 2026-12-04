import { test, expect } from '../fixtures/test-fixtures';
import { PageObjectManager } from '../../pages/PageObjectManager';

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
    const { dashboardPage, cartPage } = pageObjects;

    await page.goto(
        'https://rahulshettyacademy.com/client/#/dashboard/dash'
    );

    await dashboardPage.addProductToCart(productName);

    await dashboardPage.navigateToCart();

    await expect(page).toHaveURL(/\/dashboard\/cart$/);

    await expect(cartPage.getProduct(productName).first()).toBeVisible();
});

test('Verify removing a product from the cart', async ({ pageObjects }) => {
    const { cartPage } = pageObjects;
   
    await cartPage.removeProduct(productName);

    await expect(cartPage.getProduct(productName)).toHaveCount(0);
});

test('Verify Continue Shopping functionality', async ({ page, pageObjects }) => {
    const { cartPage } = pageObjects;

    await cartPage.continueShopping();

    await expect(page).toHaveURL(/\/dashboard\/dash$/);
});

test('Verify navigation from cart to checkout', async ({ page, pageObjects }) => {
    const { cartPage } = pageObjects;

    await cartPage.proceedToCheckout();

    await expect(page).toHaveURL(/\/dashboard\/order\?/);
});
