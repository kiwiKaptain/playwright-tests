import { Locator, Page } from "@playwright/test";

export class HeaderPage {
    private readonly page;
    private readonly userButton: Locator;
    private readonly logoutButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.userButton = page.getByTestId("btn-user-menu");
        this.logoutButton = page.getByTestId("btn-logout");
    }

    async logout() {
        await this.userButton.click();
        await this.logoutButton.click();
    }
}
