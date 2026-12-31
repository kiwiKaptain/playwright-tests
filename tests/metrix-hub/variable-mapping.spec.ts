import { test } from "@playwright/test";
import { HeaderPage } from "./pages/header.page";
import { LoginPage } from "./pages/login.page";
import {
    fetchGatewayInstanceXmlAsJson,
    fetchGatewayTemplateXmlAsJson,
    fetchInstanceXmlAsJson,
    getGatewayTypes,
} from "./helpers/xml-properties.helpers";
import { getTestRow, readExcel } from "./utils/excelReader";
import { AuditLogsPage } from "./pages/audit-logs.page";
import { GatewayManagerPage } from "./pages/gateway-manager.page";
import { randomUUID } from "crypto";
import { VariableMappingPage } from "./pages/variable-mapping.page";

const mappingsData = readExcel(
    "../workspace/tests/metrix-hub/assets/write_metrixhub_test_suite.xlsx",
    "MetrixHub Test Cases",
);

const username = process.env.TEST_USERNAME!;
const password = process.env.TEST_PASSWORD!;
const testGuid = randomUUID().replace(/-/g, "").substring(0, 8);

test.beforeEach("Open Metrix Hub", async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login(username, password);
});

test.afterEach("Logout from Metrix Hub", async ({ page }) => {
    const headerPage = new HeaderPage(page);
    await headerPage.logout();
});

test.describe("Create Mapping", () => {
    test("TC-VMAP-004: Create Cyclic Variable Mapping", async ({
        page,
        request,
    }) => {
        const variableMappingPage = new VariableMappingPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await variableMappingPage.gotoVariableMapping();
        const tc = getTestRow(mappingsData.rows, "TC-VMAP-004");
        const {
            mappingName,
            source,
            target,
            transferConfig,
            mappingStatus,
            description,
        } = tc.params;
        transferConfig.mode = transferConfig.mode.toLowerCase();

        await variableMappingPage.addVariableMapping(
            mappingName,
            source,
            target,
            transferConfig,
            mappingStatus,
            description,
        );
    });
});

test.describe("Mapping Status", () => {
    test("TC-VMAP-007: Toggle Mapping Status (Enable / Disable)", async ({
        page,
        request,
    }) => {
        const variableMappingPage = new VariableMappingPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await variableMappingPage.gotoVariableMapping();

        const tc = getTestRow(mappingsData.rows, "TC-VMAP-004");
        const { mappingName, mappingStatus } = tc.params;

        await variableMappingPage.changeMappingStatus(
            mappingName,
            mappingStatus,
        );
    });
});

test.describe("Edit & Delete", () => {
    test("TC-VMAP-008: Edit Existing Variable Mapping", async ({
        page,
        request,
    }) => {
        const variableMappingPage = new VariableMappingPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await variableMappingPage.gotoVariableMapping();

        const tc = getTestRow(mappingsData.rows, "TC-VMAP-004");
        const { mappingName, updates } = tc.params;
        await variableMappingPage.editMappingVariable(
            mappingName,
            updates,
        );
    });

    test("TC-VMAP-009: Delete Variable Mapping with Confirmation", async ({
        page,
        request,
    }) => {
        const variableMappingPage = new VariableMappingPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await variableMappingPage.gotoVariableMapping();

        const tc = getTestRow(mappingsData.rows, "TC-VMAP-004");
        const { mappingName } = tc.params;

        await variableMappingPage.deleteMapping(mappingName);
    });
});
