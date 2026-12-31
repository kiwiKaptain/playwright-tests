import { test, expect } from "@playwright/test";
import { TEST_DATA } from "../../testData";
import {
  setActionsProperties,
  setActionsToNone,
  setAppearance,
  setLayoutAndSpacing,
  setRunTimeFilter,
  setTitleProperties,

  verifyActionNone,
  verifyLinkDashboardAction,
} from "../../CommonHelperFunctions/commonPropertiesHelpers";
import {
  login,
  ensureDashboardExists,
  openEditorAndClearCanvas,
  goToHomeAndVerify,
  switchToAdvancedMode,
  turnDarkMode,
} from "../../CommonHelperFunctions/commonDashboardSetupHelpers";
import {
  getDroppedWidgetByUuid,
  resizeWidget,
} from "../../CommonHelperFunctions/commonWidgetSetupHelpers";
import { dragAndDropWidget } from "../../CommonHelperFunctions/commonDragDropHelpers";
import { ProgressBarLocators } from "../../Locators/progressBarSpecificLocators";

const dashboardName =
  TEST_DATA.dashboards.dashboardNameForWidgetPropertiesTesting;
const WIDGETS = { PROGRESSBAR: "mi-progress-bar" } as const;

test.describe("DARK MODE - PROPERTIES - PROGRESS BAR Widget", () => {
  test.beforeEach(async ({ page }) => {
    test.setTimeout(120000);
    await login(page);
    const dashboardCard = await ensureDashboardExists(page, dashboardName);
    await openEditorAndClearCanvas(page, dashboardCard);

    // Drop a single Progress Bar widget on the canvas
    await dragAndDropWidget(page, WIDGETS.PROGRESSBAR);

    const droppedWidget = await getDroppedWidgetByUuid(
      page,
      WIDGETS.PROGRESSBAR,
    );
    await droppedWidget.waitFor({ state: "visible", timeout: 10000 });

    // Resize widget
    const resizeHandle = droppedWidget.locator(".ui-resizable-se");
    await resizeHandle.waitFor({ state: "visible", timeout: 10000 });
    await resizeWidget(page, droppedWidget, resizeHandle, 150, 150);

    // Switch Property Mode to Advanced
    await switchToAdvancedMode(page);

    // Switch to Dark Mode
    await turnDarkMode(page);
  });

  test.afterEach(async ({ page }) => {
    await goToHomeAndVerify(page, dashboardName);
  });

  test("1. User can change LAYOUT & SPACING properties in Dark Mode for Progress Bar widget", async ({
    page,
  }) => {
    const widget = await getDroppedWidgetByUuid(page, WIDGETS.PROGRESSBAR);

    await setLayoutAndSpacing(page, "2", "3", "4", "5");

    await page.locator("label").filter({ hasText: "Viewer" }).click();
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const content = widget.locator(".grid-stack-item-content");
    await expect(content).toHaveCSS("padding-top", "2px");
    await expect(content).toHaveCSS("padding-right", "3px");
    await expect(content).toHaveCSS("padding-bottom", "4px");
    await expect(content).toHaveCSS("padding-left", "5px");
  });

  test("2. User can change APPEARANCE & BATCH TIME FILTER properties in Dark Mode for Progress Bar widget", async ({
    page,
  }) => {
    await setAppearance(page, "rgb(229, 214, 73)");
    await setRunTimeFilter(page);

    // Switch to Viewer
    await page.locator("label").filter({ hasText: "Viewer" }).click();

    // Save
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const targetWidget = await getDroppedWidgetByUuid(
      page,
      WIDGETS.PROGRESSBAR,
    );

    // Verify background color - look for the container with the background
    const bgContainer = targetWidget.locator(".mi-progress-bar-container");

    // Wait for the container to be visible
    await bgContainer.waitFor({ state: "visible" });

    // Check the background color
    await expect(bgContainer).toHaveCSS("background-color", "rgb(229, 214, 73)");

    // Verify runtime filter is visible
    const runtimeFilter = targetWidget.locator('[title="Filter"]');
    await expect(runtimeFilter).toBeVisible();
  });

  test("3. User can change TITLE properties in Dark Mode for Progress Bar widget", async ({
    page,
  }) => {
    await setTitleProperties(
      page,
      "Test Title",
      "rgb(36, 32, 232)",
      "24",
      "500",
      "bottom",
      "right",
    );

    // Switch to Viewer
    await page.locator("label").filter({ hasText: "Viewer" }).click();

    // Save
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const targetWidget = await getDroppedWidgetByUuid(
      page,
      WIDGETS.PROGRESSBAR,
    );

    // Verify Progress Bar Container
    const bgContainer = targetWidget.locator(".mi-progress-bar-container");

    try {
      await expect(bgContainer).toBeVisible();
    } catch (error) {
      throw new Error(`Progress Bar container is not visible: ${error}`);
    }

    // ============ VERIFY TITLE PROPERTIES ============

    const title = bgContainer.locator(".mi-progress-bar-title");

    // Verify title visibility
    try {
      await expect(title).toBeVisible();
    } catch (error) {
      throw new Error(`Title is not visible: ${error}`);
    }

    // Verify title text
    try {
      await expect(title).toHaveText("Test Title");
    } catch (error) {
      throw new Error(`Title text verification failed: ${error}`);
    }

    // Verify title color
    try {
      await expect(title).toHaveCSS("color", "rgb(36, 32, 232)");
    } catch (error) {
      throw new Error(`Title color verification failed: ${error}`);
    }

    // Verify font size
    try {
      await expect(title).toHaveCSS("font-size", "24px");
    } catch (error) {
      throw new Error(`Title font size verification failed: ${error}`);
    }

    // Verify font weight
    try {
      await expect(title).toHaveCSS("font-weight", "500");
    } catch (error) {
      throw new Error(`Title font weight verification failed: ${error}`);
    }

    // Verify vertical alignment (Bottom)
    try {
      await expect(bgContainer).toHaveCSS(
        "--dx-progress-bar-title-bottom",
        /.+/,
      );
    } catch (error) {
      throw new Error(
        `Title vertical alignment (Bottom) verification failed: ${error}`,
      );
    }

    // Verify horizontal alignment (Right)
    try {
      await expect(bgContainer).toHaveCSS(
        "--dx-progress-bar-title-right",
        /.+/,
      );
    } catch (error) {
      throw new Error(
        `Title horizontal alignment (Right) verification failed: ${error}`,
      );
    }

    console.log("Progress Bar title properties verified successfully.");
  });

  test("4. User can change ROTATE TEXT properties in Dark Mode for Progress Bar widget", async ({
    page,
  }) => {
    await setTitleProperties(
      page,
      "Test Title",
      "rgb(36, 32, 232)",
      "24",
      "500",
      "bottom",
      "right",
    );

    // Set Title Rotate Text
    await ProgressBarLocators.titleRotateTextLabel(page).click();
    await ProgressBarLocators.titleRotateTextInput(page).fill("180");
    await ProgressBarLocators.titleRotateTextInput(page).press("Enter");

    // Switch to Viewer
    await page.locator("label").filter({ hasText: "Viewer" }).click();

    // Save
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const targetWidget = await getDroppedWidgetByUuid(
      page,
      WIDGETS.PROGRESSBAR,
    );

    // Verify Progress Bar Container
    const bgContainer = targetWidget.locator(".mi-progress-bar-container");
    await expect(bgContainer).toBeVisible();

    // ============ VERIFY ROTATED TEXT by 180 deg PROPERTIES ============

    // Verify title rotation (180 degrees)
    try {
      await expect(bgContainer).toHaveCSS(
        "--dx-progress-bar-title-transform",
        "rotate(180deg)",
      );
    } catch (error) {
      throw new Error(
        `Progress Bar title rotation (180 degrees) verification failed: ${error}`,
      );
    }

    console.log("Progress Bar title rotation verified successfully.");
  });

  test("5. User can change VALUE INDICATOR properties in Dark Mode for Progress Bar widget", async ({
    page,
  }) => {
    // Set Minimum Value
    await ProgressBarLocators.minLabel(page).click();
    await ProgressBarLocators.minInput(page).fill("10");
    await ProgressBarLocators.minInput(page).press("Enter");

    // Set Maximum Value
    await ProgressBarLocators.maxLabel(page).click();
    await ProgressBarLocators.maxInput(page).fill("150");
    await ProgressBarLocators.maxInput(page).press("Enter");

    // Set Current Value
    await ProgressBarLocators.valueLabel(page).click();
    await ProgressBarLocators.valueInput(page).fill("45");
    await ProgressBarLocators.valueInput(page).press("Enter");

    // Set Unit
    await ProgressBarLocators.unitLabel(page).click();
    await ProgressBarLocators.unitInput(page).fill("$");
    await ProgressBarLocators.unitInput(page).press("Enter");

    // Set Font Size
    await ProgressBarLocators.fontSizeLabel(page).click();
    await ProgressBarLocators.fontSizeInput(page).fill("24");
    await ProgressBarLocators.fontSizeInput(page).press("Enter");

    // Set Text Color
    await ProgressBarLocators.textColorLabel(page).click();
    await ProgressBarLocators.textColorInput(page).fill("rgb(245, 105, 105)");
    await ProgressBarLocators.textColorInput(page).press("Enter");

    // Switch to Viewer
    await page.locator("label").filter({ hasText: "Viewer" }).click();

    // Save
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const targetWidget = await getDroppedWidgetByUuid(
      page,
      WIDGETS.PROGRESSBAR,
    );

    // Verify Progress Bar Container
    const bgContainer = targetWidget.locator(".mi-progress-bar-container");
    await expect(bgContainer).toBeVisible();

    // ============================================================
    // VERIFY VALUE INDICATOR PROPERTIES
    // ============================================================

    const progressBar = bgContainer.locator("#mi-progress-bar");
    const progressStatus = progressBar.locator(".dx-progressbar-status");

    // Verify Minimum Value
    try {
      await expect(progressBar).toHaveAttribute("aria-valuemin", "10");
    } catch (error) {
      throw new Error(`Minimum value verification failed: ${error}`);
    }

    // Verify Maximum Value
    try {
      await expect(progressBar).toHaveAttribute("aria-valuemax", "150");
    } catch (error) {
      throw new Error(`Maximum value verification failed: ${error}`);
    }

    // Verify Current Value
    try {
      await expect(progressBar).toHaveAttribute("aria-valuenow", "45");
    } catch (error) {
      throw new Error(`Current value verification failed: ${error}`);
    }

    // Verify Unit
    try {
      await expect(progressStatus).toHaveText("25$");
    } catch (error) {
      throw new Error(`Value indicator unit verification failed: ${error}`);
    }

    console.log(
      "Progress Bar Value Indicator properties verified successfully.",
    );
  });

  test("6. User can change GENERAL properties in Dark Mode for Progress Bar widget", async ({
    page,
  }) => {
    // Set Hint
    await ProgressBarLocators.hintLabel(page).click();
    await ProgressBarLocators.hintInput(page).fill("test hint");
    await ProgressBarLocators.hintInput(page).press("Enter");

    // Enable Show Status Badge
    await ProgressBarLocators.showStatusBadgeLabel(page).click();

    // Enable Gradient Setting
    await ProgressBarLocators.gradientSettingLabel(page).click();
    await ProgressBarLocators.gradientSettingInput(page).click();

    // Set Height
    await ProgressBarLocators.heightLabel(page).click();
    await ProgressBarLocators.heightInput(page).fill("24");
    await ProgressBarLocators.heightInput(page).press("Enter");

    // Set Horizontal Alignment to Right
    await ProgressBarLocators.horizontalAlignmentLabel(page).click();
    await ProgressBarLocators.horizontalAlignmentRight(page).click();

    // Set Vertical Alignment to Bottom
    await ProgressBarLocators.verticalAlignmentLabel(page).click();
    await ProgressBarLocators.verticalAlignmentBottom(page).click();

    // Switch to Viewer
    await page.locator("label").filter({ hasText: "Viewer" }).click();

    // Save
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const targetWidget = await getDroppedWidgetByUuid(
      page,
      WIDGETS.PROGRESSBAR,
    );

    // ============================================================
    // VERIFY GENERAL PROPERTIES
    // ============================================================

    const bgContainer = targetWidget.locator(".mi-progress-bar-container");
    const progressBar = bgContainer.locator("#mi-progress-bar");
    const progressStatus = progressBar.locator(".dx-progressbar-status");
    const progressRange = progressBar.locator(".dx-progressbar-range");

    // Verify Progress Bar Container
    await expect(bgContainer).toBeVisible();

    // Verify Hint
    try {
      await expect(progressBar).toHaveAttribute("title", "test hint");
    } catch (error) {
      throw new Error(`Progress Bar hint verification failed: ${error}`);
    }

    // Verify Height
    try {
      const height = await bgContainer.evaluate((element) =>
        getComputedStyle(element)
          .getPropertyValue("--dx-progress-bar-height")
          .trim(),
      );

      expect(height).toBe("24px");
    } catch (error) {
      throw new Error(`Progress Bar height verification failed: ${error}`);
    }

    // Verify Minimum Value
    try {
      await expect(progressBar).toHaveAttribute("aria-valuemin", "0");
    } catch (error) {
      throw new Error(`Progress Bar minimum value verification failed: ${error}`);
    }

    // Verify Maximum Value
    try {
      await expect(progressBar).toHaveAttribute("aria-valuemax", "100");
    } catch (error) {
      throw new Error(`Progress Bar maximum value verification failed: ${error}`);
    }

    // Verify Current Value
    try {
      await expect(progressBar).toHaveAttribute("aria-valuenow", "50");
    } catch (error) {
      throw new Error(`Progress Bar current value verification failed: ${error}`);
    }

    // Verify Status Text
    try {
      await expect(progressStatus).toHaveText("50%");
    } catch (error) {
      throw new Error(`Progress Bar status text verification failed: ${error}`);
    }

    // Verify Progress Range Width
    try {
      await expect(progressRange).toHaveAttribute("style", /width:\s*50%/);
    } catch (error) {
      throw new Error(`Progress Bar range width verification failed: ${error}`);
    }

    console.log("Progress Bar General properties verified successfully.");
  });

  test("7. User can change BAR TRACK COLOUR, BAR BORDER RADIUS properties in Dark Mode for Progress Bar widget", async ({
    page,
  }) => {
    // Set Bar Track Colour
    await ProgressBarLocators.barBackgroundColorLabel(page).click();
    await ProgressBarLocators.barBackgroundColorInput(page).fill(
      "rgba(245, 78, 78, 0.15)",
    );
    await ProgressBarLocators.barBackgroundColorInput(page).press("Enter");

    // Set Bar Border Radius
    await ProgressBarLocators.borderRadiusLabel(page).click();
    await ProgressBarLocators.borderRadiusInput(page).fill("12");
    await ProgressBarLocators.borderRadiusInput(page).press("Enter");

    // Switch to Viewer
    await page.locator("label").filter({ hasText: "Viewer" }).click();

    // Save
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const targetWidget = await getDroppedWidgetByUuid(
      page,
      WIDGETS.PROGRESSBAR,
    );

    const bgContainer = targetWidget.locator(".mi-progress-bar-container");
    const progressBar = bgContainer.locator("#mi-progress-bar");
    const progressTrack = progressBar.locator(".dx-progressbar-container");

    await expect(bgContainer).toBeVisible();

    // ============================================================
    // VERIFY BAR TRACK COLOUR AND BORDER RADIUS
    // ============================================================

    // Verify Bar Track Colour
    try {
      await expect(progressTrack).toHaveCSS(
        "background-color",
        "rgba(245, 78, 78, 0.15)",
      );
    } catch (error) {
      throw new Error(`Progress Bar track colour verification failed: ${error}`);
    }

    // Verify Bar Border Radius
    try {
      await expect(progressTrack).toHaveCSS("border-radius", "12px");
    } catch (error) {
      throw new Error(`Progress Bar border radius verification failed: ${error}`);
    }

    console.log(
      "Progress Bar Bar Track Colour and Border Radius properties verified successfully.",
    );
  });

  test("8. User can change Link Dashboard via ACTIONS properties in Dark Mode for Progress Bar widget", async ({
    page,
  }) => {
    await setActionsProperties(
      page,
      TEST_DATA.dashboards.dashboardNameForActionPropertyTesting,
    );

    await verifyLinkDashboardAction(page, WIDGETS.PROGRESSBAR);
  });

  test("9. User can set the action type to NONE in Dark Mode for Progress Bar widget", async ({
    page,
  }) => {
    await setActionsToNone(page);

    await verifyActionNone(page, WIDGETS.PROGRESSBAR);
  });
});
