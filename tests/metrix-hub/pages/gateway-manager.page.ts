import { expect, Locator, Page } from "@playwright/test";
import {
    DriverXmlResponse,
    XmlDriverProperty,
} from "../types/driverXmlResponse";
import { CommonPage } from "./common.page";

export interface AssetVariableMapping {
    assetPath: string;
    variables: string | string[];
}

export class GatewayManagerPage extends CommonPage {
    protected readonly page;

    private readonly duplicateInstanceAlert: Locator;
    private readonly instanceUpdateFailedAlert: Locator;
    private readonly instanceCreateSuccessAlert: Locator;
    private readonly instanceUpdateSuccessAlert: Locator;
    private readonly instanceDeleteSuccessAlert: Locator;
    private readonly variablesDeleteSuccess: Locator;
    private readonly gatewayManagerTab: Locator;
    private readonly instanceTab: Locator;
    private readonly connectionsTab: Locator;
    private readonly variableMappingsTab: Locator;
    private readonly addInstanceButton: Locator;
    private readonly editInstanceButton: Locator;
    private readonly deleteInstanceButton: Locator;
    private readonly saveInstanceButton: Locator;
    private readonly cancelInstanceButton: Locator;
    private readonly deleteDialog: Locator;
    private readonly columnInstanceName: Locator;
    private readonly instanceConnectionName: Locator;
    private readonly addGatewayVariables: Locator;
    private readonly selectAllGatewayVariablesCheckbox: Locator;
    private readonly selectAllAssetVariablesCheckbox: Locator;
    private readonly addSelectedStagedVariables: Locator;
    private readonly saveStagedVariables: Locator;
    private readonly updateGatewayVariable: Locator;
    private readonly cancelUpdateGatewayVariable: Locator;
    private readonly deleteGatewayVariables: Locator;

    constructor(page: Page) {
        super(page);
        this.page = page;

        this.duplicateInstanceAlert = page.getByText(
            "Instance name already exists",
        );
        this.instanceUpdateFailedAlert = page.getByText(
            "Failed to update instance",
        );
        this.instanceCreateSuccessAlert = page.getByText(
            "Instance created successfully",
        );
        this.instanceUpdateSuccessAlert = page.getByText(
            "Instance updated successfully",
        );
        this.instanceDeleteSuccessAlert = page.getByText(
            "Instance deleted successfully",
        );
        this.variablesDeleteSuccess = page.getByText("variables deleted");
        this.gatewayManagerTab = page.getByText("Gateway Manager");
        this.instanceTab = page.getByText("Instance", { exact: true });
        this.connectionsTab = page.getByRole("list").getByText("Connections");
        this.variableMappingsTab = page
            .getByRole("list")
            .getByText("Mapping Variables");
        this.addInstanceButton = page.getByRole("button", {
            name: "+ Add Instance",
        });
        this.editInstanceButton = page.getByTitle("Edit selected instance");
        this.deleteInstanceButton = page.getByTitle("Delete selected instance");
        this.columnInstanceName = page.getByRole("textbox", {
            name: "Column Instance Name",
        });
        this.instanceConnectionName = page.getByTestId("input-connectionName");
        this.saveInstanceButton = page.getByRole("link", { name: "Save" });
        this.cancelInstanceButton = page.getByRole("link", { name: "Cancel" });
        this.deleteDialog = page.getByTestId("delete-confirm-title");
        this.addGatewayVariables = page.getByTestId(
            "btn-add-gateway-variables",
        );
        this.selectAllGatewayVariablesCheckbox = page
            .getByTestId("grid-gateway-variables")
            .getByTestId("checkbox-select-all");
        this.selectAllAssetVariablesCheckbox = page
            .getByTestId("grid-gateway-asset-variables")
            .getByTestId("checkbox-select-all");
        this.addSelectedStagedVariables = page.getByTestId(
            "btn-add-selected-staged",
        );
        this.saveStagedVariables = page.getByTestId(
            "btn-save-staged-variables",
        );
        this.updateGatewayVariable = page.getByTestId(
            "btn-save-gateway-variable",
        );
        this.cancelUpdateGatewayVariable = page.getByTestId(
            "btn-cancel-gateway-variable",
        );
        this.deleteGatewayVariables = page.getByTestId(
            "btn-delete-gateway-variables",
        );
    }

    private getGatewayByName(gatewayType: string): Locator {
        return this.page.getByRole("gridcell", { name: gatewayType });
    }

    private selectGatewayInstance(instanceName: string): Locator {
        return this.page.getByTestId(`checkbox-instance-${instanceName}`);
    }

    private getVariableEditButton(variableName: string): Locator {
        return this.page.getByTestId(`btn-edit-mapping-${variableName}`);
    }

    private getGatewayAssetNode(assetName: string): Locator {
        return this.page
            .getByTestId("tree-gateway-asset-nodes")
            .getByText(`${assetName}`, { exact: true });
    }

    private configureVariablesByConnection(connectionName: string): Locator {
        return this.page.getByTestId(
            `btn-configure-variables-${connectionName}`,
        );
    }

    private getMappingVariableCheckbox(
        assetName: string,
        variableName: string,
    ) {
        return this.page.getByTestId(`checkbox-${assetName}-${variableName}`);
    }

    private getGatewayAssetVariableCheckbox(
        assetPath: string,
        variableName: string,
    ) {
        return this.page
            .getByTestId("grid-gateway-asset-variables")
            .getByTestId(`checkbox-${assetPath}-${variableName}`);
    }

    async fillConnectionFieldsForGatewayFromSchema(
        targetVariableName: string,
        settings: Record<string, any> | undefined,
        driverSchema: DriverXmlResponse,
    ) {
        if (!settings) return;

        const flatValues = this.flattenSettings(settings);
        const schemaProperties = this.getAllSchemaProperties(driverSchema);

        const metadataKeys = new Set([
            "gatewayType",
            "instanceName",
            "connectionName",
            "assetPath",
            "variableName",
        ]);
        const validSchemaNames = new Set(schemaProperties.map((p) => p.Name));

        for (const key of Object.keys(flatValues)) {
            if (!metadataKeys.has(key) && !validSchemaNames.has(key)) {
                throw new Error(
                    `Field "${key}" does not exist in schema for "${targetVariableName}". Valid fields: ${[...validSchemaNames].join(", ")}`,
                );
            }
        }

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
                        `switch-gateway-var-${prop.Name}`,
                    );
                    if ((await toggle.isChecked()) !== boolVal) {
                        await toggle.click();
                    }
                    break;
                }

                case "select": {
                    const selectEl = this.page.getByTestId(
                        `select-gateway-var-${prop.Name}`,
                    );
                    const stringVal = String(value);

                    await expect(
                        selectEl,
                        `Dropdown for "${prop.Name}" (${prop.Label}) is not visible`,
                    ).toBeVisible();
                    await expect(
                        selectEl,
                        `Dropdown for "${prop.Name}" (${prop.Label}) is disabled`,
                    ).toBeEnabled();

                    const allowedOptions = this.toArray(
                        prop.Options?.Option,
                    ).map((o: any) => o.Value);
                    if (
                        allowedOptions.length > 0 &&
                        !allowedOptions.includes(stringVal)
                    ) {
                        throw new Error(
                            `Invalid option "${stringVal}" for "${prop.Name}". Allowed values: ${allowedOptions.join(" | ")}`,
                        );
                    }

                    const tagName = await selectEl.evaluate((el) =>
                        el.tagName.toLowerCase(),
                    );
                    if (tagName === "select") {
                        await selectEl.selectOption(stringVal);
                    } else {
                        await selectEl.click();
                        const optionItem = this.page.getByText(stringVal, {
                            exact: true,
                        });
                        await expect(
                            optionItem,
                            `Option "${stringVal}" not found in dropdown "${prop.Name}"`,
                        ).toBeVisible();
                        await optionItem.click();
                    }
                    break;
                }

                case "text":
                case "number":
                case "password":
                default: {
                    const inputEl = this.page.getByTestId(
                        `input-gateway-var-${prop.Name}`,
                    );

                    await expect(
                        inputEl,
                        `Input field for "${prop.Name}" (${prop.Label}) is not visible`,
                    ).toBeVisible();
                    await expect(
                        inputEl,
                        `Input field for "${prop.Name}" (${prop.Label}) is disabled`,
                    ).toBeEnabled();

                    await inputEl.fill(String(value));
                    await expect(
                        inputEl,
                        `Input field "${prop.Name}" did not accept value "${value}"`,
                    ).toHaveValue(String(value));
                    break;
                }
            }
        }
    }

    async gotoGateway() {
        await this.gatewayManagerTab.click();
    }

    async createInstance(
        gatewayType: string,
        instanceName: string,
    ) {
        await expect(
            this.getGatewayByName(gatewayType),
            `${gatewayType} does not exist`,
        ).toHaveCount(1, {
            timeout: 5000,
        });
        await this.getGatewayByName(gatewayType).click();

        await expect(
            this.addInstanceButton,
            `Add button is not visible`,
        ).toBeEnabled();
        await this.addInstanceButton.click();

        await expect(
            this.columnInstanceName,
            `Textbox is not visible`,
        ).toBeVisible();
        await this.columnInstanceName.fill(instanceName);
        await this.saveInstanceButton.click();
        await this.gatewaysTab.click();

        await expect(
            this.duplicateInstanceAlert,
            `${instanceName} for ${gatewayType} already exists.`,
        ).toBeHidden();
    }

    async editInstance(
        gatewayType: string,
        instanceName: string,
        newInstanceName: string,
    ) {
        await expect(
            this.getGatewayByName(gatewayType),
            `${gatewayType} does not exist`,
        ).toHaveCount(1, {
            timeout: 5000,
        });
        await this.getGatewayByName(gatewayType).click();

        await expect(
            this.selectGatewayInstance(instanceName),
            `${instanceName} does not exist for ${gatewayType}`,
        ).toBeVisible();
        await this.selectGatewayInstance(instanceName).click();

        await expect(
            this.editInstanceButton,
            `Edit button is not enabled`,
        ).toBeVisible();
        await this.editInstanceButton.click();

        await this.page.waitForTimeout(500);
        await this.columnInstanceName.fill(newInstanceName);
        await this.saveInstanceButton.click();
        await this.gatewaysTab.click();

        await expect(
            this.instanceUpdateFailedAlert,
            `${instanceName} for ${gatewayType} already exists.`,
        ).toBeHidden();
    }

    async deleteInstance(gatewayType: string, instanceName: string) {
        await expect(
            this.getGatewayByName(gatewayType),
            `${gatewayType} does not exist`,
        ).toHaveCount(1, {
            timeout: 5000,
        });
        await this.getGatewayByName(gatewayType).click();

        await expect(
            this.selectGatewayInstance(instanceName),
            `${instanceName} does not exist for ${gatewayType}`,
        ).toBeVisible();
        await this.selectGatewayInstance(instanceName).click();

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

        await expect(
            this.instanceDeleteSuccessAlert,
            `Unable to delete ${instanceName} for ${gatewayType}.`,
        ).toBeVisible();
    }

    async addMappingVariable(
        gatewayType: string,
        instanceName: string,
        connectionName: string,
        assetPath: string,
        variableNames: string | string[],
    ): Promise<void>;

    async addMappingVariable(
        gatewayType: string,
        instanceName: string,
        connectionName: string,
        mappings: AssetVariableMapping[],
    ): Promise<void>;

    async addMappingVariable(
        gatewayType: string,
        instanceName: string,
        connectionName: string,
        assetPathOrMappings: string | AssetVariableMapping[],
        variableNames?: string | string[],
    ): Promise<void> {
        await expect(
            this.getGridCellByName(gatewayType),
            `${gatewayType} not present.`,
        ).toBeVisible();
        await this.getGridCellByName(gatewayType).click();

        await expect(
            this.getGridCellByName(instanceName),
            `${instanceName} not present.`,
        ).toBeVisible();
        await this.getGridCellByName(instanceName).click();

        await expect(
            this.configureVariablesByConnection(connectionName),
            `${connectionName} not present.`,
        ).toBeVisible();
        await this.configureVariablesByConnection(connectionName).click();

        await expect(
            this.addGatewayVariables,
            `Browser Variables button not enabled`,
        ).toBeEnabled();
        await this.addGatewayVariables.click();

        const mappings: AssetVariableMapping[] = Array.isArray(
            assetPathOrMappings,
        )
            ? assetPathOrMappings
            : [{ assetPath: assetPathOrMappings, variables: variableNames! }];

        for (const { assetPath, variables } of mappings) {
            await this.selectAssetNode(assetPath, "tree-gateway-asset-nodes");

            const variableList = Array.isArray(variables)
                ? variables
                : [variables];

            for (const variableName of variableList) {
                const variableCheckbox = this.getGatewayAssetVariableCheckbox(
                    assetPath,
                    variableName,
                );
                await expect(
                    variableCheckbox,
                    `Variable checkbox for "${variableName}" under "${assetPath}" not visible`,
                ).toBeVisible();
                await variableCheckbox.click();
            }

            await expect(
                this.addSelectedStagedVariables,
                `Browser Variables button not enabled`,
            ).toBeEnabled();
            await this.addSelectedStagedVariables.click();
        }

        await expect(
            this.saveStagedVariables,
            `Browser Variables button not enabled`,
        ).toBeEnabled();
        await this.saveStagedVariables.click();
    }

    async addAllMappingVariables(
        gatewayType: string,
        instanceName: string,
        connectionName: string,
        assetPaths: string | string[],
    ) {
        await expect(
            this.getGridCellByName(gatewayType),
            `${gatewayType} not present.`,
        ).toBeVisible();
        await this.getGridCellByName(gatewayType).click();

        await expect(
            this.getGridCellByName(instanceName),
            `${instanceName} not present.`,
        ).toBeVisible();
        await this.getGridCellByName(instanceName).click();

        await expect(
            this.configureVariablesByConnection(connectionName),
            `${connectionName} not present.`,
        ).toBeVisible();
        await this.configureVariablesByConnection(connectionName).click();

        await expect(
            this.addGatewayVariables,
            `Browser Variables button not enabled`,
        ).toBeEnabled();
        await this.addGatewayVariables.click();

        const paths = Array.isArray(assetPaths) ? assetPaths : [assetPaths];

        for (const assetPath of paths) {
            await this.selectAssetNode(assetPath, "tree-gateway-asset-nodes");

            await expect(
                this.selectAllAssetVariablesCheckbox,
                `Select All checkbox not enabled for asset path "${assetPath}"`,
            ).toBeEnabled();
            await this.selectAllAssetVariablesCheckbox.click();

            await expect(
                this.addSelectedStagedVariables,
                `Browser Variables button not enabled`,
            ).toBeEnabled();
            await this.addSelectedStagedVariables.click();
        }

        await expect(
            this.saveStagedVariables,
            `Browser Variables button not enabled`,
        ).toBeEnabled();
        await this.saveStagedVariables.click();
    }

    async deleteMappingVariables(
        gatewayType: string,
        instanceName: string,
        connectionName: string,
        assetPath: string,
        variableNames: string | string[],
    ): Promise<void>;

    async deleteMappingVariables(
        gatewayType: string,
        instanceName: string,
        connectionName: string,
        mappings: AssetVariableMapping[],
    ): Promise<void>;

    async deleteMappingVariables(
        gatewayType: string,
        instanceName: string,
        connectionName: string,
        assetPathOrMappings: string | AssetVariableMapping[],
        variableNames?: string | string[],
    ): Promise<void> {
        await expect(
            this.getGridCellByName(gatewayType),
            `${gatewayType} not present.`,
        ).toBeVisible();
        await this.getGridCellByName(gatewayType).click();

        await expect(
            this.getGridCellByName(instanceName),
            `${instanceName} not present.`,
        ).toBeVisible();
        await this.getGridCellByName(instanceName).click();

        await expect(
            this.configureVariablesByConnection(connectionName),
            `${connectionName} not present.`,
        ).toBeVisible();
        await this.configureVariablesByConnection(connectionName).click();

        const mappings: AssetVariableMapping[] = Array.isArray(
            assetPathOrMappings,
        )
            ? assetPathOrMappings
            : [{ assetPath: assetPathOrMappings, variables: variableNames! }];

        for (const { assetPath, variables } of mappings) {
            const variableList = Array.isArray(variables)
                ? variables
                : [variables];

            for (const variableName of variableList) {
                const variableCheckbox = this.getMappingVariableCheckbox(
                    assetPath,
                    variableName,
                );
                await expect(
                    variableCheckbox,
                    `Variable checkbox for "${variableName}" under "${assetPath}" not visible`,
                ).toBeVisible();
                await variableCheckbox.click();
            }
        }

        await expect(
            this.deleteGatewayVariables,
            `Browser Variables button not enabled`,
        ).toBeEnabled();
        await this.deleteGatewayVariables.click();

        await expect(
            this.deleteConfirmButton,
            `Browser Variables button not enabled`,
        ).toBeEnabled();
        await this.deleteConfirmButton.click();

        await expect(
            this.variablesDeleteSuccess,
            "Variables could not be deleted",
        ).toBeVisible();
    }

    async editMappingVariable(
        gatewayConfig: Record<string, any>,
        gatewaySchema: DriverXmlResponse,
    ): Promise<void> {
        const {
            gatewayType,
            instanceName,
            connectionName,
            assetPath,
            variableName,
            varSettings,
        } = gatewayConfig;

        await expect(
            this.getGridCellByName(gatewayType),
            `${gatewayType} not present.`,
        ).toBeVisible();
        await this.getGridCellByName(gatewayType).click();

        await expect(
            this.getGridCellByName(instanceName),
            `${instanceName} not present.`,
        ).toBeVisible();
        await this.getGridCellByName(instanceName).click();

        await expect(
            this.configureVariablesByConnection(connectionName),
            `${connectionName} not present.`,
        ).toBeVisible();
        await this.configureVariablesByConnection(connectionName).click();

        await expect(
            this.getVariableEditButton(`${assetPath}/${variableName}`),
            `${variableName} does not exist`,
        ).toBeVisible();
        await this.getVariableEditButton(
            `${assetPath}/${variableName}`,
        ).click();

        await this.fillConnectionFieldsForGatewayFromSchema(
            variableName,
            gatewayConfig,
            gatewaySchema,
        );

        await expect(
            this.updateGatewayVariable,
            `Browser Variables button not enabled`,
        ).toBeEnabled();
        await this.updateGatewayVariable.click();
    }

    async deleteAllMappingVariables(
        gatewayType: string,
        instanceName: string,
        connectionName: string,
    ) {
        await expect(
            this.getGridCellByName(gatewayType),
            `${gatewayType} not present.`,
        ).toBeVisible();
        await this.getGridCellByName(gatewayType).click();

        await expect(
            this.getGridCellByName(instanceName),
            `${instanceName} not present.`,
        ).toBeVisible();
        await this.getGridCellByName(instanceName).click();

        await expect(
            this.configureVariablesByConnection(connectionName),
            `${connectionName} not present.`,
        ).toBeVisible();
        await this.configureVariablesByConnection(connectionName).click();

        await expect(
            this.selectAllGatewayVariablesCheckbox,
            `Browser Variables button not enabled`,
        ).toBeEnabled();
        await this.selectAllGatewayVariablesCheckbox.click();

        await expect(
            this.deleteGatewayVariables,
            `Browser Variables button not enabled`,
        ).toBeEnabled();
        await this.deleteGatewayVariables.click();

        await expect(
            this.deleteConfirmButton,
            `Browser Variables button not enabled`,
        ).toBeEnabled();
        await this.deleteConfirmButton.click();

        await expect(
            this.variablesDeleteSuccess,
            "Variables could not be deleted",
        ).toBeVisible();
    }
}
