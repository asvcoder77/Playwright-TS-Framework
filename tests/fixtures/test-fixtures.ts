import { test as base, expect } from '@playwright/test';
import { PageObjectManager } from '../../pages/PageObjectManager';
import { getTestAccount, type TestAccount } from '../helpers/accounts';

type FrameworkFixtures = {
    pageObjects: PageObjectManager;
};

type FrameworkWorkerFixtures = {
    testAccount: TestAccount;
};

export const test = base.extend<FrameworkFixtures, FrameworkWorkerFixtures>({
    testAccount: [async ({}, use, workerInfo) => {
        await use(getTestAccount(workerInfo.parallelIndex + 1));
    }, { scope: 'worker' }],

    storageState: async ({ testAccount }, use) => {
        await use(testAccount.storageState);
    },

    pageObjects: async ({ page }, use) => {
        const pageObjects = new PageObjectManager(page);

        await use(pageObjects);
    }
});

export { expect };
