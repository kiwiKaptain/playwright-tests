import { test, expect } from "@playwright/test";
import { HeaderPage } from "./pages/header.page";
import { LoginPage } from "./pages/login.page";
import { CommsPage } from "./pages/communications.page";
import { randomUUID } from "crypto";
import {
    fetchAllDriverSchemas,
    fetchDriverXmlAsJson,
    fetchInstanceXmlAsJson,
    getDrivers,
} from "./helpers/xml-properties.helpers";
import { getTestRow, readExcel } from "./utils/excelReader";
import { CommsTestParams, DriverConfig } from "./types/driver-config";
import { AuditLogsPage } from "./pages/audit-logs.page";

const commData = readExcel(
    "../workspace/tests/metrix-hub/assets/write_metrixhub_test_suite.xlsx",
    "MetrixHub Test Cases",
);

const username = process.env.TEST_USERNAME!;
const password = process.env.TEST_PASSWORD!;

test.beforeEach("Open Metrix Hub", async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login(username, password);
});

test.afterEach("Logout from Metrix Hub", async ({ page }) => {
    const headerPage = new HeaderPage(page);
    await headerPage.logout();
});

test.describe("Instance Management (All Drivers)", () => {
    test("TC-DRV-ALL-001: Add Driver Instance Across All Driver Types (Matrix Sweep)", async ({
        page,
        request,
    }) => {
        const commsPage = new CommsPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await commsPage.gotoComms();

        const token = await page.evaluate(() =>
            localStorage.getItem("access_token"),
        );
        if (!token) throw new Error("Missing access_token");

        const tc = getTestRow(commData.rows, "TC-DRV-ALL-001");
        const drivers: string[] = await getDrivers(request, token);

        for (const driver of drivers) {
            const instanceName = `${driver}_${testGuid}`;
            const connectionName = `TestConnection_${testGuid}`;

            await commsPage.createInstance(
                driver,
                instanceName,
                connectionName,
            );
        }
    });

    test("TC-DRV-ALL-002: Edit Driver Instance Across All Driver Types (Matrix Sweep)", async ({
        page,
        request,
    }) => {
        const commsPage = new CommsPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await commsPage.gotoComms();

        const token = await page.evaluate(() =>
            localStorage.getItem("access_token"),
        );
        if (!token) throw new Error("Missing access_token");

        const tc = getTestRow(commData.rows, "TC-DRV-ALL-002");
        const drivers: string[] = await getDrivers(request, token);
        const { nameSuffix = "_Edited" } = tc.params;
        const editedInstances: Array<{ oldName: string; newName: string }> = [];

        for (const driver of drivers) {
            const instancesResponse: any = await fetchDriverInstanceXmlAsJson(
                request,
                driver,
                token,
            );
            const instanceList: any[] = Array.isArray(instancesResponse)
                ? instancesResponse
                : instancesResponse?.data || instancesResponse?.instances || [];
            const matchingInstances = instanceList.filter((item) => {
                const name = String(
                    item?.name || item?.instanceName || item || "",
                );
                
                return name.includes(testGuid);
            });

            for (const item of matchingInstances) {
                const oldInstanceName = String(
                    item?.name || item?.instanceName || item,
                ).trim();
                const newInstanceName = `${oldInstanceName}${nameSuffix}`;

                await commsPage.editInstance(
                    driver,
                    oldInstanceName,
                    newInstanceName,
                );

                editedInstances.push({
                    oldName: oldInstanceName,
                    newName: newInstanceName,
                });
            }
        }
    });

    test("TC-DRV-ALL-003: Delete Driver Instance Across All Driver Types (Matrix Sweep)", async ({
        page,
    }) => {
        const commsPage = new CommsPage(page);
        const auditLogsPage = new AuditLogsPage(page);
        await commsPage.gotoComms();

        const tc = getTestRow(commData.rows, "TC-DRV-ALL-003");
        const { drivers }: CommsTestParams = tc.params;

        for (const driver of drivers) {
            await commsPage.deleteInstance(
                driver.driverType,
                driver.instanceName,
            );
        }
        for (const driver of drivers) {
            await auditLogsPage.checkAuditEntry("Deleted", [
                `Deleted Instance '${driver.instanceName}'`,
                driver.instanceName,
            ]);
        }
    });
});

test.describe("Connection Matrix", () => {
    test("TC-DRV-ALL-004: Add Connection for Each Driver Instance (Matrix Sweep)", async ({
        page,
        request,
    }) => {
        const commsPage = new CommsPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await commsPage.gotoComms();

        const token = await page.evaluate(() =>
            localStorage.getItem("access_token"),
        );
        if (!token) throw new Error("Missing access_token");

        const tc = getTestRow(commData.rows, "TC-DRV-ALL-004");
        const { connections } = tc.params;
        const schemaCache = new Map<string, DriverXmlResponse>();

        for (const driverConfig of connections) {
            let driverSchema = schemaCache.get(driverConfig.driverType);
            if (!driverSchema) {
                driverSchema = await fetchInstanceXmlAsJson(
                    request,
                    driverConfig.driverType,
                    token,
                );
                schemaCache.set(driverConfig.driverType, driverSchema);
            }

            await commsPage.createConnection(driverConfig, driverSchema);
        }
    });

    test("TC-DRV-ALL-005: Edit Connection for Each Driver Instance (Matrix Sweep)", async ({
        page,
        request,
    }) => {
        const commsPage = new CommsPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await commsPage.gotoComms();

        const token = await page.evaluate(() =>
            localStorage.getItem("access_token"),
        );
        if (!token) throw new Error("Missing access_token");

        const tc = getTestRow(commData.rows, "TC-DRV-ALL-004");
        const { connections } = tc.params;
        const schemaCache = new Map<string, DriverXmlResponse>();

        for (const driverConfig of connections) {
            let driverSchema = schemaCache.get(driverConfig.driverType);
            if (!driverSchema) {
                driverSchema = await fetchInstanceXmlAsJson(
                    request,
                    driverConfig.driverType,
                    token,
                );
                schemaCache.set(driverConfig.driverType, driverSchema);
            }

            await commsPage.editConnection(driverConfig, driverSchema);
        }
    });
});

test.describe("Instance Management (Single Driver)", () => {
    test("TC-DRV-004: Add Driver Instance (Single Driver)", async ({
        page,
    }) => {
        const commsPage = new CommsPage(page);
        const auditLogsPage = new AuditLogsPage(page);
        await commsPage.gotoComms();

        const tc = getTestRow(commData.rows, "TC-DRV-004");
        const { driverType, instanceName, connectionName }: DriverConfig =
            tc.params;

        await commsPage.createInstance(
            driverType,
            instanceName,
            connectionName,
        );
        await auditLogsPage.checkAuditEntry("Created", [
            `Created Instance '${instanceName}': Name: ${instanceName}, Driver Type: ${driverType}`,
            instanceName,
        ]);
    });

    test("TC-DRV-005: Edit Driver Instance (Single Driver)", async ({
        page,
    }) => {
        const commsPage = new CommsPage(page);
        const auditLogsPage = new AuditLogsPage(page);
        await commsPage.gotoComms();

        const tc = getTestRow(commData.rows, "TC-DRV-005");
        const { driverType, instanceName, newInstanceName } = tc.params;

        await commsPage.editInstance(driverType, instanceName, newInstanceName);
        await auditLogsPage.checkAuditEntry("Updated", [
            `Updated Instance '${newInstanceName}' - changed: Name updated from `,
            instanceName,
        ]);
    });

    test("TC-DRV-005: Edit Driver Instance (Single Driver)", async ({
        page,
    }) => {
        const commsPage = new CommsPage(page);
        const auditLogsPage = new AuditLogsPage(page);
        await commsPage.gotoComms();

        const tc = getTestRow(commData.rows, "TC-DRV-005");
        const { driverType, instanceName, newInstanceName } = tc.params;

        await commsPage.editInstance(driverType, instanceName, newInstanceName);
        await auditLogsPage.checkAuditEntry("Updated", [
            `Updated Instance '${newInstanceName}' - changed: Name updated from `,
            instanceName,
        ]);
    });

    test("TC-DRV-006: Delete Driver Instance With Confirmation (Single Driver)", async ({
        page,
    }) => {
        const commsPage = new CommsPage(page);
        const auditLogsPage = new AuditLogsPage(page);
        await commsPage.gotoComms();

        const tc = getTestRow(commData.rows, "TC-DRV-006");
        const { driverType, instanceName } = tc.params;

        await commsPage.deleteInstance(driverType, instanceName);
        await auditLogsPage.checkAuditEntry("Deleted", [
            `Deleted Instance '${instanceName}'`,
            instanceName,
        ]);
    });
});

test.describe("Connections Management", () => {
    test("TC-DRV-007: Add Driver Connection (Single Connection)", async ({
        page,
        request,
    }) => {
        const commsPage = new CommsPage(page);
        const auditLogsPage = new AuditLogsPage(page);
        await commsPage.gotoComms();

        const token = await page.evaluate(() =>
            localStorage.getItem("access_token"),
        );
        if (!token) throw new Error("Missing access_token");

        const tc = getTestRow(commData.rows, "TC-DRV-007");
        const driverConfig = tc.params;
        const driverSchema = await fetchInstanceXmlAsJson(
            request,
            driverConfig.driverType,
            token,
        );

        await commsPage.createConnection(driverConfig, driverSchema);
        await auditLogsPage.checkAuditEntry("Created", [`Created Connection `]);
    });

    test("TC-DRV-008: Edit Driver Connection Parameters (Single Connection)", async ({
        page,
        request,
    }) => {
        const commsPage = new CommsPage(page);
        const auditLogsPage = new AuditLogsPage(page);
        await commsPage.gotoComms();

        const token = await page.evaluate(() =>
            localStorage.getItem("access_token"),
        );
        if (!token) throw new Error("Missing access_token");

        const tc = getTestRow(commData.rows, "TC-DRV-008");
        const driverConfig: DriverConfig = tc.params;

        const driverSchema = await fetchInstanceXmlAsJson(
            request,
            driverConfig.driverType,
            token,
        );

        await commsPage.editConnection(driverConfig, driverSchema);
        await auditLogsPage.checkAuditEntry("Updated", [`Updated Connection `]);
    });

    test("TC-DRV-009: Delete Driver Connection With Confirmation (Single Connection)", async ({
        page,
    }) => {
        const commsPage = new CommsPage(page);
        const auditLogsPage = new AuditLogsPage(page);
        await commsPage.gotoComms();

        const tc = getTestRow(commData.rows, "TC-DRV-009");
        const { driverType, instanceName, connectionName } = tc.params;

        await commsPage.deleteConnection(
            driverType,
            instanceName,
            connectionName,
        );
        await auditLogsPage.checkAuditEntry("Deleted", [`Deleted Connection `]);
    });
});

test.describe("Filter Instances And Connections", () => {
    test("TC-FLT-001: Filter Driver By Name", async ({ page, request }) => {
        const commsPage = new CommsPage(page);
        await commsPage.gotoComms();

        const tc = getTestRow(commData.rows, "TC-FLT-001");
        const { driverType } = tc.params;

        await commsPage.filterByDriver("M");
    });

    test("TC-FLT-002: Filter Driver Instances by Name", async ({ page }) => {
        const commsPage = new CommsPage(page);
        await commsPage.gotoComms();

        const tc = getTestRow(commData.rows, "TC-FLT-002");
        const { driverType, instanceName } = tc.params;

        await commsPage.filterByInstance(driverType, instanceName);
    });

    test("TC-FLT-003: Filter Driver Connections by Name", async ({ page }) => {
        const commsPage = new CommsPage(page);
        await commsPage.gotoComms();

        const tc = getTestRow(commData.rows, "TC-FLT-003");
        const { driverType, instanceName, connectionName } = tc.params;

        await commsPage.filterByConnection(
            driverType,
            instanceName,
            connectionName,
        );
    });
});
