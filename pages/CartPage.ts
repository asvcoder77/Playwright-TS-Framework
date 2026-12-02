import { Page, Locator } from '@playwright/test';

export class CartPage {

    readonly page: Page;
    readonly cartProducts: Locator;
    readonly continueShoppingButton: Locator;
    readonly checkoutButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.cartProducts = page.locator('.items');
        this.continueShoppingButton = page.getByRole('button', {
            name: 'Continue Shopping'
        });
        this.checkoutButton = page.getByRole('button', {
            name: 'Checkout'
        });
    }

    async removeProduct(productName: string) {
        await this.cartProducts
            .filter({ hasText: productName })
            .locator('button.btn-danger')
            .click();
    }

    getProduct(productName: string): Locator {
        return this.cartProducts.filter({ hasText: productName });
    }

    async continueShopping() {
        await this.continueShoppingButton.click();
    }

    async proceedToCheckout() {
        await this.checkoutButton.click();
    }
}