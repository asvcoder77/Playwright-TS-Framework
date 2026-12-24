import path from 'node:path';
import { getEnvironmentVariable } from '../../config/environment.config';
import { readExcelRows } from '../utils/excel';

type LoginTestCase =
    | {
        caseId: string;
        username: string;
        password: string;
        expectedOutcome: 'success';
    }
    | {
        caseId: string;
        username: string;
        password: string;
        expectedOutcome: 'failure';
        expectedMessage: string;
    };

const workbookPath = path.resolve(__dirname, '../../test-data/login-test-data.xlsx');
const requiredHeaders = [
    'caseId',
    'username',
    'password',
    'expectedOutcome',
    'expectedMessage',
] as const;

function getTextCell(value: unknown, field: string, rowNumber: number): string {
    if (typeof value !== 'string' || value.length === 0) {
        throw new Error(
            `Login workbook row ${rowNumber}: "${field}" must contain a non-empty text value.`
        );
    }

    return value;
}

function getOptionalTextCell(value: unknown, field: string, rowNumber: number): string | undefined {
    if (value === null || value === undefined || value === '') {
        return undefined;
    }

    if (typeof value !== 'string') {
        throw new Error(
            `Login workbook row ${rowNumber}: "${field}" must contain text.`
        );
    }

    return value.trim() || undefined;
}

function resolveEnvironmentReference(value: string, rowNumber: number): string {
    const reference = /^\{\{([A-Z][A-Z0-9_]*)\}\}$/.exec(value.trim());
    if (!reference) {
        return value;
    }

    const environmentVariable = reference[1];
    const environmentValue = getEnvironmentVariable(environmentVariable);
    if (!environmentValue) {
        throw new Error(
            `Login workbook row ${rowNumber}: environment variable "${environmentVariable}" is required but not set.`
        );
    }

    return environmentValue;
}

export async function readLoginTestCases(): Promise<LoginTestCase[]> {
    const rows = await readExcelRows(workbookPath, 'LoginCases', requiredHeaders);
    const cases: LoginTestCase[] = [];
    const caseIds = new Set<string>();
    let hasSuccessCase = false;
    let hasFailureCase = false;

    for (const { rowNumber, values } of rows) {
        const caseId = getTextCell(values.caseId, 'caseId', rowNumber).trim();
        if (!caseId) {
            throw new Error(`Login workbook row ${rowNumber}: "caseId" cannot be blank.`);
        }
        if (caseIds.has(caseId)) {
            throw new Error(`Login workbook row ${rowNumber}: duplicate caseId "${caseId}".`);
        }
        caseIds.add(caseId);

        const username = resolveEnvironmentReference(
            getTextCell(values.username, 'username', rowNumber),
            rowNumber
        ).trim();
        const password = resolveEnvironmentReference(
            getTextCell(values.password, 'password', rowNumber),
            rowNumber
        );
        if (!username) {
            throw new Error(`Login workbook row ${rowNumber}: resolved username cannot be blank.`);
        }

        const outcome = getTextCell(
            values.expectedOutcome,
            'expectedOutcome',
            rowNumber
        ).trim().toLowerCase();

        if (outcome === 'success') {
            hasSuccessCase = true;
            cases.push({ caseId, username, password, expectedOutcome: 'success' });
        } else if (outcome === 'failure') {
            const expectedMessage = getOptionalTextCell(
                values.expectedMessage,
                'expectedMessage',
                rowNumber
            );
            if (!expectedMessage) {
                throw new Error(
                    `Login workbook row ${rowNumber}: failure cases require an "expectedMessage".`
                );
            }

            hasFailureCase = true;
            cases.push({
                caseId,
                username,
                password,
                expectedOutcome: 'failure',
                expectedMessage,
            });
        } else {
            throw new Error(
                `Login workbook row ${rowNumber}: "expectedOutcome" must be "success" or "failure".`
            );
        }
    }

    if (cases.length === 0) {
        throw new Error('Login data workbook must contain at least one test case.');
    }
    if (!hasSuccessCase || !hasFailureCase) {
        throw new Error('Login data workbook must contain both success and failure cases.');
    }

    return cases;
}
