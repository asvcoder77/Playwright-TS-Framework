import { test, expect } from '../fixtures/test-fixtures';

const productName = 'ZARA COAT 3';

test.beforeEach(async ({ page, pageObjects }) => {
    const { dashboardPage, cartPage } = pageObjects;

    await page.goto(
        'https://rahulshettyacademy.com/client/#/dashboard/dash'
    );

    await dashboardPage.navigateToCart();
    await cartPage.clearCart();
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
