import { existsSync } from 'node:fs';
import path from 'node:path';
import { Workbook } from 'exceljs';
import { getEnvironmentVariable } from '../../config/environment.config';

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
    if (!existsSync(workbookPath)) {
        throw new Error(`Login data workbook was not found: ${workbookPath}`);
    }

    const workbook = new Workbook();
    await workbook.xlsx.readFile(workbookPath);

    const worksheet = workbook.getWorksheet('LoginCases');
    if (!worksheet) {
        throw new Error('Login data workbook must contain a "LoginCases" worksheet.');
    }

    const headerRow = worksheet.getRow(1);
    const headerColumns = new Map<string, number>();
    for (let column = 1; column <= headerRow.cellCount; column += 1) {
        const value = headerRow.getCell(column).value;
        if (value === null || value === undefined || value === '') {
            continue;
        }
        if (typeof value !== 'string') {
            throw new Error(`Login workbook header in column ${column} must be text.`);
        }

        const header = value.trim();
        if (headerColumns.has(header)) {
            throw new Error(`Login data workbook contains duplicate header "${header}".`);
        }
        headerColumns.set(header, column);
    }

    for (const header of requiredHeaders) {
        if (!headerColumns.has(header)) {
            throw new Error(`Login data workbook is missing the required "${header}" column.`);
        }
    }

    const getColumn = (header: typeof requiredHeaders[number]): number => {
        const column = headerColumns.get(header);
        if (column === undefined) {
            throw new Error(`Login data workbook is missing the required "${header}" column.`);
        }
        return column;
    };

    const cases: LoginTestCase[] = [];
    const caseIds = new Set<string>();
    let hasSuccessCase = false;
    let hasFailureCase = false;

    for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber += 1) {
        const row = worksheet.getRow(rowNumber);
        const values = requiredHeaders.map(header => row.getCell(getColumn(header)).value);
        if (values.every(value => value === null || value === undefined || value === '')) {
            continue;
        }

        const caseId = getTextCell(row.getCell(getColumn('caseId')).value, 'caseId', rowNumber).trim();
        if (!caseId) {
            throw new Error(`Login workbook row ${rowNumber}: "caseId" cannot be blank.`);
        }
        if (caseIds.has(caseId)) {
            throw new Error(`Login workbook row ${rowNumber}: duplicate caseId "${caseId}".`);
        }
        caseIds.add(caseId);

        const username = resolveEnvironmentReference(
            getTextCell(row.getCell(getColumn('username')).value, 'username', rowNumber),
            rowNumber
        ).trim();
        const password = resolveEnvironmentReference(
            getTextCell(row.getCell(getColumn('password')).value, 'password', rowNumber),
            rowNumber
        );
        if (!username) {
            throw new Error(`Login workbook row ${rowNumber}: resolved username cannot be blank.`);
        }

        const outcome = getTextCell(
            row.getCell(getColumn('expectedOutcome')).value,
            'expectedOutcome',
            rowNumber
        ).trim().toLowerCase();

        if (outcome === 'success') {
            hasSuccessCase = true;
            cases.push({ caseId, username, password, expectedOutcome: 'success' });
        } else if (outcome === 'failure') {
            const expectedMessage = getOptionalTextCell(
                row.getCell(getColumn('expectedMessage')).value,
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
