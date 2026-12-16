import { Page } from '@playwright/test';

import { LoginPage } from './auth/login.page';
import { DashboardPage } from './dashboard/dashboard.page';
import { CartPage } from './cart/cart.page';
import { CheckoutPage } from './checkout/checkout.page';
import { OrderConfirmationPage } from './orders/order-confirmation.page';
import { OrdersPage } from './orders/orders.page';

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
