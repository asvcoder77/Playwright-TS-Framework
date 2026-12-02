import { Page, Locator } from '@playwright/test';

export class OrdersPage {

    readonly page: Page;
    readonly orderRows: Locator;

    constructor(page: Page) {
        this.page = page;
        this.orderRows = page.locator('tbody tr');
    }

    getOrder(orderId: string): Locator {

        return this.orderRows.filter({
            hasText: orderId
        });
    }

    async viewOrder(orderId: string) {

        await this.getOrder(orderId)
            .getByRole('button', {
                name: 'View',
                exact: true
            })
            .click();
    }

    async deleteOrder(orderId: string) {

        await this.getOrder(orderId)
            .getByRole('button', {
                name: 'Delete',
                exact: true
            })
            .click();
    }
}