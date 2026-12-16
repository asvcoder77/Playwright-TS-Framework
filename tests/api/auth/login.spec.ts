import { expect, test } from '@playwright/test';
import { env } from '../../../config/environment.config';

test('login returns an authentication token', async ({ request }) => {
    const response = await request.post('/api/ecom/auth/login', {
        data: {
            userEmail: env.accounts.account1.email,
            userPassword: env.accounts.account1.password,
        },
    });

    expect(response.ok()).toBeTruthy();

    const body: { token?: string } = await response.json();
    expect(body.token).toBeTruthy();
});

test('login rejects invalid credentials', async ({ request }) => {
    const response = await request.post('/api/ecom/auth/login', {
        data: {
            userEmail: 'invalid-api-user@example.com',
            userPassword: 'invalid-password',
        },
    });

    expect(response.ok()).toBeFalsy();

    const body: { token?: string } = await response.json();
    expect(body.token).toBeUndefined();
});
