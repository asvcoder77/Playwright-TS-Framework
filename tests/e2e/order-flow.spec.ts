import { test, expect } from '../fixtures/test-fixtures';

test.use({
    storageState: undefined,
});

const productName = 'ZARA COAT 3';
const country = 'India';

test('Complete a purchase and verify the order ID', async ({ page, pageObjects }) => {
    const {
        loginPage,
        dashboardPage,
        cartPage,
        checkoutPage,
        orderConfirmationPage,
        ordersPage
    } = pageObjects;
    const email = process.env.APP_EMAIL;
    const password = process.env.APP_PASSWORD;

    if (!email || !password) {
        throw new Error(
            'APP_EMAIL and APP_PASSWORD must be configured before running the E2E order flow'
        );
    }

    await loginPage.goTo();
    await loginPage.login(email, password);
    await expect(page).toHaveURL(/\/dashboard\/dash$/);

    await dashboardPage.addProductToCart(productName);
    await dashboardPage.navigateToCart();
    await expect(page).toHaveURL(/\/dashboard\/cart$/);
    await expect(cartPage.getProduct(productName)).toBeVisible();

    await cartPage.proceedToCheckout();
    await expect(page).toHaveURL(/\/dashboard\/order\?/);
    await checkoutPage.selectCountry(country);
    await checkoutPage.placeOrder();
    await expect(orderConfirmationPage.successMessage).toBeVisible();

    const orderId = await orderConfirmationPage.getOrderId();
    expect(orderId).toBeTruthy();

    await orderConfirmationPage.navigateToOrders();
    await expect(page).toHaveURL(/\/dashboard\/myorders$/);
    await expect(ordersPage.getOrder(orderId)).toBeVisible();
    await expect(ordersPage.getOrder(orderId)).toContainText(productName);
});
