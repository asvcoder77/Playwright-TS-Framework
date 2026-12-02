import { Page, Locator } from '@playwright/test';

export class OrderConfirmationPage {

    readonly page: Page;
    readonly successMessage: Locator;
    readonly orderId: Locator;
    readonly ordersHistoryLink: Locator;

    constructor(page: Page) {
        this.page = page;
        this.successMessage = page.getByText(
            'Thankyou for the order.', { exact: true }
        );
        this.orderId = page.locator('.em-spacer-1 .ng-star-inserted');
        this.ordersHistoryLink = page.getByText(
            'Orders History Page', { exact: true }
        );
    }

    async getOrderId(): Promise<string> {

        const orderId = await this.orderId.innerText();

        return orderId.replace(/\|/g, '').trim();
    }

    async navigateToOrders() {

        await this.ordersHistoryLink.click();
    }
}