import * as XLSX from "xlsx";

export interface ExcelSheetData {
    columns: string[];
    rows: Record<string, any>[];
}

export function readExcel(filePath: string, sheetName: string): ExcelSheetData {
    const workbook = XLSX.readFile(filePath);
    const worksheet = workbook.Sheets[sheetName];

    if (!worksheet) {
        throw new Error(`Sheet ${sheetName} not found`);
    }

    // Read column names
    const sheetData = XLSX.utils.sheet_to_json<any[]>(worksheet, {
        header: 1,
        defval: "",
    });

    const columns = (sheetData[0] || [])
        .map((column) => String(column).trim())
        .filter(Boolean);

    // Read row data
    const rows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, {
        defval: "",
    });

    return {
        columns,
        rows,
    };
}

export function getTestRow(rows: Record<string, any>[], testId: string) {
    const row = rows.find((r) => r.Test_ID === testId);
    if (!row) {
        throw new Error(`Test_ID "${testId}" not found in Excel sheet.`);
    }

    const cleanedJson = String(row.Parameters || "{}")
        .replace(/&apos;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/[\u201C\u201D]/g, '"');

    return {
        ...row,
        shouldExecute: String(row.Execute).toUpperCase() === "TRUE",
        params: JSON.parse(cleanedJson),
    };
}

// In excelUtils.ts
export function getTestTitle(
    rows: Record<string, any>[],
    testId: string,
): string {
    const row = rows.find((r) => String(r.Test_ID).trim() === testId.trim());
    if (!row) {
        return testId; // Fallback if row isn't found
    }
    console.log(row.Title ? `${testId}: ${row.Title}` : testId);
    return row.Title ? `${testId}: ${row.Title}` : testId;
}
