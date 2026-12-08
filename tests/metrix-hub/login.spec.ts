import test, { expect } from "@playwright/test";
import { LoginPage } from "./pages/login.page";
import { getTestRow, readExcel } from "./utils/excelReader";

const authData = readExcel(
    "../workspace/tests/metrix-hub/assets/write_metrixhub_test_suite.xlsx",
    "MetrixHub Test Cases",
);

test.describe("Authentication", () => {
    test("TC-AUTH-001: Successful Login with Valid Credentials", async ({
        page,
    }) => {
        const tc = getTestRow(authData.rows, "TC-AUTH-001");
        const loginPage = new LoginPage(page);
      
        await loginPage.goto();
        await loginPage.login(tc.params.username, tc.params.password);
        await expect(page).not.toHaveURL(/\/login/);
    });
});
