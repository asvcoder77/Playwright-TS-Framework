export type TestAccount = {
    accountNumber: number;
    email: string;
    password: string;
    storageState: string;
};

export function getTestAccount(accountNumber: number): TestAccount {
    const emailVariable = `APP_EMAIL_${accountNumber}`;
    const passwordVariable = `APP_PASSWORD_${accountNumber}`;
    const email = process.env[emailVariable]
        ?? (accountNumber === 1 ? process.env.APP_EMAIL : undefined);
    const password = process.env[passwordVariable]
        ?? (accountNumber === 1 ? process.env.APP_PASSWORD : undefined);

    if (!email || !password) {
        throw new Error(
            `${emailVariable} and ${passwordVariable} must be configured before running the test suite`
        );
    }

    return {
        accountNumber,
        email,
        password,
        storageState: `playwright/.auth/user-${accountNumber}.json`,
    };
}
