import { Page } from '@playwright/test';

import { LoginPage } from './LoginPage';
import { DashboardPage } from './DashboardPage';
import { CartPage } from './CartPage';
import { CheckoutPage } from './CheckoutPage';
import { OrderConfirmationPage } from './OrderConfirmationPage';
import { OrdersPage } from './OrdersPage';

export class PageObjectManager {
    readonly loginPage: LoginPage;
    readonly dashboardPage: DashboardPage;
    readonly cartPage: CartPage;
    readonly checkoutPage: CheckoutPage;
    readonly orderConfirmationPage: OrderConfirmationPage;
    readonly ordersPage: OrdersPage;

    constructor(page: Page) {
        this.loginPage = new LoginPage(page);
        this.dashboardPage = new DashboardPage(page);
        this.cartPage = new CartPage(page);
        this.checkoutPage = new CheckoutPage(page);
        this.orderConfirmationPage = new OrderConfirmationPage(page);
        this.ordersPage = new OrdersPage(page);
    }
}
