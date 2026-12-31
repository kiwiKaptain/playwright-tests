import { Page, Locator, expect } from "@playwright/test";
import {
    DriverXmlResponse,
    XmlDriverProperty,
} from "../types/driverXmlResponse";

export class CommonPage {
    protected readonly page: Page;
    protected readonly gatewaysTab: Locator;
    protected readonly addConnectionButton: Locator;
    protected readonly saveConnectionButton: Locator;
    protected readonly deleteConnectionButton: Locator;
    protected readonly deleteConfirmButton: Locator;
    protected readonly sameConnectionNameError: Locator;

    constructor(page: Page) {
        this.page = page;
        this.gatewaysTab = page.getByText("Gateways");
        this.addConnectionButton = page.getByTestId("btn-add-connection");
        this.saveConnectionButton = page.getByTestId("btn-save");
        this.deleteConnectionButton = page.getByTestId("btn-delete-connection");
        this.deleteConfirmButton = page.getByTestId("delete-confirm-confirm");
        this.sameConnectionNameError = page.getByTestId(
            "same-connection-name-error",
        );
    }

    protected getGridCellByName(name: string): Locator {
        return this.page.getByRole("gridcell", { name, exact: true });
    }

    protected selectCheckboxByName(name: string): Locator {
        return this.page.getByTestId(`checkbox-connection-${name}`);
    }

    async getTotalConnectionsCount(gatewayType?: string): Promise<number> {
        const pattern = gatewayType
            ? new RegExp(`Total Connections\\s+(\\d+)\\s+${gatewayType}`, "i")
            : /Total Connections\s+(\d+)/i;

        const locator = this.page.getByText(pattern);
        await expect(locator).toBeVisible();

        const text = await locator.innerText();
        const match = text.match(/\d+/);

        return match ? Number(match[0]) : 0;
    }

    toArray<T>(item?: T | T[]): T[] {
        if (!item) return [];
        return Array.isArray(item) ? item : [item];
    }

    getAllSchemaProperties(
        xmlSchema: any,
    ): XmlDriverProperty[] {
        const collectFromGroup = (group: any): XmlDriverProperty[] => {
            if (!group) return [];
            const directProps = this.toArray<XmlDriverProperty>(group.Property);
            const nestedProps = this.toArray<any>(group.Group).flatMap(
                collectFromGroup,
            );
            return [...directProps, ...nestedProps];
        };

        const rootSection =
            xmlSchema?.GatewayVariableSection ?? xmlSchema?.DriverSection;

        return this.toArray(rootSection?.Group).flatMap(collectFromGroup);
    }

    flattenSettings(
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
        config: Record<string, any>,
        driverSchema: DriverXmlResponse,
    ) {
        const isGateway = Boolean(config.gatewayType);
        const typeName = isGateway ? config.gatewayType : config.driverType;
        const entityLabel = isGateway ? "Gateway" : "Driver";
        const { instanceName, connectionName, settings } = config;

        if (!typeName) {
            throw new Error(
                "Config must include either 'driverType' or 'gatewayType'.",
            );
        }

        const typeCell = this.getGridCellByName(typeName);
        await expect(
            typeCell,
            `${entityLabel} "${typeName}" does not exist`,
        ).toHaveCount(1, { timeout: 5000 });
        await typeCell.click();

        const instanceCell = this.getGridCellByName(instanceName);
        await expect(
            instanceCell,
            `${instanceName} does not exist for ${typeName}`,
        ).toBeVisible();
        await instanceCell.click();

        const connectionCount = await this.getTotalConnectionsCount(typeName);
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
        await this.gatewaysTab.click();
    }

    async editConnection(
        config: Record<string, any>,
        driverSchema: DriverXmlResponse,
    ) {
        const isGateway = Boolean(config.gatewayType);
        const typeName = isGateway ? config.gatewayType : config.driverType;
        const entityLabel = isGateway ? "Gateway" : "Driver";
        const { instanceName, connectionName, newConnectionName, settings } =
            config;

        if (!typeName) {
            throw new Error(
                "Config must include either 'driverType' or 'gatewayType'.",
            );
        }

        const typeCell = this.getGridCellByName(typeName);
        await expect(
            typeCell,
            `${entityLabel} "${typeName}" does not exist`,
        ).toHaveCount(1, { timeout: 5000 });
        await typeCell.click();

        const instanceCell = this.getGridCellByName(instanceName);
        await expect(
            instanceCell,
            `${instanceName} does not exist for ${typeName}`,
        ).toBeVisible();
        await instanceCell.click();

        const checkbox = this.selectCheckboxByName(connectionName);
        await expect(
            checkbox,
            `${connectionName} does not exist for ${instanceName}`,
        ).toBeVisible();

        const parentCell = checkbox.locator("xpath=ancestor::td");
        const collapsedToggle = parentCell.locator(
            ".dx-treelist-empty-space.dx-treelist-collapsed",
        );

        if (await collapsedToggle.isVisible()) {
            await collapsedToggle.click();
        }

        const targetConnectionName =
            newConnectionName && newConnectionName !== connectionName
                ? newConnectionName
                : connectionName;
        const nameInput = this.page.getByTestId(
            `input-connectionName-${connectionName}`,
        );
        await expect(nameInput).toBeEnabled();

        if (targetConnectionName !== connectionName) {
            await nameInput.fill(targetConnectionName);
            await nameInput.press("Tab");
        }

        await this.fillConnectionFieldsFromSchema(
            targetConnectionName,
            settings,
            driverSchema,
        );

        await this.saveConnectionButton.click();
        await this.gatewaysTab.click();
    }

    async deleteConnection(
        typeName: string,
        instanceName: string,
        connectionName: string,
    ) {
        const typeCell = this.getGridCellByName(typeName);
        await expect(typeCell, `${typeCell} does not exist`).toHaveCount(1, {
            timeout: 5000,
        });
        await typeCell.click();

        const instanceCell = this.getGridCellByName(instanceName);
        await expect(
            instanceCell,
            `${instanceName} does not exist for ${typeName}`,
        ).toBeVisible();
        await instanceCell.click();

        const connectionCell = this.selectCheckboxByName(connectionName);
        await expect(
            connectionCell,
            `${connectionName} checkbox does not exist for ${instanceName}`,
        ).toBeVisible();
        await connectionCell.click();
        await this.deleteConnectionButton.click();
        await this.deleteConfirmButton.click();
    }

    async selectAssetNode(assetPath: string, treeTestId: string) {
        const segments = assetPath
            .split("/")
            .map((s) => s.trim())
            .filter(Boolean);
        const treeRoot = this.page.getByTestId(treeTestId);
        let currentScope: Locator = treeRoot;

        for (let i = 0; i < segments.length; i++) {
            const segment = segments[i];
            const nodeLabel = currentScope
                .getByText(segment, { exact: true })
                .first();

            await expect(
                nodeLabel,
                `Asset node "${segment}" not found in path "${assetPath}"`,
            ).toBeVisible();
            await nodeLabel.click();

            if (i < segments.length - 1) {
                currentScope = nodeLabel.locator(
                    'xpath=ancestor::*[@role="treeitem"][1]',
                );
            }
        }

        await expect(
            this.page.getByText(`Selected Asset: ${assetPath}`, {
                exact: true,
            }),
        ).toBeVisible();

        return;
    }
}
