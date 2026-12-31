import { expect, Locator, Page } from "@playwright/test";
import { columnFilter } from "../helpers/column-filter.helpers";
import { VariablePayload } from "../types/variable-config";

type VariableInput = string | { variableName: string };

type ColumnField =
    | "variableName"
    | "instanceName"
    | "connectionName"
    | "objectType"
    | "dataType"
    | "address"
    | "priority";

export class AssetsPage {
    private readonly page;

    private readonly assetsTab: Locator;
    private readonly rootNodeAssets: Locator;

    private readonly addNodeButton: Locator;
    private readonly addNodeConfirmButton: Locator;
    private readonly editNodeButton: Locator;
    private readonly editNodeConfirmButton: Locator;
    private readonly deleteNodeButton: Locator;
    private readonly deleteConfirmButton: Locator;
    private readonly cancelButton: Locator;

    private readonly nodeAddedSuccess: Locator;
    private readonly nodeEditedSuccess: Locator;
    private readonly nodeDeletedSuccess: Locator;

    private readonly variableEditedSuccess: Locator;
    private readonly variableManuallyCopiedSuccess: Locator;
    private readonly variableCopiedSuccess: Locator;
    private readonly variableDeletedSuccess: Locator;
    private readonly multiVariableDeletedSuccess: Locator;

    private readonly nodeInput: Locator;

    private readonly addVariableButton: Locator;
    private readonly editVariableButton: Locator;
    private readonly saveVariableButton: Locator;
    private readonly updateVariableButton: Locator;
    private readonly deleteVariableButton: Locator;
    private readonly duplicateVariableButton: Locator;

    private readonly importVariableButton: Locator;
    private readonly fileInput: Locator;
    private readonly uploadButton: Locator;
    private readonly doneButton: Locator;

    private readonly targetRow: Locator;
    private readonly inlineInput: Locator;
    private readonly updateButton: Locator;
    private readonly originalRow: Locator;

    private readonly copyButton: Locator;
    private readonly copiedRow: Locator;

    private readonly toBeDeleted: Locator;
    private readonly deleteButton: Locator;
    private readonly popupDeleteButton: Locator;

    private readonly variableNameInput: Locator;
    private readonly groupNameInput: Locator;
    private readonly instanceNameSelect: Locator;
    private readonly connectionNameSelect: Locator;
    private readonly sourceTypeSelect: Locator;
    private readonly schemaNameSelect: Locator;
    private readonly tableNameSelect: Locator;
    private readonly procedureSelect: Locator;
    private readonly customQueryInput: Locator;
    private readonly queryTypeSelect: Locator;
    private readonly tagNameColumnSelect: Locator;
    private readonly tagKeySelect: Locator;
    private readonly tagValueColumnSelect: Locator;
    private readonly timestampColumnSelect: Locator;
    private readonly timestampFormatSelect: Locator;
    private readonly customTimestampFormatSelect: Locator;
    private readonly timestampTimeZoneSelect: Locator;

    private readonly driverNameInput: Locator;
    private readonly objectTypeSelect: Locator;
    private readonly addressInput: Locator;
    private readonly prioritySelect: Locator;
    private readonly writableSelect: Locator;
    private readonly dataTypeSelect: Locator;
    private readonly inputMin: Locator;
    private readonly inputMax: Locator;
    private readonly outputMin: Locator;
    private readonly outputMax: Locator;
    private readonly decimalPointsInput: Locator;
    private readonly historianType: Locator;
    private readonly historianTime: Locator;

    private readonly variableNameColumn: Locator;
    private readonly instanceNameColumn: Locator;
    private readonly connectionNameColumn: Locator;
    private readonly objectTypeColumn: Locator;
    private readonly dataTypeColumn: Locator;
    private readonly addressColumn: Locator;
    private readonly priorityColumn: Locator;

    private readonly noVarData: Locator;

    constructor(page: Page) {
        this.page = page;
        this.assetsTab = page.getByText("Assets");
        this.rootNodeAssets = page
            .getByRole("button", { name: "preferences" })
            .first();
        this.nodeInput = page.getByRole("textbox", {
            name: "Enter node name",
        });
        this.addNodeButton = page.getByRole("button", { name: " Add" });
        this.addNodeConfirmButton = page.getByRole("button", {
            name: "Add Node",
        });
        this.editNodeButton = page.getByRole("button", { name: " Edit" });
        this.editNodeConfirmButton = page.getByRole("button", {
            name: "Save Changes",
        });
        this.deleteNodeButton = page.getByRole("button", { name: " Delete" });
        this.deleteConfirmButton = page.getByTestId("delete-confirm-confirm");
        this.cancelButton = page.getByRole("button", { name: "Cancel" });

        this.addVariableButton = page.getByTestId("variable-add-btn");
        this.editVariableButton = page.getByTestId("variable-edit-btn");
        this.saveVariableButton = page.getByRole("button", { name: "Save" });
        this.deleteVariableButton = page.getByTestId("variable-delete-btn");
        this.duplicateVariableButton = page.getByTestId(
            "variable-duplicate-btn",
        );

        this.nodeAddedSuccess = page.getByText("Node added successfully!");
        this.nodeEditedSuccess = page.getByText("Node renamed successfully!");
        this.nodeDeletedSuccess = page.getByText("Node deleted successfully!");

        this.variableEditedSuccess = page.getByText(
            "Variable updated successfully",
        );
        this.variableManuallyCopiedSuccess = page.getByText(
            "1 variable(s) copied — press",
        );
        this.variableCopiedSuccess = page.getByText("variable(s) duplicated");
        this.variableDeletedSuccess = page.getByText(
            "Variable deleted successfully",
        );
        this.multiVariableDeletedSuccess = page.getByText(
            "variables deleted successfully",
        );

        this.importVariableButton = this.page
            .getByTitle("Import Variables")
            .locator("button");
        this.fileInput = this.page.getByLabel("Choose Excel File");
        this.uploadButton = this.page.getByRole("button", { name: "Upload" });
        this.doneButton = this.page.getByRole("button", { name: "Done" });
        this.targetRow = this.page.locator("div").filter({ hasText: /^Var1$/ });
        this.inlineInput = this.page
            .getByRole("gridcell", { name: "Var1" })
            .getByPlaceholder("Enter value...");
        this.updateButton = this.page.getByRole("button", { name: "Update" });

        this.originalRow = this.page
            .getByRole("row", {
                name: "Select row Var1Test Modbus_instance1 Connection1 Holding Registers INT 1 Normal",
            })
            .getByLabel("Select row");
        this.copyButton = this.page.getByTestId("variable-duplicate-btn");
        this.copiedRow = this.page
            .getByRole("row", { name: "Select row Var1Test_copy" })
            .getByLabel("Select row");

        this.toBeDeleted = this.page
            .getByRole("row", {
                name: "Select row Var1Test_copy Modbus_instance1 Connection1 Holding Registers INT 1 Normal",
            })
            .getByLabel("Select row");
        this.deleteButton = this.page.getByTestId("variable-delete-btn");
        this.popupDeleteButton = this.page.getByRole("button", {
            name: "Delete",
        });

        this.variableNameInput = this.page
            .getByRole("gridcell", { name: "newVar" })
            .getByPlaceholder("Enter value...");
        this.groupNameInput = this.page
            .getByRole("row", { name: /^Group Name\b/i })
            .getByPlaceholder("Enter value...");
        this.driverNameInput = this.page.getByTestId(
            "input-group_Configuration_driverName",
        );
        this.instanceNameSelect = this.page
            .getByRole("gridcell", { name: "Instance Name-Select" })
            .getByPlaceholder("Select...");
        this.connectionNameSelect = this.page
            .getByRole("row", { name: "Connection Name-Select" })
            .getByPlaceholder("Select...");
        this.sourceTypeSelect = this.page.getByTestId(
            "input-group_Configuration_sourceType",
        );
        this.schemaNameSelect = this.page
            .getByRole("gridcell", { name: "Schema Name-Select" })
            .getByPlaceholder("Select...");
        this.tableNameSelect = this.page
            .getByRole("gridcell", { name: "Table Name-Select" })
            .getByPlaceholder("Select...");
        this.procedureSelect = this.page
            .getByRole("gridcell", { name: "Procedure / Function-Select" })
            .getByPlaceholder("Select...");
        this.customQueryInput = this.page.locator("textarea");
        this.queryTypeSelect = this.page.getByTestId(
            "input-group_Configuration_query",
        );
        this.tagNameColumnSelect = this.page
            .getByRole("combobox", { name: "Select..." })
            .nth(3);
        this.tagKeySelect = this.page
            .getByRole("combobox", { name: "Select..." })
            .nth(4);
        this.tagValueColumnSelect = this.page
            .getByRole("combobox", { name: "Select..." })
            .nth(5);
        this.timestampColumnSelect = this.page.locator(
            ".dx-show-invalid-badge.dx-selectbox.dx-textbox.dx-texteditor.dx-dropdowneditor-button-visible.dx-editor-underlined.dx-texteditor-empty.dx-widget.dx-dropdowneditor.dx-dropdowneditor-field-clickable.dx-state-hover > .dx-dropdowneditor-input-wrapper > .dx-texteditor-container > .dx-texteditor-input-container > .dx-texteditor-input",
        );
        this.timestampFormatSelect = this.page.getByTestId(
            "input-group_Configuration_tag_timestamp_format",
        );
        this.customTimestampFormatSelect = this.page
            .getByRole("gridcell", { name: "Custom Timestamp Format-Text" })
            .getByPlaceholder("Enter value...");
        this.timestampTimeZoneSelect = this.page.getByTestId(
            "input-group_Configuration_tag_timestamp_timezone",
        );
        this.objectTypeSelect = this.page.getByTestId(
            "input-group_Configuration_objectName",
        );
        this.addressInput = this.page
            .getByRole("row", { name: "Address-Text" })
            .getByPlaceholder("Enter value...");
        this.prioritySelect = this.page.getByTestId(
            "input-group_Configuration_priority",
        );
        this.writableSelect = this.page.getByTestId(
            "input-group_Configuration_writable",
        );
        this.dataTypeSelect = this.page.getByTestId(
            "input-group_Configuration_dataType",
        );
        this.inputMin = this.page
            .getByRole("row", { name: "Input Min-Number" })
            .getByRole("spinbutton");
        this.inputMax = this.page
            .getByRole("row", { name: "Input Max-Number" })
            .getByRole("spinbutton");
        this.outputMin = this.page
            .getByRole("gridcell", { name: "Output Min-Number" })
            .getByRole("spinbutton");
        this.outputMax = this.page
            .getByRole("gridcell", { name: "Output Max-Number" })
            .getByRole("spinbutton");
        this.decimalPointsInput = this.page
            .getByRole("gridcell", { name: "Decimal Points-Number" })
            .getByRole("spinbutton");
        this.historianType = this.page.getByTestId(
            "input-group_Historian_historian",
        );
        this.historianTime = this.page
            .getByRole("gridcell", { name: "Time-Number" })
            .getByRole("spinbutton");
        this.updateVariableButton = this.page.getByRole("button", {
            name: "Update",
        });

        this.variableNameColumn = columnFilter(page, "Variable Name");
        this.instanceNameColumn = columnFilter(page, "Instance Name");
        this.connectionNameColumn = columnFilter(page, "Connection Name");
        this.objectTypeColumn = columnFilter(page, "Object Type");
        this.dataTypeColumn = columnFilter(page, "Data Type");
        this.addressColumn = columnFilter(page, "Address");
        this.priorityColumn = columnFilter(page, "Priority");

        this.noVarData = this.page.getByText("No data");
    }

    private getVariableInput(variableName: string): Locator {
        return this.page
            .getByRole("gridcell", { name: `${variableName}` })
            .getByPlaceholder("Enter value...");
    }

    private getNode(nodeName: string): Locator {
        return this.page.getByTestId("asset-tree-view").getByText(`${nodeName}`, { exact: true });
    }

    private getNodePreferences(nodeName: string): Locator {
        return this.page
            .getByRole("treeitem", { name: `${nodeName}`, exact: true })
            .getByLabel("preferences");
    }

    private getColumn(columnName: ColumnField): Locator {
        return this.page.getByTestId(`variable-filter-${columnName}`);
    }

    private getVariableCheckbox(variableName: string): Locator {
        return this.page.getByTestId(`variable-select-${variableName}`);
    }

    async gotoAssets() {
        await this.assetsTab.click();
    }

    async addNode(nodeName: string) {
        await this.rootNodeAssets.click();
        await this.addNodeButton.click();
        await this.nodeInput.fill(nodeName);
        await this.addNodeConfirmButton.click();

        try {
            await expect(
                this.nodeAddedSuccess.first(),
                `${nodeName} already present in tree`,
            ).toBeVisible({ timeout: 5000 });
        } catch (error) {
            if (await this.cancelButton.isVisible()) {
                await this.cancelButton.click();
            }
            throw error;
        }
    }

    async editNode(nodeName: string, newNodeName: string) {
        await this.getNodePreferences(nodeName).click();
        await this.editNodeButton.click();
        await this.nodeInput.fill(newNodeName);
        await this.editNodeConfirmButton.click();

        try {
            await expect(
                this.nodeEditedSuccess.first(),
                `${nodeName} already present in tree`,
            ).toBeVisible({ timeout: 5000 });
        } catch (error) {
            if (await this.cancelButton.isVisible()) {
                await this.cancelButton.click();
            }
            throw error;
        }
    }

    async deleteNode(nodeName: string) {
        await this.getNodePreferences(nodeName).click();
        await this.deleteNodeButton.click();
        await this.deleteConfirmButton.click();

        await expect(
            this.nodeDeletedSuccess.first(),
            `${nodeName} could not be deleted`,
        ).toBeVisible({ timeout: 5000 });
    }

    async addVariable(payload: VariablePayload) {
        const { nodeName, basicInfo, config, scaling, historian, description } =
            payload;

        await this.getNode(nodeName).click();
        await expect(
            this.noVarData,
            `No variables are present for ${nodeName}`,
        ).toBeHidden();
        await expect(
            this.addVariableButton,
            "Add button is not enabled",
        ).toBeEnabled();
        await this.addVariableButton.click();

        if (basicInfo.variableName) {
            await this.variableNameInput.fill(basicInfo.variableName);
        }
        if (basicInfo.groupName) {
            await this.groupNameInput.fill(basicInfo.groupName);
        }
        if (config.instanceName) {
            await this.instanceNameSelect.click();
            await this.page.getByText(config.instanceName, { exact: true });
        }
        if (config.connectionName) {
            await this.connectionNameSelect.click();
            await this.page.getByText(config.connectionName, { exact: true });
        }
        if (config.driverName === "modbus") {
            if (config.objectType) {
                await this.objectTypeSelect.click();
                await this.page.getByText(config.objectType, { exact: true });
            }
            if (config.address) await this.addressInput.fill(config.address);
            if (config.priority) {
                await this.prioritySelect.click();
                await this.page.getByText(config.priority, { exact: true });
            }
            if (config.dataType) {
                await this.dataTypeSelect.click();
                await this.page.getByText(config.dataType, { exact: true });
            }
          
            await this.writableSelect.click();
            await this.page.getByText(config.writable!, { exact: true });
        } else if (
            config.driverName === "mysql" ||
            config.driverName === "mssql"
        ) {
            if (config.driverName === "mssql" && config.schemaName) {
                await this.schemaNameSelect.selectOption(config.schemaName);
            }
            if (config.sourceType)
                await this.sourceTypeSelect.selectOption(config.sourceType);
            if (config.tableName)
                await this.tableNameSelect.selectOption(config.tableName);
            if (config.procedure)
                await this.procedureSelect.selectOption(config.procedure);
            if (config.customQuery)
                await this.customQueryInput.fill(config.customQuery);
            if (config.queryType)
                await this.queryTypeSelect.selectOption(config.queryType);
            if (config.tagNameColumn)
                await this.tagNameColumnSelect.fill(config.tagNameColumn);
            if (config.tagKey) await this.tagKeySelect.fill(config.tagKey);
            if (config.tagValueColumn)
                await this.tagValueColumnSelect.fill(config.tagValueColumn);
            if (config.timestampColumn)
                await this.timestampColumnSelect.fill(config.timestampColumn);

            if (config.timestampFormat) {
                await this.timestampFormatSelect.selectOption(
                    config.timestampFormat,
                );

                if (config.timestampFormat === "custom") {
                    await this.customTimestampFormatSelect.fill(
                        config.customTimestampFormat,
                    );
                }
            }

            if (config.timestampTimeZone) {
                await this.timestampTimeZoneSelect.selectOption(
                    config.timestampTimeZone,
                );
            }
            if (config.dataType) {
                await this.dataTypeSelect.selectOption(config.dataType);
            }
        }

        if (scaling) {
            await this.inputMin.fill(String(scaling.inputMin));
            await this.inputMax.fill(String(scaling.inputMax));
            await this.outputMin.fill(String(scaling.outputMin));
            await this.outputMax.fill(String(scaling.outputMax));
            await this.decimalPointsInput.fill(String(scaling.decimalPoints));
        }

        if (historian) {
            if (historian.type) {
                await this.historianType.click();
                await this.page.getByText(historian.type, { exact: true });
            }

            if (historian.time !== undefined) {
                await this.historianTime.fill(String(historian.time));
            }
        }

        await this.saveVariableButton.click();
    }

    async copyVariable(
        nodeName: string,
        variableNames: VariableInput | VariableInput[],
    ) {
        const rawList = Array.isArray(variableNames)
            ? variableNames
            : [variableNames];
        const targets: string[] = rawList.map((item) =>
            typeof item === "string" ? item : item.variableName,
        );

        const isBulk = targets.length > 1;
        await this.getNode(nodeName).click();

        const firstRow = this.page.locator("tr.dx-data-row").first();
        await expect(firstRow.or(this.noVarData)).toBeVisible({
            timeout: 5000,
        });
        await expect(
            this.noVarData,
            `No variables are present for ${nodeName}`,
        ).toBeHidden();

        const nameFilter = this.getColumn("variableName");
        for (const varName of targets) {
            await nameFilter.fill(varName);

            const checkbox = this.getVariableCheckbox(varName);
            await expect(
                checkbox,
                `${varName} does not exist in ${nodeName}`,
            ).toBeVisible({ timeout: 5000 });

            await checkbox.click();
        }
      
        await expect(
            this.copyButton,
            "Copy button is not enabled",
        ).toBeEnabled();
        await this.copyButton.click();

        for (const varName of targets) {
            const copiedName = `${varName}_copy`;
            await nameFilter.fill(copiedName);
            await expect(
                this.getVariableCheckbox(copiedName).first(),
                `Copied variable for ${varName} was not created`,
            ).toBeVisible({ timeout: 5000 });
        }
    }

    async editVariable(payload: VariablePayload) {
        const { nodeName, basicInfo, config, scaling, historian, description } =
            payload;

        await this.getNode(nodeName).click();

        await expect(
            this.noVarData,
            `No variables are present for ${nodeName}`,
        ).toBeHidden();

        await this.getColumn("variableName").fill(basicInfo.variableName);

        const checkbox = this.getVariableCheckbox(basicInfo.variableName);
        await expect(
            checkbox,
            `${basicInfo.variableName} does not exist in ${nodeName}`,
        ).toBeVisible({ timeout: 5000 });
        await checkbox.click();

        await expect(
            this.editVariableButton,
            "Edit button is not enabled",
        ).toBeEnabled();
        await this.editVariableButton.click();

        if (basicInfo.newVariableName) {
            await this.variableNameInput.fill(basicInfo.newVariableName);
        }
        if (basicInfo.groupName) {
            await this.groupNameInput.fill(basicInfo.groupName);
        }

        if (config.instanceName) {
            await this.instanceNameSelect.click();
            await this.page.getByText(config.instanceName, { exact: true });
        }
        if (config.connectionName) {
            await this.connectionNameSelect.click();
            await this.page.getByText(config.connectionName, { exact: true });
        }

        if (config.driverName === "modbus") {
            if (config.objectType) {
                await this.objectTypeSelect.click();
                await this.page.getByText(config.objectType, { exact: true });
            }
            if (config.address) await this.addressInput.fill(config.address);
            if (config.priority) {
                await this.prioritySelect.click();
                await this.page.getByText(config.priority, { exact: true });
            }
            if (config.dataType) {
                await this.dataTypeSelect.click();
                await this.page.getByText(config.dataType, { exact: true });
            }

            await this.writableSelect.click();
            await this.page.getByText(config.writable!, { exact: true });
        } else if (
            config.driverName === "mysql" ||
            config.driverName === "mssql"
        ) {
            if (config.driverName === "mssql" && config.schemaName) {
                await this.schemaNameSelect.selectOption(config.schemaName);
            }
            if (config.sourceType)
                await this.sourceTypeSelect.selectOption(config.sourceType);
            if (config.tableName)
                await this.tableNameSelect.selectOption(config.tableName);
            if (config.procedure)
                await this.procedureSelect.selectOption(config.procedure);
            if (config.customQuery)
                await this.customQueryInput.fill(config.customQuery);
            if (config.queryType)
                await this.queryTypeSelect.selectOption(config.queryType);
            if (config.tagNameColumn)
                await this.tagNameColumnSelect.fill(config.tagNameColumn);
            if (config.tagKey) await this.tagKeySelect.fill(config.tagKey);
            if (config.tagValueColumn)
                await this.tagValueColumnSelect.fill(config.tagValueColumn);
            if (config.timestampColumn)
                await this.timestampColumnSelect.fill(config.timestampColumn);

            if (config.timestampFormat) {
                await this.timestampFormatSelect.selectOption(
                    config.timestampFormat,
                );

                if (config.timestampFormat === "custom") {
                    await this.customTimestampFormatSelect.fill(
                        config.customTimestampFormat,
                    );
                }
            }

            if (config.timestampTimeZone) {
                await this.timestampTimeZoneSelect.selectOption(
                    config.timestampTimeZone,
                );
            }
            if (config.dataType) {
                await this.dataTypeSelect.selectOption(config.dataType);
            }
        }

        if (scaling) {
            await this.inputMin.fill(String(scaling.inputMin));
            await this.inputMax.fill(String(scaling.inputMax));
            await this.outputMin.fill(String(scaling.outputMin));
            await this.outputMax.fill(String(scaling.outputMax));
            await this.decimalPointsInput.fill(String(scaling.decimalPoints));
        }

        if (historian) {
            if (historian.type) {
                await this.historianType.click();
                await this.page.getByText(historian.type, { exact: true });
            }

            if (historian.time !== undefined) {
                await this.historianTime.fill(String(historian.time));
            }
        }

        await this.updateVariableButton.click();
    }

    async deleteVariable(nodeName: string, variableNames: string | string[]) {
        const isBulk = Array.isArray(variableNames) && variableNames.length > 1;
        const targets = Array.isArray(variableNames)
            ? variableNames
            : [variableNames];

        await this.getNode(nodeName).click();

        const firstRow = this.page.locator("tr.dx-data-row").first();
        await expect(firstRow.or(this.noVarData)).toBeVisible({
            timeout: 5000,
        });
        await expect(
            this.noVarData,
            `No variables are present for ${nodeName}`,
        ).toBeHidden();

        const nameFilter = this.getColumn("variableName");
        for (const varName of targets) {
            await nameFilter.fill(varName);

            const checkbox = this.getVariableCheckbox(varName);
            await expect(
                checkbox,
                `${varName} does not exist in ${nodeName}`,
            ).toBeVisible({ timeout: 5000 });

            await checkbox.click();
        }

        await expect(
            this.deleteVariableButton,
            "Delete button is not enabled",
        ).toBeEnabled();
        await this.deleteVariableButton.click();
        await this.deleteConfirmButton.click();

        const successToast = isBulk
            ? this.multiVariableDeletedSuccess.first()
            : this.variableDeletedSuccess.first();

        await expect(
            successToast,
            `${targets.join(", ")} could not be deleted`,
        ).toBeVisible({ timeout: 5000 });

        for (const varName of targets) {
            await nameFilter.fill(varName);
            await expect(
                this.getVariableCheckbox(varName),
                `${varName} still exists after deletion`,
            ).toBeHidden({ timeout: 5000 });
        }
    }

    async deleteMultipleVariables(nodeName: string, variableName: string) {}

    async importVariables() {
        await expect(
            this.importVariableButton,
            "The 'Import Variables' trigger button cannot be found on screen.",
        ).toBeVisible();
        await this.importVariableButton.click();
        await this.fileInput
            .setInputFiles("./tests/metrix-hub/assets/variable-template.xlsx");
        await this.uploadButton.click();
        await this.doneButton.click();
    }

    async verifyVariableImport() {
        await expect(
            this.targetRow,
            "Variable import failed: Row 'Var1' was not discovered in the datagrid view.",
        ).toBeVisible({ timeout: 10000 });
        await this.targetRow.dblclick();
        await expect(
            this.inlineInput,
            "Inline editing mode input wrapper did not trigger on grid cell double click.",
        ).toBeVisible();
        await this.inlineInput.click();
        await this.inlineInput.fill("Var1Test");
        await this.updateButton.click();
        await expect(
            this.page.getByRole("gridcell", { name: "Var1Test" }),
            "The variable did not successfully update its cell label display to 'Var1Test'.",
        ).toBeVisible();
    }

    async checkCopiedVariable() {
        await expect(
            this.copiedRow,
            "Copy action verification failure: 'Var1Test_copy' clone record item row was not instantiated.",
        ).toBeVisible({ timeout: 10000 });
        await this.copiedRow.click();
    }

    async filterByVariableName(variableName: string) {
        await this.variableNameColumn.fill(variableName);
        await this.page.waitForTimeout(1500);
    }

    async filterByInstanceName(instanceName: string) {
        await this.instanceNameColumn.fill(instanceName);
        await this.page.waitForTimeout(1500);
    }

    async filterByConnectionName(connectionName: string) {
        await this.connectionNameColumn.fill(connectionName);
        await this.page.waitForTimeout(1500);
    }

    async filterByObjectType(objectType: string) {
        await this.objectTypeColumn.fill(objectType);
        await this.page.waitForTimeout(1500);
    }

    async filterByDataType(dataType: string) {
        await this.dataTypeColumn.fill(dataType);
        await this.page.waitForTimeout(1500);
    }

    async filterByAddress(address: string) {
        await this.addressColumn.fill(address);
        await this.page.waitForTimeout(1500);
    }

    async filterByPriority(priority: string) {
        await this.priorityColumn.fill(priority);
        await this.page.waitForTimeout(1500);
    }
}
