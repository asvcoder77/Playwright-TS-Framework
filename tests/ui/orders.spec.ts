import { test, expect } from '@playwright/test';
import { PageObjectManager } from '../../pages/PageObjectManager';

let pageObjectManager: PageObjectManager;
let dashboardPage: PageObjectManager['dashboardPage'];
let cartPage: PageObjectManager['cartPage'];
let checkoutPage: PageObjectManager['checkoutPage'];
let orderConfirmationPage: PageObjectManager['orderConfirmationPage'];
let ordersPage: PageObjectManager['ordersPage'];

let orderId: string;

const productName = 'ZARA COAT 3';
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
    ({
        dashboardPage,
        cartPage,
        checkoutPage,
        orderConfirmationPage,
        ordersPage
    } = pageObjectManager);

    await page.goto(
        'https://rahulshettyacademy.com/client/#/dashboard/dash'
    );

    await dashboardPage.addProductToCart(productName);

    await dashboardPage.navigateToCart();

    await cartPage.proceedToCheckout();

    await checkoutPage.selectCountry(country);

    await checkoutPage.placeOrder();

    await expect(
        orderConfirmationPage.successMessage
    ).toBeVisible();

    orderId = await orderConfirmationPage.getOrderId();

    await orderConfirmationPage.navigateToOrders();

    await expect(page).toHaveURL(/\/dashboard\/myorders$/);
});

test('Verify placed order is displayed in the orders page', async ({ page }) => {

    await expect(ordersPage.getOrder(orderId)).toBeVisible();

    await expect(ordersPage.getOrder(orderId))
        .toContainText(productName);
});

test('Verify viewing order details', async ({ page }) => {

    await ordersPage.viewOrder(orderId);

    await expect(page).toHaveURL(/\/dashboard\/order-details\//);

    await expect(page.getByText(orderId, {
        exact: true
    })).toBeVisible();
});

test('Verify deleting an order', async ({ page }) => {

    await ordersPage.deleteOrder(orderId);

    await expect(ordersPage.getOrder(orderId)).toHaveCount(0);
});
