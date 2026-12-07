import { test, expect } from "@playwright/test";
import { AssetsPage } from "./pages/assets.page";
import { LoginPage } from "./pages/login.page";
import { HeaderPage } from "./pages/header.page";
import { readExcel, getTestRow } from "./utils/excelReader";
import { VariablePayload } from "./types/variable-config";
import { AuditLogsPage } from "./pages/audit-logs.page";

const assetsData = readExcel(
    "E:/react-app/tests/metrix-hub/assets/write_metrixhub_test_suite.xlsx",
    "MetrixHub Test Cases",
);

const username = process.env.TEST_USERNAME!;
const password = process.env.TEST_PASSWORD!;

test.beforeEach("Open Metrix Hub", async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login(username, password);

    const assetsPage = new AssetsPage(page);
    await assetsPage.gotoAssets();
});

test.afterEach("Logout from Metrix Hub", async ({ page }) => {
    const headerPage = new HeaderPage(page);

    await headerPage.logout();
});

test.describe("Asset Node CRUD", () => {
    test("TC-ASSET-003: Add Root Asset Node", async ({ page }) => {
        const assetsPage = new AssetsPage(page);
        const auditLogsPage = new AuditLogsPage(page);
        await assetsPage.gotoAssets();

        const tc = getTestRow(assetsData.rows, "TC-ASSET-003");
        const { nodeName } = tc.params;

        await assetsPage.addNode(nodeName);
        await auditLogsPage.checkAuditEntry("Created", [
            `Created Asset '${nodeName}'`,
            `name: ${nodeName}`,
        ]);
    });

    test("TC-ASSET-005: Edit Asset Node Name", async ({ page }) => {
        const assetsPage = new AssetsPage(page);
        const auditLogsPage = new AuditLogsPage(page);
        await assetsPage.gotoAssets();

        const tc = getTestRow(assetsData.rows, "TC-ASSET-005");
        const { nodeName, newNodeName } = tc.params;

        await assetsPage.editNode(nodeName, newNodeName);
        await auditLogsPage.checkAuditEntry("Updated", [
            `Updated Asset '${nodeName}' - changed:`,
            newNodeName,
        ]);
    });

    test("TC-ASSET-006: Delete Asset Node with Confirmation", async ({
        page,
    }) => {
        const assetsPage = new AssetsPage(page);
        const auditLogsPage = new AuditLogsPage(page);
        await assetsPage.gotoAssets();

        const tc = getTestRow(assetsData.rows, "TC-ASSET-006");
        const { nodeName } = tc.params;

        await assetsPage.deleteNode(nodeName);
        await auditLogsPage.checkAuditEntry("Updated", [
            `Deleted Asset '${nodeName}'`,
            nodeName,
        ]);
    });
});

test.describe("Variables CRUD", () => {
    test("TC-VAR-011: Add Variable", async ({ page }) => {
        const assetsPage = new AssetsPage(page);
        await assetsPage.gotoAssets();

        const tc = getTestRow(assetsData.rows, "TC-VAR-011");
        const payload: VariablePayload = tc.params;

        await assetsPage.addVariable(payload);
    });

    test("TC-VAR-005: Edit Selected Variable in Property Grid", async ({
        page,
    }) => {
        const assetsPage = new AssetsPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await assetsPage.gotoAssets();

        const tc = getTestRow(assetsData.rows, "TC-VAR-005");
        const payload: VariablePayload = tc.params;

        await assetsPage.editVariable(payload);

        const varName = payload.basicInfo.variableName;
        const existingName = payload.basicInfo.newVariableName;
        const expectedDetails: string[] = [
            `Updated Variable '${varName}' - changed:`,
        ];

        // Case 1: Variable was renamed (e.g., newVar -> newVar1)
        if (existingName && existingName !== varName) {
            expectedDetails.push(
                `Variable Name updated from '${existingName}' to '${varName}'`,
            );
        }

        // Case 2: Properties were updated (check whichever fields are non-empty in payload)
        if (payload.config.driverName === "modbus" && payload.config.address) {
            expectedDetails.push(
                `Driver Config.address Tag updated from`,
                `to '${payload.config.address}'`,
            );
        }
        if (payload.scaling?.decimalPoints !== undefined) {
            expectedDetails.push(
                `Driver Config.decimal Points updated from`,
                `to '${payload.scaling.decimalPoints}'`,
            );
        }
        if (payload.scaling?.inputMax !== undefined) {
            expectedDetails.push(
                `Driver Config.input Max updated from`,
                `to '${payload.scaling.inputMax}'`,
            );
        }
        if (payload.scaling?.outputMax !== undefined) {
            expectedDetails.push(
                `Driver Config.output Max updated from`,
                `to '${payload.scaling.outputMax}'`,
            );
        }
        if (payload.historian?.time !== undefined) {
            expectedDetails.push(
                `Driver Config.historian Time updated from`,
                `to '${payload.historian.time}'`,
            );
        }

        await auditLogsPage.checkAuditEntry("Updated", expectedDetails);
    });

    test("TC-VAR-006: Delete Single Variable with Confirmation", async ({
        page,
    }) => {
        const assetsPage = new AssetsPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await assetsPage.gotoAssets();

        const tc = getTestRow(assetsData.rows, "TC-VAR-006");
        const { nodeName, variableName } = tc.params;

        await assetsPage.deleteVariable(nodeName, variableName);
        await auditLogsPage.checkAuditEntry("Deleted", [
            `'${variableName}'`,
            nodeName,
        ]);
    });

    test("TC-VAR-007: Delete Multiple Selected Variables in Bulk", async ({
        page,
    }) => {
        const assetsPage = new AssetsPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await assetsPage.gotoAssets();

        const tc = getTestRow(assetsData.rows, "TC-VAR-007");
        const {
            nodeName,
            variableNames,
        }: { nodeName: string; variableNames: string[] } = tc.params;

        await assetsPage.deleteVariable(nodeName, variableNames);

        const expectedDetails = [
            `Deleted ${variableNames.length} Variable(s):`,
            ...variableNames.map((name) => `'${name}'`),
        ];
        await auditLogsPage.checkAuditEntry("Deleted", expectedDetails);
    });
});

test.describe("Variables Copy & Paste", () => {
    test("TC-VAR-008: Copy Variable via Toolbar / Shortcut (Ctrl+C)", async ({
        page,
    }) => {
        const assetsPage = new AssetsPage(page);
        const auditLogsPage = new AuditLogsPage(page);
        await assetsPage.gotoAssets();

        const tc = getTestRow(assetsData.rows, "TC-VAR-008");
        const { nodeName, variableName } = tc.params;

        await assetsPage.copyVariable(nodeName, variableName);
        await auditLogsPage.checkAuditEntry("Updated", [
            `Updated Variable '${nodeName}'`,
            nodeName,
        ]);
    });

    test("TC-VAR-009: Copy Multiple Variables", async ({ page }) => {
        const assetsPage = new AssetsPage(page);
        const auditLogsPage = new AuditLogsPage(page);
        await assetsPage.gotoAssets();

        const tc = getTestRow(assetsData.rows, "TC-VAR-008");
        const { nodeName, variableNames } = tc.params;

        await assetsPage.copyVariable(nodeName, variableNames);
        await auditLogsPage.checkAuditEntry("Updated", [
            `Updated Variable '${nodeName}'`,
            nodeName,
        ]);
    });
});

test.describe("Import & Export", () => {
    test("TC-VAR-014: Export / Download Variable Excel Template", async ({
        page,
    }) => {});
    test("TC-VAR-017: Upload Valid Excel File & Stream Progress", async ({
        page,
    }) => {});
});

test.describe("Table Filtering", () => {
    test("TC-VAR-FLT-001: Filter Variables by Multi-Attributes (Name, Instance, Connection, Type, Address, Priority)", async ({
        page,
    }) => {});
});
