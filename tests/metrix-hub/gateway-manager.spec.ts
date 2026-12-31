import { test } from "@playwright/test";
import { HeaderPage } from "./pages/header.page";
import { LoginPage } from "./pages/login.page";
import {
    fetchGatewayInstanceXmlAsJson,
    fetchGatewayTemplateXmlAsJson,
    fetchGatewayVariableXmlAsJson,
    fetchInstanceXmlAsJson,
    getGatewayTypes,
} from "./helpers/xml-properties.helpers";
import { getTestRow, readExcel } from "./utils/excelReader";
import { AuditLogsPage } from "./pages/audit-logs.page";
import { GatewayManagerPage } from "./pages/gateway-manager.page";
import { randomUUID } from "crypto";
import { DriverXmlResponse } from "./types/driverXmlResponse";

const gatewayData = readExcel(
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

test.describe("Gateway Matrix", () => {
    test("TC-GW-ALL-001: Add Gateway Instance Across All Gateway Types (Name Only)", async ({
        page,
        request,
    }) => {
        const gatewayManagerPage = new GatewayManagerPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await gatewayManagerPage.gotoGateway();

        const tc = getTestRow(gatewayData.rows, "TC-GW-ALL-001");
        const token = await page.evaluate(() =>
            localStorage.getItem("access_token"),
        );

        if (!token) throw new Error("Missing access_token");

        const gateways: string[] = await getGatewayTypes(request, token);

        for (const gateway of gateways) {
            const instanceName = `${gateway}_${testGuid}`;
            const connectionName = `TestConnection_${testGuid}`;

            await gatewayManagerPage.createInstance(
                gateway,
                instanceName,
            );
        }
    });

    test("TC-GW-ALL-002: Edit Gateway Instance Across All Gateway Types (Name Only)", async ({
        page,
        request,
    }) => {
        const gatewayManagerPage = new GatewayManagerPage(page);
        const auditLogsPage = new AuditLogsPage(page);
        await gatewayManagerPage.gotoGateway();

        const token = await page.evaluate(() =>
            localStorage.getItem("access_token"),
        );

        if (!token) throw new Error("Missing access_token");

        const tc = getTestRow(gatewayData.rows, "TC-GW-ALL-002");
        const gateways: string[] = await getGatewayTypes(request, token);
        const { nameSuffix = "_Edited" } = tc.params;
        const editedInstances: Array<{ oldName: string; newName: string }> = [];

        for (const gateway of gateways) {
            const instancesResponse: any = await fetchGatewayInstanceXmlAsJson(
                request,
                gateway,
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

                await gatewayManagerPage.editInstance(
                    gateway,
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

    test("TC-GW-ALL-003: Delete Gateway Instance Across All Gateway Types with Confirmation", async ({
        page,
    }) => {
        const gatewayManagerPage = new GatewayManagerPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await gatewayManagerPage.gotoGateway();

        const tc = getTestRow(gatewayData.rows, "TC-GW-ALL-003");
        const { gateways } = tc.params;

        for (const gateway of gateways) {
            await gatewayManagerPage.deleteInstance(
                gateway.gatewayType,
                gateway.instanceName,
            );
        }
        for (const gateway of gateways) {
            await auditLogsPage.checkAuditEntry("Created", [
                `Deleted Gateway Instance '${gateway.instanceName}'`,
            ]);
        }
    });
});

test.describe("Gateway Connections", () => {
    test("TC-GW-ALL-004: Add Connection for Each Gateway Instance (Matrix Sweep)", async ({
        page,
        request,
    }) => {
        const gatewayManagerPage = new GatewayManagerPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await gatewayManagerPage.gotoGateway();

        const token = await page.evaluate(() =>
            localStorage.getItem("access_token"),
        );

        if (!token) throw new Error("Missing access_token");

        const tc = getTestRow(gatewayData.rows, "TC-GW-ALL-004");
        const gateways: string[] = await getGatewayTypes(request, token);
        const settingsByGateway = tc?.params?.settingsByGateway || {};
        const schemaCache = new Map<string, DriverXmlResponse>();
        const createdConnections: Array<{
            gatewayType: string;
            instanceName: string;
            connectionName: string;
        }> = [];

        for (const gateway of gateways) {
            const instancesResponse: any = await fetchGatewayInstanceXmlAsJson(
                request,
                gateway,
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

            if (matchingInstances.length === 0) continue;

            let gatewaySchema = schemaCache.get(gateway);
            if (!gatewaySchema) {
                gatewaySchema = await fetchGatewayTemplateXmlAsJson(
                    request,
                    gateway,
                    token,
                );

                schemaCache.set(gateway, gatewaySchema);
            }

            for (const item of matchingInstances) {
                const instanceName = String(
                    item?.name || item?.instanceName || item,
                ).trim();
                const connectionName = `TestConnection_${instanceName}`;

                const gatewayConfig = {
                    gatewayType: gateway,
                    instanceName,
                    connectionName,
                    settings: settingsByGateway[gateway] || {},
                };
                console.dir(gatewayConfig, { depth: null, color: true });

                await gatewayManagerPage.createConnection(
                    gatewayConfig,
                    gatewaySchema,
                );

                createdConnections.push({
                    gatewayType: gateway,
                    instanceName,
                    connectionName,
                });
            }
        }
    });

    test("TC-GW-ALL-005: Edit Connection for Each Gateway Instance (Matrix Sweep)", async ({
        page,
        request,
    }) => {
        const gatewayManagerPage = new GatewayManagerPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await gatewayManagerPage.gotoGateway();

        const token = await page.evaluate(() =>
            localStorage.getItem("access_token"),
        );

        if (!token) throw new Error("Missing access_token");

        const tc = getTestRow(gatewayData.rows, "TC-GW-ALL-005");
        const gateways: string[] = await getGatewayTypes(request, token);
        const nameSuffix = tc?.params?.nameSuffix || "_Edited";
        const settingsByGateway = tc?.params?.settingsByGateway || {};
        const schemaCache = new Map<string, DriverXmlResponse>();
        const editedConnections: Array<{
            gatewayType: string;
            instanceName: string;
            connectionName: string;
            newConnectionName: string;
        }> = [];

        for (const gateway of gateways) {
            const instancesResponse: any = await fetchGatewayInstanceXmlAsJson(
                request,
                gateway,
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

            if (matchingInstances.length === 0) continue;

            let gatewaySchema = schemaCache.get(gateway);
            if (!gatewaySchema) {
                gatewaySchema = await fetchGatewayTemplateXmlAsJson(
                    request,
                    gateway,
                    token,
                );

                schemaCache.set(gateway, gatewaySchema);
            }

            for (const item of matchingInstances) {
                const instanceName = String(
                    item?.name || item?.instanceName || item,
                ).trim();
                const connectionName = `TestConnection_${instanceName}`;
                const newConnectionName = `${connectionName}${nameSuffix}`;

                const editConfig = {
                    gatewayType: gateway,
                    instanceName,
                    connectionName,
                    newConnectionName,
                    settings: settingsByGateway[gateway] || {},
                };
                console.dir(editConfig, { depth: null, color: true });

                await gatewayManagerPage.editConnection(
                    editConfig,
                    gatewaySchema,
                );

                editedConnections.push({
                    gatewayType: gateway,
                    instanceName,
                    connectionName,
                    newConnectionName,
                });
            }
        }
    });

    test("TC-GW-ALL-006: Delete Connection for Each Gateway Instance with Confirmation", async ({
        page,
    }) => {
        const gatewayManagerPage = new GatewayManagerPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await gatewayManagerPage.gotoGateway();

        const tc = getTestRow(gatewayData.rows, "TC-GW-ALL-006");
        const { gateways } = tc.params;

        for (const gateway of gateways) {
            await gatewayManagerPage.deleteConnection(
                gateway.gatewayType,
                gateway.instanceName,
                gateway.connectionName,
            );
        }
    });
});

test.describe("Instance Management (Single Gateway)", () => {
    test("TC-GW-003: Add Gateway Instance (Single - Name Only)", async ({
        page,
    }) => {
        const gatewayManagerPage = new GatewayManagerPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await gatewayManagerPage.gotoGateway();

        const tc = getTestRow(gatewayData.rows, "TC-GW-003");
        const { gatewayType, instanceName } = tc.params;

        await gatewayManagerPage.createInstance(gatewayType, instanceName);
    });

    test("TC-GW-004: Edit Gateway Instance (Single - Name Only)", async ({
        page,
    }) => {
        const gatewayManagerPage = new GatewayManagerPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await gatewayManagerPage.gotoGateway();

        const tc = getTestRow(gatewayData.rows, "TC-GW-004");
        const { gatewayType, instanceName, newInstanceName } = tc.params;

        await gatewayManagerPage.editInstance(
            gatewayType,
            instanceName,
            newInstanceName,
        );
    });

    test("TC-GW-005: Delete Gateway Instance (Single - Name Only)", async ({
        page,
    }) => {
        const gatewayManagerPage = new GatewayManagerPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await gatewayManagerPage.gotoGateway();

        const tc = getTestRow(gatewayData.rows, "TC-GW-005");
        const { gatewayType, instanceName } = tc.params;

        await gatewayManagerPage.deleteInstance(gatewayType, instanceName);
        await auditLogsPage.checkAuditEntry("Created", [
            `Deleted Gateway Instance '${instanceName}'`,
        ]);
    });
});

test.describe("Connections Management (Single Gateway)", () => {
    test("TC-GW-006: Add Gateway Connection", async ({ page, request }) => {
        const gatewayManagerPage = new GatewayManagerPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await gatewayManagerPage.gotoGateway();

        const token = await page.evaluate(() =>
            localStorage.getItem("access_token"),
        );
        if (!token) throw new Error("Missing access_token");

        const tc = getTestRow(gatewayData.rows, "TC-GW-006");
        const gatewayConfig = tc.params;

        const gatewaySchema = await fetchGatewayTemplateXmlAsJson(
            request,
            gatewayConfig.gatewayType,
            token,
        );
        await gatewayManagerPage.createConnection(gatewayConfig, gatewaySchema);
    });

    test("TC-GW-007: Edit Gateway Connection", async ({ page, request }) => {
        const gatewayManagerPage = new GatewayManagerPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await gatewayManagerPage.gotoGateway();

        const token = await page.evaluate(() =>
            localStorage.getItem("access_token"),
        );
        if (!token) throw new Error("Missing access_token");

        const tc = getTestRow(gatewayData.rows, "TC-GW-007");
        const gatewayConfig = tc.params;

        const gatewaySchema = await fetchGatewayTemplateXmlAsJson(
            request,
            gatewayConfig.gatewayType,
            token,
        );
        await gatewayManagerPage.editConnection(gatewayConfig, gatewaySchema);
    });

    test("TC-GW-008: Delete Gateway Connection", async ({ page, request }) => {
        const gatewayManagerPage = new GatewayManagerPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await gatewayManagerPage.gotoGateway();

        const tc = getTestRow(gatewayData.rows, "TC-GW-008");
        const { gatewayType, instanceName, connectionName } = tc.params;

        await gatewayManagerPage.deleteConnection(
            gatewayType,
            instanceName,
            connectionName,
        );
    });
});

test.describe("Variable Mapping (3-Pane)", () => {
    test("TC-GW-010: Add Selected Variables from Asset to Gateway", async ({
        page,
    }) => {
        const gatewayManagerPage = new GatewayManagerPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await gatewayManagerPage.gotoGateway();

        const tc = getTestRow(gatewayData.rows, "TC-GW-010");
        const { gatewayType, instanceName, connectionName, mappings } =
            tc.params;

        await gatewayManagerPage.addMappingVariable(
            gatewayType,
            instanceName,
            connectionName,
            mappings,
        );
    });

    test("TC-GW-012: Edit Mapped Variable Address / Object Type", async ({
        page,
        request,
    }) => {
        const gatewayManagerPage = new GatewayManagerPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await gatewayManagerPage.gotoGateway();

        const token = await page.evaluate(() =>
            localStorage.getItem("access_token"),
        );

        if (!token) throw new Error("Missing access_token");

        const tc = getTestRow(gatewayData.rows, "TC-GW-012");
        const gatewayConfig = tc.params;
        const gatewaySchema = await fetchGatewayVariableXmlAsJson(
            request,
            gatewayConfig.gatewayType,
            token,
        );

        await gatewayManagerPage.editMappingVariable(
            gatewayConfig,
            gatewaySchema,
        );
    });

    test("TC-GW-013: Delete Single/Multiple Mapped Variable", async ({
        page,
    }) => {
        const gatewayManagerPage = new GatewayManagerPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await gatewayManagerPage.gotoGateway();

        const tc = getTestRow(gatewayData.rows, "TC-GW-013");
        const { gatewayType, instanceName, connectionName, mappings } =
            tc.params;

        await gatewayManagerPage.deleteMappingVariables(
            gatewayType,
            instanceName,
            connectionName,
            mappings,
        );
    });

    test("TC-GW-014: Delete All Mapped Variables", async ({ page }) => {
        const gatewayManagerPage = new GatewayManagerPage(page);
        const auditLogsPage = new AuditLogsPage(page);

        await gatewayManagerPage.gotoGateway();

        const tc = getTestRow(gatewayData.rows, "TC-GW-014");
        const { gatewayType, instanceName, connectionName } = tc.params;

        await gatewayManagerPage.deleteAllMappingVariables(
            gatewayType,
            instanceName,
            connectionName,
        );
    });
});
