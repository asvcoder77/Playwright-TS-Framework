import { env } from '../../config/environment.config';

export type TestAccount = {
    accountNumber: number;
    email: string;
    password: string;
    storageState: string;
};

export function getTestAccount(accountNumber: number): TestAccount {
    if (accountNumber === 1) {
        return {
            accountNumber,
            email: env.accounts.account1.email,
            password: env.accounts.account1.password,
            storageState: 'playwright/.auth/user-1.json',
        };
    }

    if (accountNumber === 2) {
        return {
            accountNumber,
            email: env.accounts.account2.email,
            password: env.accounts.account2.password,
            storageState: 'playwright/.auth/user-2.json',
        };
    }

    throw new Error(`Unsupported test account number: ${accountNumber}. Use account 1 or 2.`);
}
