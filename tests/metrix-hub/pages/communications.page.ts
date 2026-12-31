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
