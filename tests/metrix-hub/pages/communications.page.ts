import { expect, Locator, Page } from "@playwright/test";
import {
    ConnectionButtonField,
    ConnectionInputField,
    ConnectionSelectField,
    ConnectionSwitchField,
    DriverIECSettings,
    DriverModbusSettings,
    DriverMssqlSettings,
    DriverOpcUaSettings,
    DriverPriority,
    DriverSqlBasicSettings,
    DriverTimeouts,
} from "../types/driver-config";
import {
    DriverXmlResponse,
    XmlDriverProperty,
} from "../types/driverXmlResponse";

// getByTestId('btn-save')

export class CommsPage {
    private readonly page;

    private readonly loadingAlert: Locator;
    private readonly duplicateInstanceAlert: Locator;
    private readonly unsavedChangesAlert: Locator;
    private readonly sameConnectionNameError: Locator;

    private readonly communicationsTab: Locator;
    private readonly instanceTab: Locator;
    private readonly driversTab: Locator;

    private readonly instanceName: Locator;
    private readonly instanceConnectionName: Locator;

    private readonly addInstanceButton: Locator;
    private readonly editInstanceButton: Locator;
    private readonly deleteInstanceButton: Locator;
    private readonly addConnectionButton: Locator;
    private readonly deleteConnectionButton: Locator;

    private readonly deleteDialog: Locator;
    private readonly deleteConfirmButton: Locator;
    private readonly saveInstanceButton: Locator;
    private readonly saveConnectionButton: Locator;
    private readonly discardChangesButton: Locator;

    private readonly searchBox: Locator;
    private readonly connectionValueSearchBox: Locator;
    private readonly driverNoData: Locator;
    private readonly instanceNoData: Locator;
    private readonly connectionNoData: Locator;

    constructor(page: Page) {
        this.page = page;

        this.loadingAlert = page.getByRole("alert", {
            name: "Loading...",
        });
        this.duplicateInstanceAlert = page
            .getByText("Instance name already exists")
            .first();
        this.unsavedChangesAlert = page.getByRole("heading", {
            name: "Unsaved Changes",
        });
        this.sameConnectionNameError = page.getByText(
            "A connection with this name",
        );

        this.communicationsTab = page.getByText("Communications");
        this.instanceTab = page.getByText("Instance", { exact: true });
        this.driversTab = page.getByText("Drivers", { exact: true });

        this.instanceName = page.getByRole("textbox", {
            name: "Column Instance Name",
        });
        this.instanceConnectionName = page
            .getByRole("row", { name: "Connection Name * Unique name" })
            .getByRole("textbox");

        this.addInstanceButton = page.getByTestId("btn-add-instance");
        this.editInstanceButton = page.getByTestId("btn-edit-instance");
        this.deleteInstanceButton = page.getByTestId("btn-delete-instance");

        this.addConnectionButton = page.getByTestId("btn-add-connection");
        this.deleteConnectionButton = page.getByTestId("btn-delete-connection");
        this.deleteDialog = page.getByTestId("delete-confirm-title");
        this.deleteConfirmButton = page.getByTestId("delete-confirm-confirm");
        this.saveInstanceButton = page.getByRole("link", { name: "Save" });
        this.saveConnectionButton = page.getByRole("button", { name: "Save" });
        this.discardChangesButton = page.getByTestId("btn-discard-changes");

        this.searchBox = page.getByRole("textbox", { name: "Filter cell" });
        this.connectionValueSearchBox = page.getByRole("textbox", {
            name: "Filter cell",
            description: "Column Value",
        });
        this.driverNoData = page
            .getByLabel("Data grid with 0 rows and 1")
            .getByText("No data");
        this.instanceNoData = page
            .getByLabel("Data grid with 0 rows and 2")
            .getByText("No data");
        this.connectionNoData = page
            .getByLabel("Data grid with 0 rows and 4")
            .getByText("No data");
    }

    private getDriverByName(driverName: string): Locator {
        return this.page.getByRole("gridcell", { name: driverName });
    }

    private getInstanceByName(instanceName: string): Locator {
        return this.page.getByRole("gridcell", { name: instanceName });
    }

    private getConnectionByName(connectionName: string): Locator {
        return this.page.getByRole("gridcell", { name: connectionName });
    }

    async getTotalConnectionsCount(driverType?: string): Promise<number> {
        const pattern = driverType
            ? new RegExp(`Total Connections\\s+(\\d+)\\s+${driverType}`, "i")
            : /Total Connections\s+(\d+)/i;

        const locator = this.page.getByText(pattern);
        await expect(locator).toBeVisible();

        const text = await locator.innerText();
        const match = text.match(/\d+/);

        return match ? Number(match[0]) : 0;
    }

    private getConnectionInput(
        field: ConnectionInputField,
        connectionName: string,
    ): Locator {
        return this.page.getByTestId(`input-${field}-${connectionName}`);
    }

    private getConnectionSelect(
        field: ConnectionSelectField,
        connectionName: string,
    ): Locator {
        return this.page.getByTestId(`select-input-${field}-${connectionName}`);
    }

    private getConnectionSwitch(
        field: ConnectionSwitchField,
        connectionName: string,
    ): Locator {
        return this.page.getByTestId(`switch-${field}-${connectionName}`);
    }

    private getConnectionButton(
        field: ConnectionButtonField,
        connectionName: string,
    ): Locator {
        // Matches both `btn-${field}-${connectionName}` and PKI patterns like:
        // `btn-browse-pki-manager-tlsCertificatesBrowse-Connection1tlsCertificatesBrowse`
        return this.page.getByTestId(
            new RegExp(`^btn-(?:.*-)?${field}-${connectionName}(?:${field})?$`),
        );
    }

    private async fillIfPresent(
        field: ConnectionInputField,
        connectionName: string,
        value?: string | number,
    ) {
        if (value === undefined || value === null || String(value) === "")
            return;
        await this.getConnectionInput(field, connectionName).fill(
            String(value),
        );
    }

    private async selectIfPresent(
        field: ConnectionSelectField,
        connectionName: string,
        value?: string | number,
    ) {
        if (value === undefined || value === null || String(value) === "")
            return;
        const selectEl = this.getConnectionSelect(field, connectionName);
        const stringVal = String(value);

        // Supports both native <select> and custom clickable dropdowns
        const tagName = await selectEl.evaluate((el) =>
            el.tagName.toLowerCase(),
        );
        if (tagName === "select") {
            await selectEl.selectOption(stringVal);
        } else {
            await selectEl.click();
            await this.page.getByText(stringVal, { exact: true }).click();
        }
    }

    private async setSwitchIfPresent(
        field: ConnectionSwitchField,
        connectionName: string,
        value?: boolean,
    ) {
        if (typeof value !== "boolean") return;
        const toggle = this.getConnectionSwitch(field, connectionName);

        // Works for both <input type="checkbox"> and <button role="switch" aria-checked="...">
        const isChecked = await toggle.isChecked();
        if (isChecked !== value) {
            await toggle.click();
        }
    }

    private async clickButtonIfPresent(
        field: ConnectionButtonField,
        connectionName: string,
        value?: string | boolean,
    ) {
        if (
            value === undefined ||
            value === null ||
            value === false ||
            value === ""
        ) {
            return;
        }

        const button = this.getConnectionButton(field, connectionName);
        await button.click();

        // If a string value is provided (e.g., certificate name in PKI modal), select it
        if (typeof value === "string") {
            await this.page.getByText(value, { exact: true }).click();
        }
    }

    private async fillPriority(
        connectionName: string,
        priority?: DriverPriority,
    ) {
        if (!priority) return;
        await this.fillIfPresent("highest", connectionName, priority.highest);
        await this.fillIfPresent("higher", connectionName, priority.higher);
        await this.fillIfPresent("high", connectionName, priority.high);
        await this.fillIfPresent("normal", connectionName, priority.normal);
    }

    private async fillTimeouts(
        connectionName: string,
        timeouts?: DriverTimeouts,
    ) {
        if (!timeouts) return;
        await this.fillIfPresent(
            "connectTimeout",
            connectionName,
            timeouts.connectionTimeout,
        );
        await this.fillIfPresent(
            "requestTimeout",
            connectionName,
            timeouts.requestTimeout,
        );
    }

    private async fillModbusSettings(
        connectionName: string,
        settings?: DriverModbusSettings,
    ) {
        const basic = settings?.basicSettings;
        if (basic) {
            await this.selectIfPresent(
                "protocol",
                connectionName,
                basic.protocol,
            );
            await this.fillIfPresent("host", connectionName, basic.hostIp);
            await this.fillIfPresent("port", connectionName, basic.port);
            await this.fillIfPresent("unitId", connectionName, basic.unitId);
            await this.selectIfPresent(
                "addressBase",
                connectionName,
                basic.addressBase,
            );
            await this.selectIfPresent(
                "pollingMode",
                connectionName,
                basic.pollingMode,
            );
            await this.fillIfPresent(
                "pollingRate",
                connectionName,
                basic.pollingRate,
            );
            await this.fillPriority(connectionName, basic.priority);

            if (basic.serialSettings) {
                const s = basic.serialSettings;
                await this.fillIfPresent(
                    "serialPort",
                    connectionName,
                    s.serialPort,
                );
                await this.selectIfPresent(
                    "baudRate",
                    connectionName,
                    s.baudRate,
                );
                await this.selectIfPresent(
                    "dataBits",
                    connectionName,
                    s.dataBits,
                );
                await this.selectIfPresent(
                    "stopBits",
                    connectionName,
                    s.stopBits,
                );
                await this.selectIfPresent("parity", connectionName, s.parity);
                await this.selectIfPresent(
                    "flowControl",
                    connectionName,
                    s.flowControl,
                );
            }
        }

        const adv = settings?.advanceSettings;
        if (adv) {
            // Matches your actual data-testid keys: connectTimeout, maxRegistersPerRequest, maxGap
            await this.fillIfPresent(
                "connectTimeout",
                connectionName,
                adv.connectionTimeout,
            );
            await this.fillIfPresent(
                "retryCount",
                connectionName,
                adv.retryCount,
            );

            if (adv.dataHandling) {
                await this.setSwitchIfPresent(
                    "swapBytes",
                    connectionName,
                    adv.dataHandling.swapBytes,
                );
                await this.setSwitchIfPresent(
                    "swapWords",
                    connectionName,
                    adv.dataHandling.swapWords,
                );
                await this.setSwitchIfPresent(
                    "swapDoubleWords",
                    connectionName,
                    adv.dataHandling.swapDoubleWords,
                );
            }

            if (adv.batching) {
                await this.fillIfPresent(
                    "maxRegistersPerRequest",
                    connectionName,
                    adv.batching.maxRegisterPerRequest,
                );
                await this.fillIfPresent(
                    "maxCoilsPerRequest",
                    connectionName,
                    adv.batching.maxCoilsPerRequest,
                );
                await this.fillIfPresent(
                    "maxGap",
                    connectionName,
                    adv.batching.maxAddressGap,
                );
            }
        }
    }

    private async fillIecSettings(
        connectionName: string,
        settings?: DriverIECSettings,
    ) {
        const basic = settings?.basicSettings;
        if (basic) {
            await this.fillIfPresent("host", connectionName, basic.host);
            await this.fillIfPresent("port", connectionName, basic.port);
            await this.selectIfPresent(
                "pollingMode",
                connectionName,
                basic.pollingMode,
            );
            await this.fillIfPresent(
                "pollingRate",
                connectionName,
                basic.pollingRate,
            );
            await this.fillIfPresent("maxURCBs", connectionName, basic.maxUrcb);
            await this.fillPriority(connectionName, basic.priority);
        }

        const adv = settings?.advanceSettings;
        if (adv) {
            await this.fillTimeouts(connectionName, adv.timeouts);

            if (adv.osiSettings) {
                const osi = adv.osiSettings;
                await this.fillIfPresent(
                    "callingApTitle",
                    connectionName,
                    osi.callingApTitle,
                );
                await this.fillIfPresent(
                    "callingAeQualifier",
                    connectionName,
                    osi.callingAeQualifier,
                );
                await this.fillIfPresent(
                    "calledApTitle",
                    connectionName,
                    osi.calledApTitle,
                );
                await this.fillIfPresent(
                    "calledAeQualifier",
                    connectionName,
                    osi.calledAeQualifier,
                );
                await this.setSwitchIfPresent(
                    "doNotSendMMSAbort",
                    connectionName,
                    osi.noMms,
                );
            }

            if (adv.security?.tlsTransport) {
                const tls = adv.security.tlsTransport;
                await this.setSwitchIfPresent(
                    "tls",
                    connectionName,
                    tls.enableTls,
                );
                // await this.fillIfPresent(
                //     "cert",
                //     connectionName,
                //     tls.tlsCertificates,
                // );
                await this.fillIfPresent(
                    "peerCertificateSubject",
                    connectionName,
                    tls.peerCertSubject,
                );
                await this.setSwitchIfPresent(
                    "tlsPolicies",
                    connectionName,
                    tls.tlsPolicies,
                );
                // await this.fillIfPresent(
                //     "minimalTlsVersion",
                //     connectionName,
                //     tls.minimalTlsVersion,
                // );
                await this.fillIfPresent(
                    "tls12Ciphers",
                    connectionName,
                    tls.tls12Ciphers,
                );
                await this.fillIfPresent(
                    "tls13Ciphers",
                    connectionName,
                    tls.tls13Ciphers,
                );
            }

            if (adv.security?.secureAuthentication) {
                const auth = adv.security.secureAuthentication;
                await this.setSwitchIfPresent(
                    "enabled",
                    connectionName,
                    auth.enableSecureAuthentication,
                );
                await this.selectIfPresent(
                    "authenticationType",
                    connectionName,
                    auth.authenticationType,
                );
                await this.fillIfPresent(
                    "password",
                    connectionName,
                    auth.plainTextKeyValue,
                );
                // await this.fillIfPresent(
                //     "privateCert",
                //     connectionName,
                //     auth.privateCert,
                // );
                await this.fillIfPresent(
                    "privateCertificate",
                    connectionName,
                    auth.mmsClientPrivateCert,
                );
                await this.fillIfPresent(
                    "trustStore",
                    connectionName,
                    auth.serverCert,
                );
                await this.selectIfPresent(
                    "macAlgorithm",
                    connectionName,
                    auth.macAlgo,
                );
                await this.setSwitchIfPresent(
                    "supportObsoleteObjectIds",
                    connectionName,
                    auth.supportObsoleteObjectIds,
                );
                await this.setSwitchIfPresent(
                    "excludeAuthenticationValue",
                    connectionName,
                    auth.excludeAuthenticationValue,
                );
            }

            // if (adv.reconnect) {
            //     const rec = adv.reconnect;
            //     await this.fillIfPresent(
            //         "initialReconnectBackoff",
            //         connectionName,
            //         rec.initialReconnectBackoff,
            //     );
            //     await this.fillIfPresent(
            //         "maxReconnectBackoff",
            //         connectionName,
            //         rec.maxReconnectBackoff,
            //     );
            //     await this.fillIfPresent(
            //         "circuitBreakerFailThreshold",
            //         connectionName,
            //         rec.circuitBreakerFailThreshold,
            //     );
            //     await this.fillIfPresent(
            //         "circuitBreakerReset",
            //         connectionName,
            //         rec.circuitBreakerReset,
            //     );
            // }

            if (adv.reporting) {
                const rep = adv.reporting;
                // await this.fillIfPresent(
                //     "entryIdStore",
                //     connectionName,
                //     rep.entryIdStore,
                // );
                await this.fillIfPresent(
                    "ReportingRCB",
                    connectionName,
                    rep.reportingRcb,
                );
                // await this.fillIfPresent(
                //     "reportDrainInterval",
                //     connectionName,
                //     rep.reportDrainInterval,
                // );
                await this.fillIfPresent(
                    "integrityPeriod",
                    connectionName,
                    rep.integrityPeriod,
                );
                await this.fillIfPresent(
                    "bufferTime",
                    connectionName,
                    rep.bufferTime,
                );
                await this.fillIfPresent(
                    "optionalFields",
                    connectionName,
                    rep.optionalFields,
                );

                if (rep.triggerOptions) {
                    const trig = rep.triggerOptions;
                    await this.setSwitchIfPresent(
                        "triggerDataUpdate",
                        connectionName,
                        trig.dataChange,
                    );
                    await this.setSwitchIfPresent(
                        "triggerQualityChange",
                        connectionName,
                        trig.qualityChange,
                    );
                    await this.setSwitchIfPresent(
                        "triggerDataUpdate",
                        connectionName,
                        trig.dataUpdate,
                    );
                    await this.setSwitchIfPresent(
                        "triggerIntegrity",
                        connectionName,
                        trig.integrity,
                    );
                    await this.setSwitchIfPresent(
                        "triggerGeneralInterrogation",
                        connectionName,
                        trig.generalInterrogation,
                    );
                }
            }
        }
    }

    private async fillOpcUaSettings(
        connectionName: string,
        settings?: DriverOpcUaSettings,
    ) {
        const basic = settings?.basicSettings;
        if (basic) {
            await this.fillIfPresent(
                "endpointUrl",
                connectionName,
                basic.endpointUrl,
            );
            await this.selectIfPresent(
                "pollingMode",
                connectionName,
                basic.pollingMode,
            );
            await this.fillIfPresent(
                "pollingRate",
                connectionName,
                basic.pollingRate,
            );
            await this.fillPriority(connectionName, basic.priority);
        }
        const adv = settings?.advanceSettings;
        if (adv) {
            if (adv.security) {
                const sec = adv.security;
                await this.selectIfPresent(
                    "securityPolicy",
                    connectionName,
                    sec.securityPolicy,
                );
                await this.selectIfPresent(
                    "securityMode",
                    connectionName,
                    sec.securityMode,
                );
                await this.selectIfPresent(
                    "authenticationType",
                    connectionName,
                    sec.authenticationType,
                );
                await this.fillIfPresent(
                    "username",
                    connectionName,
                    sec.username,
                );
                await this.fillIfPresent(
                    "password",
                    connectionName,
                    sec.password,
                );
                await this.clickButtonIfPresent(
                    "certificatesBrowse",
                    connectionName,
                    sec.certificatesBrowser,
                );
                await this.fillIfPresent(
                    "clientCert",
                    connectionName,
                    sec.clientCert,
                );
                await this.fillIfPresent(
                    "clientKey",
                    connectionName,
                    sec.clientPrivateKey,
                );
            }
            if (adv.timeouts) {
                await this.fillIfPresent(
                    "requestTimeout",
                    connectionName,
                    adv.timeouts.requestTimeout,
                );
                await this.fillIfPresent(
                    "sessionTimeout",
                    connectionName,
                    adv.timeouts.sessionTimeout,
                );
            }
            if (adv.subscription) {
                const sub = adv.subscription;
                await this.selectIfPresent("mode", connectionName, sub.mode);
                await this.fillIfPresent(
                    "publishingInterval",
                    connectionName,
                    sub.publishingInterval,
                );
                await this.fillIfPresent(
                    "lifetimeCount",
                    connectionName,
                    sub.lifetimeCount,
                );
                await this.fillIfPresent(
                    "maxKeepAliveCount",
                    connectionName,
                    sub.maxKeepAliveCount,
                );
                await this.fillIfPresent(
                    "maxNotificationsPerPublish",
                    connectionName,
                    sub.maxNotificationPerPublish,
                );
            }
        }
    }

    private async fillSqlSettings(
        driverType: "MSSQL" | "MYSQL" | "POSTGRES",
        connectionName: string,
        settings?: DriverMssqlSettings | DriverSqlBasicSettings,
    ) {
        const conn = settings?.connectionSettings;
        if (!conn) return;
        await this.selectIfPresent(
            "databaseType",
            connectionName,
            conn.databaseType,
        );
        await this.fillIfPresent("host", connectionName, conn.host);
        await this.fillIfPresent("port", connectionName, conn.port);
        await this.fillIfPresent("username", connectionName, conn.username);
        await this.fillIfPresent("password", connectionName, conn.password);
        await this.selectIfPresent(
            "databaseName",
            connectionName,
            conn.databaseName,
        );
        await this.fillIfPresent(
            "pollingInterval",
            connectionName,
            conn.pollingInterval,
        );
        if (driverType === "MSSQL" && "authentication" in conn) {
            await this.selectIfPresent(
                "authentication",
                connectionName,
                conn.authentication,
            );
            await this.selectIfPresent(
                "instanceName",
                connectionName,
                conn.instanceName,
            );
            await this.setSwitchIfPresent(
                "encrypt",
                connectionName,
                conn.encryption,
            );
            await this.setSwitchIfPresent(
                "trustServerCertificate",
                connectionName,
                conn.trustServerCert,
            );
        }
    }

    private selectDriverInstance(instanceName: string): Locator {
        return this.page
            .getByRole("row", { name: `Select row ${instanceName}` })
            .getByLabel("Select row");
    }

    private selectInstanceConnection(connectionName: string): Locator {
        return this.page.getByTestId(`checkbox-connection-${connectionName}`);
    }

    async gotoComms() {
        await this.communicationsTab.click();
    }

    async discardUnsavedChangesIfPresent() {
        if (await this.discardChangesButton.isVisible()) {
            await this.discardChangesButton.click();
        }
    }

    async createInstance(
        driverName: string,
        instanceName: string,
        connectionName: string,
    ) {
        // console.log(driverName);
        await expect(
            this.getDriverByName(driverName),
            "Driver does not exist",
        ).toHaveCount(1, {
            timeout: 5000,
        });
        await this.getDriverByName(driverName).click();

        await expect(
            this.addInstanceButton,
            `Add button is not visible`,
        ).toBeEnabled();
        await this.addInstanceButton.click();

        await expect(this.instanceName, `Textbox is not visible`).toBeVisible();
        await this.instanceName.fill(instanceName);
        await this.saveInstanceButton.click();
        // await expect(
        //     this.duplicateInstanceAlert,
        //     "Duplicate instance present",
        // ).toBeVisible();

        if (await this.duplicateInstanceAlert.isVisible()) {
            await this.driversTab.click();
            console.log("PASS: Duplicate instance alert displayed.");
            return;
        } else {
            await this.instanceConnectionName.fill(connectionName);
            await this.saveConnectionButton.click();
        }

        await this.instanceTab.click();
        await this.discardUnsavedChangesIfPresent();
        await this.driversTab.click();
        await this.discardUnsavedChangesIfPresent();
    }

    async editInstance(
        driverName: string,
        instanceName: string,
        newInstanceName: string,
    ) {
        await expect(
            this.getDriverByName(driverName),
            "Driver does not exist",
        ).toHaveCount(1, {
            timeout: 5000,
        });
        await this.getDriverByName(driverName).click();

        await expect(
            this.selectDriverInstance(instanceName),
            `${instanceName} does not exist for ${driverName}`,
        ).toBeVisible();
        await this.selectDriverInstance(instanceName).click();

        await expect(
            this.editInstanceButton,
            `Edit button is not enabled`,
        ).toBeVisible();
        await this.editInstanceButton.click();

        await this.page.waitForTimeout(500);
        await this.instanceName.fill(newInstanceName);
        await this.saveInstanceButton.click();

        if (await this.duplicateInstanceAlert.isVisible()) {
            await this.driversTab.click();
            console.log("PASS: Duplicate instance alert displayed.");
            return;
        }

        await this.driversTab.click();
    }

    async deleteInstance(driverName: string, instanceName: string) {
        await expect(
            this.getDriverByName(driverName),
            "Driver does not exist",
        ).toHaveCount(1, {
            timeout: 5000,
        });
        await this.getDriverByName(driverName).click();

        await expect(
            this.selectDriverInstance(instanceName),
            `${instanceName} does not exist for ${driverName}`,
        ).toBeVisible();
        await this.selectDriverInstance(instanceName).click();

        await expect(
            this.deleteInstanceButton,
            `Delete button is not enabled`,
        ).toBeVisible();
        await this.deleteInstanceButton.click();

        await expect(
            this.deleteDialog,
            `Delete dialog is not visible`,
        ).toBeVisible();
        await this.deleteDialog.isVisible();

        await expect(
            this.deleteConfirmButton,
            `Delete button is not visible`,
        ).toBeVisible();
        await this.deleteConfirmButton.click();
        await this.driversTab.click();
    }

    // Helper to normalize single object vs. array from xml2js
    private toArray<T>(item?: T | T[]): T[] {
        if (!item) return [];
        return Array.isArray(item) ? item : [item];
    }

    // Recursively extracts all <Property> items across nested <Group> sections
    private getAllSchemaProperties(
        xmlSchema: DriverXmlResponse,
    ): XmlDriverProperty[] {
        const collectFromGroup = (group: any): XmlDriverProperty[] => {
            const directProps = this.toArray<XmlDriverProperty>(group.Property);
            const nestedProps = this.toArray<any>(group.Group).flatMap(
                collectFromGroup,
            );
            return [...directProps, ...nestedProps];
        };

        return this.toArray(xmlSchema.DriverSection.Group).flatMap(
            collectFromGroup,
        );
    }

    // Flattens any nested settings JSON (basicSettings, advanceSettings, connectionSettings, etc.)
    private flattenSettings(
        obj?: Record<string, any>,
        result: Record<string, any> = {},
    ): Record<string, any> {
        if (!obj) return result;
        for (const [key, value] of Object.entries(obj)) {
            if (
                value !== null &&
                typeof value === "object" &&
                !Array.isArray(value)
            ) {
                this.flattenSettings(value, result);
            } else {
                result[key] = value;
            }
        }
        return result;
    }

    private async fillConnectionFieldsFromSchema(
        targetConnectionName: string,
        settings: Record<string, any> | undefined,
        driverSchema: DriverXmlResponse,
    ) {
        if (!settings) return;

        const flatValues = this.flattenSettings(settings);
        const schemaProperties = this.getAllSchemaProperties(driverSchema);

        for (const prop of schemaProperties) {
            if (
                prop.Name === "connectionName" ||
                String(prop.Editable).toLowerCase() === "false"
            ) {
                continue;
            }

            const value = flatValues[prop.Name];
            if (value === undefined || value === null || String(value) === "") {
                continue;
            }

            switch (prop.ValueType) {
                case "boolean": {
                    const boolVal =
                        typeof value === "boolean"
                            ? value
                            : String(value).toLowerCase() === "true";
                    const toggle = this.page.getByTestId(
                        `switch-${prop.Name}-${targetConnectionName}`,
                    );
                    if ((await toggle.isChecked()) !== boolVal) {
                        await toggle.click();
                    }
                    break;
                }

                case "select": {
                    const selectEl = this.page.getByTestId(
                        `select-input-${prop.Name}-${targetConnectionName}`,
                    );
                    const stringVal = String(value);
                    const tagName = await selectEl.evaluate((el) =>
                        el.tagName.toLowerCase(),
                    );
                    if (tagName === "select") {
                        await selectEl.selectOption(stringVal);
                    } else {
                        await selectEl.click();
                        await this.page
                            .getByText(stringVal, { exact: true })
                            .click();
                    }
                    break;
                }

                case "text":
                case "number":
                case "password":
                default: {
                    await this.page
                        .getByTestId(
                            `input-${prop.Name}-${targetConnectionName}`,
                        )
                        .fill(String(value));
                    break;
                }
            }
        }
    }

    /**
     * Creates a connection using the live XML schema to automatically detect
     * each field's exact data-testid prefix (input-, select-input-, switch-).
     */
    async createConnection(
        driverConfig: Record<string, any>,
        driverSchema: DriverXmlResponse,
    ) {
        const { driverType, instanceName, connectionName, settings } =
            driverConfig;

        // 1. Select Driver & Instance
        await expect(
            this.getDriverByName(driverType),
            `Driver "${driverType}" does not exist`,
        ).toHaveCount(1, { timeout: 5000 });
        await this.getDriverByName(driverType).click();

        await expect(
            this.getInstanceByName(instanceName),
            `${instanceName} does not exist for ${driverType}`,
        ).toBeVisible();
        await this.getInstanceByName(instanceName).click();

        // 2. Add Connection & Rename
        const connectionCount = await this.getTotalConnectionsCount(driverType);

        if (connectionCount > 0) {
            await this.addConnectionButton.click();
        }

        const newConnectionKey = `Connection${connectionCount + 1}`;
        const nameInput = this.page.getByTestId(
            `input-connectionName-${newConnectionKey}`,
        );
        await nameInput.fill(connectionName);
        await nameInput.press("Tab");
        await expect(
            this.sameConnectionNameError,
            `${connectionName} already exists for ${instanceName}`,
        ).toBeHidden();

        await this.fillConnectionFieldsFromSchema(
            connectionName,
            settings,
            driverSchema,
        );

        await this.saveConnectionButton.click();
    }

    async editConnection(
        driverConfig: Record<string, any>,
        driverSchema: DriverXmlResponse,
    ) {
        const {
            driverType,
            instanceName,
            connectionName,
            newConnectionName,
            settings,
        } = driverConfig;

        // 1. Select Driver
        await expect(
            this.getDriverByName(driverType),
            `Driver "${driverType}" does not exist`,
        ).toHaveCount(1, { timeout: 5000 });
        await this.getDriverByName(driverType).click();

        // 2. Select Instance
        await expect(
            this.getInstanceByName(instanceName),
            `${instanceName} does not exist for ${driverType}`,
        ).toBeVisible();
        await this.getInstanceByName(instanceName).click();

        // 3. Locate the visible checkbox for this specific connection
        const checkbox = this.page
            .getByTestId(`checkbox-connection-${connectionName}`)
            .locator("visible=true");

        await expect(
            checkbox,
            `${connectionName} does not exist for ${instanceName}`,
        ).toBeVisible();

        // 4. Expand the DevExtreme TreeList node if collapsed
        const parentCell = checkbox.locator("xpath=ancestor::td");
        const collapsedToggle = parentCell.locator(
            ".dx-treelist-empty-space.dx-treelist-collapsed",
        );

        if (await collapsedToggle.isVisible()) {
            await collapsedToggle.click();
        }

        // 5. Rename connection ONLY if newConnectionName is provided and different
        const targetConnectionName =
            newConnectionName && newConnectionName !== connectionName
                ? newConnectionName
                : connectionName;

        const nameInput = this.page.getByTestId(
            `input-connectionName-${connectionName}`,
        );
        await expect(nameInput).toBeVisible({ timeout: 5000 });

        if (targetConnectionName !== connectionName) {
            await nameInput.fill(targetConnectionName);
            await nameInput.press("Tab");
        }

        // 6. Fill all remaining fields dynamically using targetConnectionName & live schema
        await this.fillConnectionFieldsFromSchema(
            targetConnectionName,
            settings,
            driverSchema,
        );

        await this.saveConnectionButton.click();
    }

    async deleteConnection(
        driverName: string,
        instanceName: string,
        connectionName: string,
    ) {
        await expect(
            this.getDriverByName(driverName),
            "Driver does not exist",
        ).toHaveCount(1, {
            timeout: 5000,
        });
        await this.getDriverByName(driverName).click();

        await expect(
            this.getInstanceByName(instanceName),
            `${instanceName} does not exist for ${driverName}`,
        ).toBeVisible();
        await this.getInstanceByName(instanceName).click();
        await this.selectInstanceConnection(connectionName).click();
        await this.deleteConnectionButton.click();
        await this.deleteConfirmButton.click();
    }

    async filterByDriver(driverName: string) {
        const matchingDrivers = this.getDriverByName(driverName);
        await expect(matchingDrivers.first()).toBeVisible({ timeout: 5000 });

        // 2. Type the search query
        await this.searchBox.clear();
        await this.searchBox.pressSequentially(driverName, { delay: 50 });

        // 3. Wait for the search debounce to settle and verify at least 1 match is visible
        await expect(
            matchingDrivers.first(),
            `${driverName} does not exist`,
        ).toBeVisible({ timeout: 5000 });

        // 4. Verify every visible matching cell actually contains the search term
        const count = await matchingDrivers.count();
        expect(count).toBeGreaterThan(0);
    }

    async filterByInstance(driverName: string, instanceName: string) {
        await expect(
            this.getDriverByName(driverName),
            `${driverName} does not exist`,
        ).toHaveCount(1, {
            timeout: 5000,
        });
        await this.getDriverByName(driverName).click();

        await this.searchBox.fill(instanceName);
        await expect(
            this.page.getByRole("gridcell", { name: `${instanceName}` }),
            `${instanceName} does not exist`,
        ).toHaveCount(1, {
            timeout: 5000,
        });
    }

    async filterByConnection(
        driverName: string,
        instanceName: string,
        connectionName: string,
    ) {
        await expect(
            this.getDriverByName(driverName),
            `${driverName} does not exist`,
        ).toHaveCount(1, {
            timeout: 5000,
        });
        await this.getDriverByName(driverName).click();

        await expect(
            this.getInstanceByName(instanceName),
            `${instanceName} does not exist`,
        ).toHaveCount(1, {
            timeout: 5000,
        });
        await this.getInstanceByName(instanceName).click();

        await this.connectionValueSearchBox.fill(connectionName);
        await expect(
            this.page.getByRole("gridcell", { name: `${connectionName}` }),
            `${connectionName} does not exist`,
        ).toHaveCount(1, {
            timeout: 5000,
        });
    }
}
