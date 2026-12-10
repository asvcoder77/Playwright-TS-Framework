import { test, expect } from '../fixtures/test-fixtures';

test.use({
    storageState: undefined,
});

let orderId = '';

const productName = 'ZARA COAT 3';
const country = 'India';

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

test('Complete a purchase and verify the order ID', async ({ page, pageObjects, testAccount }) => {
    const {
        loginPage,
        dashboardPage,
        cartPage,
        checkoutPage,
        orderConfirmationPage,
        ordersPage
    } = pageObjects;
    await loginPage.goTo();
    await loginPage.login(testAccount.email, testAccount.password);
    await expect(page).toHaveURL(/\/dashboard\/dash$/);

    await dashboardPage.navigateToCart();
    await cartPage.clearCart();
    await page.goto(
        'https://rahulshettyacademy.com/client/#/dashboard/dash'
    );

    await dashboardPage.addProductToCart(productName);
    await dashboardPage.navigateToCart();
    await expect(page).toHaveURL(/\/dashboard\/cart$/);
    await expect(cartPage.getProduct(productName)).toBeVisible();

    await cartPage.proceedToCheckout();
    await expect(page).toHaveURL(/\/dashboard\/order\?/);
    await checkoutPage.selectCountry(country);
    await checkoutPage.placeOrder();
    await expect(orderConfirmationPage.successMessage).toBeVisible();

    orderId = await orderConfirmationPage.getOrderId();
    expect(orderId).toBeTruthy();

    await orderConfirmationPage.navigateToOrders();
    await expect(page).toHaveURL(/\/dashboard\/myorders$/);
    await expect(ordersPage.getOrder(orderId)).toBeVisible();
    await expect(ordersPage.getOrder(orderId)).toContainText(productName);
});
