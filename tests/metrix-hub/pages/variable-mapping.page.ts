import { expect, Locator, Page } from "@playwright/test";
import { CommonPage } from "./common.page";
import { AssetVariable } from "../types/asset-variable";

export type TriggerConfig =
    | {
          triggerType?: "EDGE";
          triggerCondition?: "RISING_EDGE" | "FALLING_EDGE";
          triggerVariable?: AssetVariable;
      }
    | {
          triggerType: "LEVEL";
          triggerCondition?: "TRUE" | "FALSE";
          triggerVariable?: AssetVariable;
      };

export type TransferModeConfig =
    | {
          mode: "cyclic";
          cyclicIntervalMs?: number;
      }
    | {
          mode: "on-change";
      }
    | ({
          mode: "trigger";
      } & TriggerConfig);

export interface EditVariableMappingOptions {
    newMappingName?: string;
    description?: string;
    source?: AssetVariable;
    target?: AssetVariable;
    transferConfig?: TransferModeConfig;
    mappingStatus?: boolean;
}

export class VariableMappingPage extends CommonPage {
    protected readonly page;
    private readonly variableMappingTab;

    private readonly mappingCreationFailedAlert;
    private readonly mappingStatusUpdatedAlert;

    private readonly addTagMappingButton;
    private readonly mappingNameInput;
    private readonly descriptionInput;

    private readonly sourceVariableBrowse;
    private readonly targetVariableBrowse;
    private readonly variableBrowserCancel;
    private readonly variableBrowserUseSelected;

    private readonly cyclicModeRadio;
    private readonly onChangeModeRadio;
    private readonly triggerModeRadio;

    private readonly cycleIntervalInput;
    private readonly triggerTypeSelect;
    private readonly triggerConditionSelect;
    private readonly triggerVariableBrowse;

    private readonly enableMappingCheckbox;
    private readonly cancelMappingButton;
    private readonly saveMappingButton;

    constructor(page: Page) {
        super(page);
        this.page = page;

        this.variableMappingTab = page.getByText("Variable Mapping");
        this.mappingCreationFailedAlert = page.getByText(
            "Failed to create mapping:",
        );
        this.mappingStatusUpdatedAlert = page.getByText('Mapping "');

        this.mappingNameInput = page.getByTestId("input-mapping-name");
        this.descriptionInput = page.getByTestId("input-mapping-description");
        this.addTagMappingButton = page.getByTestId("btn-add-tag-mapping");

        this.sourceVariableBrowse = page.getByTestId("btn-browse-source-tag");
        this.variableBrowserUseSelected = page.getByTestId(
            "btn-variable-browser-use-selected",
        );
        this.variableBrowserCancel = page.getByTestId(
            "btn-variable-browser-cancel",
        );
        this.targetVariableBrowse = page.getByTestId("btn-browse-target-tag");

        this.cyclicModeRadio = page.getByTestId("radio-transfer-mode-cyclic");
        this.onChangeModeRadio = page.getByTestId(
            "radio-transfer-mode-on-change",
        );
        this.triggerModeRadio = page.getByTestId("radio-transfer-mode-trigger");

        this.cycleIntervalInput = page.getByTestId("input-cyclic-interval-ms");
        this.triggerTypeSelect = page.getByTestId("select-trigger-type");
        this.triggerConditionSelect = page.getByTestId(
            "select-trigger-edge-condition",
        );
        this.triggerVariableBrowse = page.getByTestId("btn-browse-trigger-tag");

        this.enableMappingCheckbox = page.getByTestId(
            "checkbox-mapping-enabled",
        );
        this.cancelMappingButton = page.getByTestId("btn-cancel-tag-mapping");
        this.saveMappingButton = page.getByTestId("btn-save-tag-mapping");
    }

    private getStatusToggle(mappingName: string): Locator {
        return this.page.getByTestId(
            `btn-toggle-mapping-status-${mappingName}`,
        );
    }

    private getEditMappingButton(mappingName: string): Locator {
        return this.page.getByTestId(`btn-edit-mapping-${mappingName}`);
    }

    private getDeleteMappingButton(mappingName: string): Locator {
        return this.page.getByTestId(`btn-delete-mapping-${mappingName}`);
    }

    private getVariableByName(variableName: string): Locator {
        return this.page.getByText(`${variableName}`, { exact: true });
    }

    private getEditVariableByName(variableName: string): Locator {
        return this.page
            .getByTestId("grid-variable-browser-variables")
            .getByText(`${variableName}`, {
                exact: true,
            });
    }

    private getTransferMode(transferMode: string): Locator {
        return this.page.getByTestId(`radio-transfer-mode-${transferMode}`);
    }

    private getDuplicateMappingAlert(existingMappingName?: string) {
        const expectedText = existingMappingName
            ? `This Source and Target pair is already mapped in "${existingMappingName}"`
            : "This Source and Target pair is already mapped in";

        return this.page.getByRole("alert").filter({ hasText: expectedText });
    }

    private async selectVariableFromBrowser(
        browseButton: Locator,
        variable: AssetVariable,
    ) {
        await expect(browseButton).toBeVisible();
        await browseButton.click();
        await this.selectAssetNode(
            variable.assetPath,
            "tree-variable-browser-assets",
        );

        this.getEditVariableByName(
            `${variable.assetPath}/${variable.variableName}`,
        ).click();
        await this.variableBrowserUseSelected.click();
    }

    async gotoVariableMapping() {
        await this.variableMappingTab.click();
    }

    async addVariableMapping(
        mappingName: string,
        source: AssetVariable,
        target: AssetVariable,
        transferConfig: TransferModeConfig,
        mappingStatus: boolean = true,
        description?: string,
    ) {
        await this.addTagMappingButton.click();
        await this.mappingNameInput.fill(mappingName);

        if (description !== undefined) {
            await this.descriptionInput.fill(description);
        }

        await this.selectVariableFromBrowser(this.sourceVariableBrowse, source);
        await this.selectVariableFromBrowser(this.targetVariableBrowse, target);
        await this.getTransferMode(transferConfig.mode).click();

        if (transferConfig.mode === "cyclic") {
            if (transferConfig.cyclicIntervalMs !== undefined) {
                await expect(this.cycleIntervalInput).toBeVisible();
                await this.cycleIntervalInput.fill(
                    transferConfig.cyclicIntervalMs.toString(),
                );
            }
        } else if (transferConfig.mode === "trigger") {
            if (transferConfig.triggerType !== undefined) {
                await expect(this.triggerTypeSelect).toBeVisible();
                await this.triggerTypeSelect.selectOption(
                    transferConfig.triggerType,
                );
            }

            if (transferConfig.triggerCondition !== undefined) {
                const conditionSelect =
                    transferConfig.triggerType === "LEVEL"
                        ? this.triggerTypeSelect
                        : this.triggerConditionSelect;

                await expect(conditionSelect).toBeVisible();
                await conditionSelect.selectOption(
                    transferConfig.triggerCondition,
                );
            }

            if (transferConfig.triggerVariable !== undefined) {
                await this.selectVariableFromBrowser(
                    this.triggerVariableBrowse,
                    transferConfig.triggerVariable,
                );
            }
        }

        await this.enableMappingCheckbox.setChecked(mappingStatus);
        await this.saveMappingButton.click();

        const duplicateAlert = this.getDuplicateMappingAlert();
        let alertMessage: string | null = null;

        try {
            await duplicateAlert.waitFor({ state: "visible", timeout: 3000 });
            alertMessage = await duplicateAlert.textContent();
        } catch {}

        if (alertMessage) {
            await this.cancelMappingButton.click();
            throw new Error(`Test failed: ${alertMessage.trim()}`);
        }
    }

    async editMappingVariable(
        mappingName: string,
        updates: EditVariableMappingOptions,
    ) {
        await expect(
            this.getEditMappingButton(mappingName),
            `${mappingName} does not exist`,
        ).toBeVisible();
        await this.getEditMappingButton(mappingName).click();

        await this.mappingNameInput.fill(mappingName);

        if (updates.newMappingName !== undefined) {
            await this.mappingNameInput.fill(updates.newMappingName);
        }
        if (updates.description !== undefined) {
            await this.descriptionInput.fill(updates.description);
        }

        if (updates.source !== undefined) {
            await this.selectVariableFromBrowser(
                this.sourceVariableBrowse,
                updates.source,
            );
        }
        if (updates.target !== undefined) {
            await this.selectVariableFromBrowser(
                this.targetVariableBrowse,
                updates.target,
            );
        }

        if (updates.transferConfig !== undefined) {
            const { transferConfig } = updates;
            await this.getTransferMode(transferConfig.mode).click();

            if (transferConfig.mode === "cyclic") {
                if (transferConfig.cyclicIntervalMs !== undefined) {
                    await expect(this.cycleIntervalInput).toBeVisible();
                    await this.cycleIntervalInput.fill(
                        transferConfig.cyclicIntervalMs.toString(),
                    );
                }
            } else if (transferConfig.mode === "trigger") {
                if (transferConfig.triggerType !== undefined) {
                    await expect(this.triggerTypeSelect).toBeVisible();
                    await this.triggerTypeSelect.selectOption(
                        transferConfig.triggerType,
                    );
                }

                if (transferConfig.triggerCondition !== undefined) {
                    const conditionSelect =
                        transferConfig.triggerType === "LEVEL"
                            ? this.triggerTypeSelect
                            : this.triggerConditionSelect;

                    await expect(conditionSelect).toBeVisible();
                    await conditionSelect.selectOption(
                        transferConfig.triggerCondition,
                    );
                }

                if (transferConfig.triggerVariable !== undefined) {
                    await this.selectVariableFromBrowser(
                        this.triggerVariableBrowse,
                        transferConfig.triggerVariable,
                    );
                }
            }
        }

        if (updates.mappingStatus !== undefined) {
            await this.enableMappingCheckbox.setChecked(updates.mappingStatus);
        }

        await this.saveMappingButton.click();

        const duplicateAlert = this.getDuplicateMappingAlert();
        let alertMessage: string | null = null;

        try {
            await duplicateAlert.waitFor({ state: "visible", timeout: 3000 });
            alertMessage = await duplicateAlert.textContent();
        } catch {}

        if (alertMessage) {
            await this.cancelMappingButton.click();
            throw new Error(`Test failed: ${alertMessage.trim()}`);
        }
    }

    async changeMappingStatus(mappingName: string, mappingStatus: boolean) {
        const toggleBtn = this.getStatusToggle(mappingName);
        await expect(
            toggleBtn,
            `Toggle button for "${mappingName}" not visible`,
        ).toBeVisible();

        const title = await toggleBtn.getAttribute("title");
        const isCurrentlyEnabled = title?.startsWith("Enabled") ?? false;

        if (isCurrentlyEnabled !== mappingStatus) {
            await toggleBtn.click();

            const expectedTitlePrefix = mappingStatus ? "Enabled" : "Disabled";
            await expect(toggleBtn).toHaveAttribute(
                "title",
                new RegExp(`^${expectedTitlePrefix}`),
            );
        }

        await expect(
            this.mappingStatusUpdatedAlert,
            `Status already set to ${mappingStatus}`,
        ).toBeVisible();
    }

    async deleteMapping(mappingName: string) {
        const deleteMappingButton = this.getDeleteMappingButton(mappingName);

        await expect(
            deleteMappingButton,
            `${mappingName} does not exist`,
        ).toBeVisible();
        await deleteMappingButton.click();

        await expect(
            this.deleteConfirmButton,
            `${mappingName} does not exist`,
        ).toBeVisible();
        await this.deleteConfirmButton.click();
    }
}
