import { Page, Locator, expect } from '@playwright/test';

export class DashboardPage {

    readonly page: Page;
    readonly searchBox: Locator;
    readonly productCards: Locator;
    readonly productNames: Locator;
    readonly addToCartButton: Locator;
    readonly viewButton: Locator;
    readonly cartButton: Locator;
    readonly ordersButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.searchBox = page.getByRole('textbox', {
            name: 'search',
            exact: true
        });
        this.productCards = page.locator('.card-body');
        this.productNames = page.locator('.card-body b');
        this.addToCartButton = page.getByRole('button', { name: 'Add To Cart'});
        this.viewButton = page.getByRole('button', { name: 'View', exact: true });
        this.cartButton = page.locator('button[routerlink="/dashboard/cart"]');
        this.ordersButton = page.locator('button[routerlink="/dashboard/myorders"]');
    }

    async searchProduct(productName: string) {
        await this.searchBox.fill(productName);
        await this.searchBox.press('Enter');
    }

    async addProductToCart(productName: string) {
        const product = this.productCards.filter({
            hasText: productName
        });

        await expect(product.locator('b')).toHaveText(productName);
        await product.locator(this.addToCartButton).click();
    }

    async viewProduct(productName: string) {
        const product = this.productCards.filter({
            hasText: productName
        });

        await expect(product.locator('b')).toHaveText(productName);
        await product.locator(this.viewButton).click();
    }

    async navigateToCart() {
        await this.cartButton.click();
    }
    async navigateToOrders() {
        await this.ordersButton.click();
    }
}