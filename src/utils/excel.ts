import { existsSync } from 'node:fs';
import { Workbook } from 'exceljs';

export type ExcelDataRow = {
    rowNumber: number;
    values: Record<string, unknown>;
};

export async function readExcelRows(
    workbookPath: string,
    worksheetName: string,
    requiredHeaders: readonly string[]
): Promise<ExcelDataRow[]> {
    if (!existsSync(workbookPath)) {
        throw new Error(`Excel workbook was not found: ${workbookPath}`);
    }

    const workbook = new Workbook();
    await workbook.xlsx.readFile(workbookPath);

    const worksheet = workbook.getWorksheet(worksheetName);
    if (!worksheet) {
        throw new Error(`Excel workbook must contain a "${worksheetName}" worksheet.`);
    }

    const headerRow = worksheet.getRow(1);
    const headerColumns = new Map<string, number>();
    for (let column = 1; column <= headerRow.cellCount; column += 1) {
        const value = headerRow.getCell(column).value;
        if (value === null || value === undefined || value === '') {
            continue;
        }
        if (typeof value !== 'string') {
            throw new Error(`Excel workbook header in column ${column} must be text.`);
        }

        const header = value.trim();
        if (headerColumns.has(header)) {
            throw new Error(`Excel workbook contains duplicate header "${header}".`);
        }
        headerColumns.set(header, column);
    }

    for (const header of requiredHeaders) {
        if (!headerColumns.has(header)) {
            throw new Error(`Excel workbook is missing the required "${header}" column.`);
        }
    }

    const getColumn = (header: string): number => {
        const column = headerColumns.get(header);
        if (column === undefined) {
            throw new Error(`Excel workbook is missing the required "${header}" column.`);
        }
        return column;
    };

    const rows: ExcelDataRow[] = [];
    for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber += 1) {
        const row = worksheet.getRow(rowNumber);
        const values = Object.fromEntries(
            requiredHeaders.map(header => [header, row.getCell(getColumn(header)).value])
        );
        const isEmpty = Object.values(values).every(
            value => value === null || value === undefined || value === ''
        );
        if (isEmpty) {
            continue;
        }

        rows.push({ rowNumber, values });
    }

    return rows;
}
