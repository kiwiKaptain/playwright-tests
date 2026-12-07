import { expect, Locator, Page } from "@playwright/test";

export class AuditLogsPage {
    private readonly page;
    private readonly auditLogsTab: Locator;
    private readonly columnAction: Locator;
    private readonly columnDetails: Locator;

    constructor(page: Page) {
        this.page = page;

        this.auditLogsTab = page.getByText("Audit Logs", { exact: true });
        this.columnAction = page.getByRole("textbox", {
            name: "Filter cell",
            description: "Column Action",
            exact: true,
        });
        this.columnDetails = page.getByRole("textbox", {
            name: "Filter cell",
            description: "Column Details",
        });
    }

    async gotoAuditLogs() {
        await this.auditLogsTab.click();
        await expect(
            this.columnAction,
            "Action Column is not visible",
        ).toBeVisible({ timeout: 5000 });
    }

    async checkAuditEntry(action: string, detailsText: string | string[]) {
        if (!(await this.columnAction.isVisible())) {
            await this.gotoAuditLogs();
        }

        await this.columnAction.fill(action);

        const expectedParts = Array.isArray(detailsText)
            ? detailsText
            : [detailsText];
        await this.columnDetails.fill(expectedParts[0]);

        const matchingRow = this.page.locator("tr.dx-data-row").first();
        await expect(
            matchingRow,
            `Audit log entry not found for action "${action}" with details "${expectedParts.join(", ")}"`,
        ).toBeVisible({ timeout: 5000 });

        for (const part of expectedParts) {
            await expect(matchingRow).toContainText(part);
        }
    }
}
