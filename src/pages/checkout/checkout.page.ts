import { Page, Locator } from '@playwright/test';

export class CheckoutPage {

    readonly page: Page;
    readonly productName: Locator;
    readonly productPrice: Locator;
    readonly countryInput: Locator;
    readonly countryOptions: Locator;
    readonly placeOrderButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.productName = page.locator('.item__title');
        this.productPrice = page.locator('.item__price');
        this.countryInput = page.getByPlaceholder('Select Country');
        this.countryOptions = page.locator('.ta-results button');
        this.placeOrderButton = page.getByText('PLACE ORDER');
    }

    async selectCountry(country: string) {

    await this.countryInput.pressSequentially(country, {
        delay: 150
    });

    await this.countryOptions
        .getByText(country, { exact: true })
        .click();
}

    async placeOrder() {

        await this.placeOrderButton.click();
    }
}