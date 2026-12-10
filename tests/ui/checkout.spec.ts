import { test, expect } from '../fixtures/test-fixtures';

let orderId = '';

const productName = 'ZARA COAT 3';
const productPrice = '$ 11500';
const country = 'India';

test.beforeEach(async ({ page, pageObjects }) => {
    const { dashboardPage, cartPage, checkoutPage } = pageObjects;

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

    await cartPage.proceedToCheckout();

    await expect(page).toHaveURL(/\/dashboard\/order\?/);
});

test.afterEach(async ({ page, pageObjects }) => {
    if (!orderId) {
        return;
    }

    const { ordersPage } = pageObjects;
    const createdOrder = ordersPage.getOrder(orderId);

    await page.goto(
        'https://rahulshettyacademy.com/client/#/dashboard/myorders'
    );
    await page.waitForLoadState('networkidle');

    if (await createdOrder.count()) {
        await ordersPage.deleteOrder(orderId);
        await expect(createdOrder).toHaveCount(0);
    }

    orderId = '';
});

test('Verify product details on the checkout page', async ({ pageObjects }) => {
    const { checkoutPage } = pageObjects;

    await expect(checkoutPage.productName).toHaveText(productName);

    await expect(checkoutPage.productPrice).toHaveText(productPrice);
});

test('Verify successful order placement', async ({ page, pageObjects }) => {
    orderId = '';
    const { checkoutPage, orderConfirmationPage } = pageObjects;

    await checkoutPage.selectCountry(country);

    await checkoutPage.placeOrder();

    await expect(orderConfirmationPage.successMessage).toBeVisible();
    orderId = await orderConfirmationPage.getOrderId();
});
