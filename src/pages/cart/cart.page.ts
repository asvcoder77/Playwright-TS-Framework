import { Page, Locator, expect } from '@playwright/test';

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

    async clearCart() {
        await this.page.waitForLoadState('networkidle');
        let productCount = await this.cartProducts.count();

        while (productCount > 0) {
            await this.cartProducts
                .nth(productCount - 1)
                .locator('button.btn-danger')
                .click();
            productCount -= 1;
            await expect(this.cartProducts).toHaveCount(productCount);
        }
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