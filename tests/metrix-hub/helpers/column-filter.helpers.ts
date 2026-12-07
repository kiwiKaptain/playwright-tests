import { Locator, Page } from "@playwright/test";

export const columnFilter = (page: Page, columnName: String): Locator => {
    return page.getByRole("textbox", {
        name: "Filter cell",
        description: `Column ${columnName}`,
        exact: true
    });
};
