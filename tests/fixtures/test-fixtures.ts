import { test as base, expect } from '@playwright/test';
import { PageObjectManager } from '../../pages/PageObjectManager';

type FrameworkFixtures = {
    pageObjects: PageObjectManager;
};

export const test = base.extend<FrameworkFixtures>({
    pageObjects: async ({ page }, use) => {
        const pageObjects = new PageObjectManager(page);

        await use(pageObjects);
    }
});

export { expect };
