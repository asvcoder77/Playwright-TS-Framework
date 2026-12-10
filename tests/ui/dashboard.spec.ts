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
});

test('Verify product search', async ({ pageObjects }) => {
    const { dashboardPage } = pageObjects;

    await dashboardPage.searchProduct(productName);
    await expect(dashboardPage.productNames)
        .toHaveText([productName]);
});

test('Verify viewing product details', async ({ page, pageObjects }) => {
    const { dashboardPage } = pageObjects;

    await dashboardPage.viewProduct(productName);

    await expect(page).toHaveURL(/\/dashboard\/product-details\//);

    await expect(page.locator('h2')).toHaveText(productName);
});

test('Verify adding a product to the cart', async ({ page, pageObjects }) => {
    const { dashboardPage } = pageObjects;

    await dashboardPage.addProductToCart(productName);

    await expect(page.getByText('Product Added To Cart', {
        exact: true
    })).toBeVisible();
});

test('Verify navigation to cart and validate product', async ({ page, pageObjects }) => {
    const { dashboardPage } = pageObjects;

    await dashboardPage.addProductToCart(productName);

    await dashboardPage.navigateToCart();

    await expect(page).toHaveURL(/\/dashboard\/cart$/);

    await expect(page.locator('.cartSection h3').filter({
        hasText: productName
    })).toHaveText(productName);
});
