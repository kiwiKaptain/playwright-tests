import { Locator, Page } from "@playwright/test";
import { loginLocators } from "../locators/login.locators";

export class LoginPage {
    private readonly page;

    private readonly usernameInput: Locator;
    private readonly passwordInput: Locator;
    private readonly passwordToggle: Locator;
    private readonly loginButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.usernameInput = page.getByTestId("input-login-username");
        this.passwordInput = page.getByTestId("input-login-password");
        this.passwordToggle = page.getByTestId("btn-toggle-login-password");
        this.loginButton = page.getByTestId("btn-login-submit");
    }

    async goto() {
        await this.page.goto("/");
    }

    async login(username: string, password: string) {
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }
}
