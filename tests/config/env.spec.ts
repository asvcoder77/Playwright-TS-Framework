import { expect, test } from '@playwright/test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { loadEnvironmentConfig } from '../../config/environment.config';

const requiredValues = [
    'BASE_URL=https://example.com',
    'APP_EMAIL_1=qa1@example.com',
    'APP_PASSWORD_1=qa-password-1',
    'APP_EMAIL_2=qa2@example.com',
    'APP_PASSWORD_2=qa-password-2',
];

function createEnvironmentDirectory(files: Record<string, string>): string {
    const directory = mkdtempSync(path.join(tmpdir(), 'playwright-env-'));
    for (const [fileName, contents] of Object.entries(files)) {
        writeFileSync(path.join(directory, fileName), contents, 'utf8');
    }
    return directory;
}

test.afterEach(() => {
    const configuredDirectory = process.env.PLAYWRIGHT_TEST_TEMP_DIRECTORY;
    if (configuredDirectory) {
        rmSync(configuredDirectory, { recursive: true, force: true });
        delete process.env.PLAYWRIGHT_TEST_TEMP_DIRECTORY;
    }
});

test('defaults to QA and loads .env', () => {
    const directory = createEnvironmentDirectory({
        '.env': requiredValues.join('\n'),
    });
    process.env.PLAYWRIGHT_TEST_TEMP_DIRECTORY = directory;

    const config = loadEnvironmentConfig(directory, {});

    expect(config.environment).toBe('qa');
    expect(config.baseURL).toBe('https://example.com');
    expect(config.apiBaseURL).toBe('https://example.com');
});

test('loads QA, staging, and production environment files', () => {
    for (const environment of ['qa', 'staging', 'production'] as const) {
        const directory = createEnvironmentDirectory({
            '.env': requiredValues.join('\n'),
            [`.env.${environment}`]: [
                `TEST_ENV=${environment}`,
                `BASE_URL=https://${environment}.example.com`,
            ].join('\n'),
        });

        const config = loadEnvironmentConfig(directory, { TEST_ENV: environment });
        expect(config.environment).toBe(environment);
        expect(config.baseURL).toBe(`https://${environment}.example.com`);
        rmSync(directory, { recursive: true, force: true });
    }
});

test('process environment overrides environment files', () => {
    const directory = createEnvironmentDirectory({
        '.env': [...requiredValues, 'TEST_ENV=qa'].join('\n'),
        '.env.qa': 'BASE_URL=https://qa.example.com',
    });

    const config = loadEnvironmentConfig(directory, {
        TEST_ENV: 'qa',
        BASE_URL: 'https://process.example.com',
        APP_EMAIL_1: 'process@example.com',
    });

    expect(config.baseURL).toBe('https://process.example.com');
    expect(config.accounts.account1.email).toBe('process@example.com');
    rmSync(directory, { recursive: true, force: true });
});

test('rejects an invalid TEST_ENV', () => {
    const directory = createEnvironmentDirectory({
        '.env': requiredValues.join('\n'),
    });

    expect(() => loadEnvironmentConfig(directory, { TEST_ENV: 'invalid' }))
        .toThrow('TEST_ENV must be one of');
    rmSync(directory, { recursive: true, force: true });
});

test('rejects missing required values and invalid URLs', () => {
    const directory = createEnvironmentDirectory({
        '.env': 'BASE_URL=https://example.com',
    });

    expect(() => loadEnvironmentConfig(directory, {}))
        .toThrow('APP_EMAIL_1');

    const invalidUrlDirectory = createEnvironmentDirectory({
        '.env': [...requiredValues, 'BASE_URL=not-a-url'].join('\n'),
    });

    expect(() => loadEnvironmentConfig(invalidUrlDirectory, {}))
        .toThrow('valid HTTP or HTTPS URL');

    rmSync(directory, { recursive: true, force: true });
    rmSync(invalidUrlDirectory, { recursive: true, force: true });
});
