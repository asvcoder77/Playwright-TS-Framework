import dotenv from 'dotenv';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

export type TestEnvironment = 'qa' | 'staging' | 'production';

export interface EnvironmentConfig {
    environment: TestEnvironment;
    baseURL: string;
    apiBaseURL: string;
    accounts: {
        account1: {
            email: string;
            password: string;
        };
        account2: {
            email: string;
            password: string;
        };
    };
}

const supportedEnvironments: readonly TestEnvironment[] = ['qa', 'staging', 'production'];

export function loadEnvironmentConfig(
    cwd: string = process.cwd(),
    processEnvironment: NodeJS.ProcessEnv = process.env
): EnvironmentConfig {
    const baseEnvPath = path.resolve(cwd, '.env');
    const baseEnv = existsSync(baseEnvPath)
        ? dotenv.parse(readFileSync(baseEnvPath))
        : {};
    const selectedEnvironmentValue =
        processEnvironment.TEST_ENV?.trim()
        || baseEnv.TEST_ENV?.trim()
        || 'qa';

    if (!supportedEnvironments.includes(selectedEnvironmentValue as TestEnvironment)) {
        throw new Error(
            `TEST_ENV must be one of: ${supportedEnvironments.join(', ')}. Received: "${selectedEnvironmentValue}".`
        );
    }

    const environment = selectedEnvironmentValue as TestEnvironment;
    const environmentEnvPath = path.resolve(cwd, `.env.${environment}`);
    const environmentEnv = existsSync(environmentEnvPath)
        ? dotenv.parse(readFileSync(environmentEnvPath))
        : {};

    const mergedEnvironment: Record<string, string | undefined> = {
        ...baseEnv,
        ...environmentEnv,
        ...processEnvironment,
    };

    function readRequired(name: string): string {
        const value = mergedEnvironment[name]?.trim();
        if (!value) {
            throw new Error(`Required environment variable "${name}" is not configured.`);
        }
        return value;
    }

    const baseURL = readRequired('BASE_URL');
    const configuredApiBaseURL = mergedEnvironment.API_BASE_URL?.trim();
    let apiBaseURL: string;

    try {
        const url = new URL(baseURL);
        if (url.protocol !== 'http:' && url.protocol !== 'https:') {
            throw new Error();
        }
        apiBaseURL = configuredApiBaseURL || url.origin;
        const apiUrl = new URL(apiBaseURL);
        if (apiUrl.protocol !== 'http:' && apiUrl.protocol !== 'https:') {
            throw new Error();
        }
    } catch {
        throw new Error('BASE_URL and API_BASE_URL must be valid HTTP or HTTPS URLs.');
    }

    return {
        environment,
        baseURL,
        apiBaseURL,
        accounts: {
            account1: {
                email: readRequired('APP_EMAIL_1'),
                password: readRequired('APP_PASSWORD_1'),
            },
            account2: {
                email: readRequired('APP_EMAIL_2'),
                password: readRequired('APP_PASSWORD_2'),
            },
        },
    };
}

let activeEnvironment: EnvironmentConfig;

export function getEnvironmentVariable(name: string): string | undefined {
    const environmentPath = path.resolve(process.cwd(), '.env');
    const baseEnv = existsSync(environmentPath)
        ? dotenv.parse(readFileSync(environmentPath))
        : {};
    const selectedEnvironment = (
        process.env.TEST_ENV?.trim()
        || baseEnv.TEST_ENV?.trim()
        || 'qa'
    ) as TestEnvironment;
    const environmentPathForSelection = path.resolve(
        process.cwd(),
        `.env.${selectedEnvironment}`
    );
    const environmentEnv = existsSync(environmentPathForSelection)
        ? dotenv.parse(readFileSync(environmentPathForSelection))
        : {};
    const value = ({
        ...baseEnv,
        ...environmentEnv,
        ...process.env,
    } as Record<string, string | undefined>)[name]?.trim();

    return value || undefined;
}

activeEnvironment = loadEnvironmentConfig();
export const env = activeEnvironment;
