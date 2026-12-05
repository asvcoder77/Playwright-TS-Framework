import { test as base, expect } from '@playwright/test';
import { PageObjectManager } from '../../pages/PageObjectManager';

type FrameworkFixtures = {
    pageObjects: PageObjectManager;
};

export const test = base.extend<FrameworkFixtures>({
    // Reuse the authenticated browser session for tests using this fixture.
    // The file must already exist before the test run starts.
    storageState: async ({}, use) => {
        await use('playwright/.auth/user.json');
    },

    pageObjects: async ({ page }, use) => {
        const pageObjects = new PageObjectManager(page);

        await use(pageObjects);
    }
});

export { expect };
