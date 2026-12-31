import { test, expect, type Page } from "@playwright/test";
import { TEST_DATA } from "../../testData";
import {
  setActionsProperties,
  setActionsToNone,
  setAppearance,
  setLayoutAndSpacing,
  setSubtitleProperties,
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
import { getDroppedWidgetByUuid } from "../../CommonHelperFunctions/commonWidgetSetupHelpers";
import { dragAndDropWidget } from "../../CommonHelperFunctions/commonDragDropHelpers";
import { GroupLocators } from "../../Locators/groupSpecificLocators";

const dashboardName =
  TEST_DATA.dashboards.dashboardNameForWidgetPropertiesTesting;
const WIDGETS = { GROUP: "mi-group", CARD: "mi-card" } as const;

test.describe("DARK MODE - PROPERTIES - GROUP Widget", () => {
  test.beforeEach(async ({ page }) => {
    test.setTimeout(120000);
    await login(page);
    const dashboardCard = await ensureDashboardExists(page, dashboardName);
    await openEditorAndClearCanvas(page, dashboardCard);

    // Drop a single Group widget on the canvas
    await dragAndDropWidget(page, WIDGETS.GROUP);

    const droppedWidget = await getDroppedWidgetByUuid(page, WIDGETS.GROUP);
    await droppedWidget.waitFor({ state: "visible", timeout: 10000 });

    // Switch Property Mode to Advanced
    await switchToAdvancedMode(page);

    // Switch to Dark Mode
    await turnDarkMode(page);
  });

  test.afterEach(async ({ page }) => {
    await goToHomeAndVerify(page, dashboardName);
  });

  test("1. User can change LAYOUT & SPACING (margins) properties in Dark Mode for Group widget", async ({
    page,
  }) => {
    const widget = await getDroppedWidgetByUuid(page, WIDGETS.GROUP);

    await setLayoutAndSpacing(page, "2", "3", "4", "5");

    await page.locator("label").filter({ hasText: "Viewer" }).click();
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const content = widget.locator(".grid-stack-item-content");
    await expect(content).toHaveCSS("padding-top", "2px");
    await expect(content).toHaveCSS("padding-right", "3px");
    await expect(content).toHaveCSS("padding-bottom", "4px");
    await expect(content).toHaveCSS("padding-left", "5px");
  });

  test("2. User can change APPEARANCE (background color) properties in Dark Mode for Group widget", async ({
    page,
  }) => {
    await setAppearance(page, "rgb(229, 214, 73)");

    // Switch to Viewer
    await page.locator("label").filter({ hasText: "Viewer" }).click();

    // Save
    await page.getByRole("button", { name: "Save", exact: true }).click();
    const targetWidget = await getDroppedWidgetByUuid(page, WIDGETS.GROUP);

    // Locate the actual group root element
    const bgContainer = targetWidget.locator(".mi-group-root");

    await bgContainer.waitFor({ state: "visible" });

    // Verify background color
    await expect(bgContainer).toHaveCSS(
      "background-color",
      "rgb(229, 214, 73)",
    );
  });

  test("3. User can change hide/visible properties in Dark Mode for Group widget", async ({
    page,
  }) => {
    // Open Visible property
    await GroupLocators.visibleLabel(page).click();

    const visibleCheckbox = GroupLocators.visibleInput(page);

    // Uncheck Visible if currently checked
    if (await visibleCheckbox.isChecked()) {
      await visibleCheckbox.click();
    }

    // Switch to Viewer
    await page.locator("label").filter({ hasText: "Viewer" }).click();

    // Save
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const targetWidget = await getDroppedWidgetByUuid(page, WIDGETS.GROUP);

    const groupRoot = targetWidget.locator(".mi-group-root");

    try {
      // Verify Group widget is hidden
      await expect(groupRoot).toHaveClass(/hidden/);
      await expect(groupRoot).toHaveCSS("display", "none");
    } catch (error) {
      throw new Error(
        `Group Widget Visibility Verification Failed: The Group widget is still visible .Check visible property ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  });

  test("4. User can enable the Disabled property in Dark Mode and verify that the Group widget becomes disabled", async ({
    page,
  }) => {
    await setAppearance(page, "rgb(229, 214, 73)");

    // Open Disabled property
    await GroupLocators.disabledLabel(page).click();

    const disabledCheckbox = GroupLocators.disabledInput(page);

    // Enable Disabled if currently unchecked
    if (!(await disabledCheckbox.isChecked())) {
      await disabledCheckbox.check();
    }

    await page.getByText("Card", { exact: true }).click();
    await dragAndDropWidgetIntoGroup(page, WIDGETS.CARD);

    // Locate Group widget
    const targetWidget = await getDroppedWidgetByUuid(page, WIDGETS.GROUP);

    // Get Group position before dragging
    const positionBefore = await targetWidget.boundingBox();

    if (!positionBefore) {
      throw new Error("Group widget position not found before dragging.");
    }

    // Try moving the disabled Group
    await page.mouse.move(
      positionBefore.x + positionBefore.width / 2,
      positionBefore.y + 20,
    );

    await page.mouse.down();

    await page.mouse.move(
      positionBefore.x + positionBefore.width / 2 + 150,
      positionBefore.y + 300,
      { steps: 15 },
    );

    await page.mouse.up();

    // Get Group position after dragging
    const positionAfter = await targetWidget.boundingBox();

    if (!positionAfter) {
      throw new Error("Group widget position not found after dragging.");
    }

    // Switch to Viewer
    await page.locator("label").filter({ hasText: "Viewer" }).click();

    // Save
    await page.getByRole("button", { name: "Save", exact: true }).click();

    // Wait for Group widget to finish loading
    const groupRoot = targetWidget.locator(".mi-group-root");

    await expect(groupRoot).toBeVisible({ timeout: 60000 });

    // Wait until Disabled properties are applied
    await expect(groupRoot).toHaveCSS("opacity", "0.6", {
      timeout: 60000,
    });

    await expect(groupRoot).toHaveCSS("pointer-events", "none", {
      timeout: 60000,
    });

    const groupCanvas = targetWidget.locator(".mi-group-canvas");

    // VERIFY DISABLED OPACITY
    try {
      await expect(groupRoot).toHaveCSS("opacity", "0.6");
    } catch (error) {
      throw new Error("Disabled property failed: Group opacity is not 0.6.");
    }

    // VERIFY POINTER EVENTS
    try {
      await expect(groupRoot).toHaveCSS("pointer-events", "none");
    } catch (error) {
      throw new Error(
        "Disabled property failed: Group pointer-events is not none.",
      );
    }

    // VERIFY CARD IS NOT ADDED INSIDE GROUP
    try {
      await expect(
        groupCanvas.locator('[data-widget-type="mi-card"]'),
      ).toHaveCount(0);
    } catch (error) {
      throw new Error(
        "Disabled property failed: Card was added inside Group.",
      );
    }
  });

  test("5. User can change title properties in Dark Mode for Group widget", async ({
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

    const targetWidget = await getDroppedWidgetByUuid(page, WIDGETS.GROUP);

    const groupHeader = targetWidget.locator(".mi-group-header");
    const groupTitle = groupHeader.locator(".mi-group-title");

    await groupTitle.waitFor({ state: "visible" });

    // Verify Title
    try {
      await expect(groupTitle).toHaveText("Test Title");
    } catch (error) {
      throw new Error(`Title property failed: Expected "Test Title".`);
    }

    // Verify Font Color
    try {
      await expect(groupTitle).toHaveCSS("color", "rgb(36, 32, 232)");
    } catch (error) {
      throw new Error(
        `Font Color property failed: Expected rgb(36, 32, 232).`,
      );
    }

    // Verify Font Size
    try {
      await expect(groupTitle).toHaveCSS("font-size", "24px");
    } catch (error) {
      throw new Error(`Font Size property failed: Expected 24px.`);
    }

    // Verify Font Weight
    try {
      await expect(groupTitle).toHaveCSS("font-weight", "500");
    } catch (error) {
      throw new Error(`Font Weight property failed: Expected 500.`);
    }

    // Verify Horizontal Alignment
    try {
      await expect(groupTitle).toHaveCSS("text-align", "right");
    } catch (error) {
      throw new Error(`Horizontal Alignment property failed: Expected right.`);
    }

    // Verify Vertical Alignment
    try {
      await expect(groupHeader).toHaveClass(/valign-bottom/);
    } catch (error) {
      throw new Error(`Vertical Alignment property failed: Expected bottom.`);
    }
  });

  test("6. User can change subtitle properties in Dark Mode for Group widget", async ({
    page,
  }) => {
    const titleTextLabel = page.getByTestId("prop-label-title-text");

    if ((await titleTextLabel.count()) === 0) {
      throw new Error(
        "Test ID prop-label-title-text not found. " +
          "Playwright might be stuck hence may not have load test correctly. Please try rerunning the test case.",
      );
    }

    await titleTextLabel.click();

    const titleTextInput = page.getByTestId("prop-input-title-text");

    if ((await titleTextInput.count()) === 0) {
      throw new Error(
        "Test ID prop-input-title-text not found. " +
          "Playwright might be stuck hence may not have load test correctly. Please try rerunning the test case.",
      );
    }

    await titleTextInput.click();
    await titleTextInput.press("ControlOrMeta+A");
    await titleTextInput.fill("Test Title");
    await titleTextInput.press("Enter");

    await setSubtitleProperties(
      page,
      "Test Subtitle",
      "rgb(255, 99, 132)",
      "24",
      "700",
    );

    // Switch to Viewer
    await page.locator("label").filter({ hasText: "Viewer" }).click();

    // Save
    await page.getByRole("button", { name: "Save", exact: true }).click();
    const targetWidget = await getDroppedWidgetByUuid(page, WIDGETS.GROUP);

    const groupSubtitle = targetWidget.locator(".mi-group-subtitle");

    await groupSubtitle.waitFor({ state: "visible" });

    // Verify Subtitle Text
    try {
      await expect(groupSubtitle).toHaveText("Test Subtitle");
    } catch (error) {
      throw new Error(
        "Subtitle Text property failed: Expected 'Test Subtitle'.",
      );
    }

    // Verify Subtitle Font Color
    try {
      await expect(groupSubtitle).toHaveCSS("color", "rgb(255, 99, 132)");
    } catch (error) {
      throw new Error(
        "Subtitle Font Color property failed: Expected rgb(255, 99, 132).",
      );
    }

    // Verify Subtitle Font Size
    try {
      await expect(groupSubtitle).toHaveCSS("font-size", "24px");
    } catch (error) {
      throw new Error("Subtitle Font Size property failed: Expected 24px.");
    }

    // Verify Subtitle Font Weight
    try {
      await expect(groupSubtitle).toHaveCSS("font-weight", "700");
    } catch (error) {
      throw new Error("Subtitle Font Weight property failed: Expected 700.");
    }
  });

  test("7. User can change Border properties in Dark Mode for Group widget", async ({
    page,
  }) => {
    // BORDER SHOW
    const borderShowLabel = GroupLocators.borderShowLabel(page);

    if ((await borderShowLabel.count()) === 0) {
      throw new Error(
        "Test ID prop-label-border-show not found. " +
          "Playwright might be stuck hence may not have loaded the test correctly. Please try rerunning the test case.",
      );
    }

    await borderShowLabel.click();

    const borderShowInput = GroupLocators.borderShowInput(page);

    if ((await borderShowInput.count()) === 0) {
      throw new Error(
        "Test ID prop-input-border-show not found. " +
          "Playwright might be stuck hence may not have loaded the test correctly. Please try rerunning the test case.",
      );
    }

    if (!(await borderShowInput.isChecked())) {
      await borderShowInput.check();
    }

    // BORDER WIDTH
    const borderWidthInput = GroupLocators.borderWidthInput(page);

    if ((await borderWidthInput.count()) === 0) {
      throw new Error(
        "Test ID prop-input-border-width not found. " +
          "Playwright might be stuck hence may not have loaded the test correctly. Please try rerunning the test case.",
      );
    }

    await borderWidthInput.click();
    await borderWidthInput.press("ControlOrMeta+A");
    await borderWidthInput.fill("6");
    await borderWidthInput.press("Enter");

    // BORDER RADIUS
    const borderRadiusLabel = GroupLocators.borderRadiusLabel(page);

    if ((await borderRadiusLabel.count()) === 0) {
      throw new Error(
        "Test ID prop-label-border-radius not found. " +
          "Playwright might be stuck hence may not have loaded the test correctly. Please try rerunning the test case.",
      );
    }

    await borderRadiusLabel.click();

    const borderRadiusInput = GroupLocators.borderRadiusInput(page);

    if ((await borderRadiusInput.count()) === 0) {
      throw new Error(
        "Test ID prop-input-border-radius not found. " +
          "Playwright might be stuck hence may not have loaded the test correctly. Please try rerunning the test case.",
      );
    }

    await borderRadiusInput.click();
    await borderRadiusInput.press("ControlOrMeta+A");
    await borderRadiusInput.fill("12");
    await borderRadiusInput.press("Enter");

    // BORDER STYLE
    const borderStyleLabel = GroupLocators.borderStyleLabel(page);

    if ((await borderStyleLabel.count()) === 0) {
      throw new Error(
        "Test ID prop-label-border-style not found. " +
          "Playwright might be stuck hence may not have loaded the test correctly. Please try rerunning the test case.",
      );
    }

    await borderStyleLabel.click();

    const borderStyleControl = GroupLocators.borderStyleControl(page);

    if ((await borderStyleControl.count()) === 0) {
      throw new Error(
        "Test ID prop-control-border-style not found. " +
          "Playwright might be stuck hence may not have loaded the test correctly. Please try rerunning the test case.",
      );
    }

    await borderStyleControl.getByRole("button", { name: "Select" }).click();

    const dashedOption = page.getByTestId("prop-option-border-style-dashed");

    if ((await dashedOption.count()) === 0) {
      throw new Error(
        "Test ID prop-option-border-style-dashed not found. " +
          "Playwright might be stuck hence may not have loaded the test correctly. Please try rerunning the test case.",
      );
    }

    await dashedOption.click();

    // BORDER COLOR
    const borderColorLabel = GroupLocators.borderColorLabel(page);

    if ((await borderColorLabel.count()) === 0) {
      throw new Error(
        "Test ID prop-label-border-color not found. " +
          "Playwright might be stuck hence may not have loaded the test correctly. Please try rerunning the test case.",
      );
    }

    await borderColorLabel.click();

    const borderColorInput = GroupLocators.borderColorInput(page);

    if ((await borderColorInput.count()) === 0) {
      throw new Error(
        "Test ID prop-input-border-color not found. " +
          "Playwright might be stuck hence may not have loaded the test correctly. Please try rerunning the test case.",
      );
    }

    await borderColorInput.click();
    await borderColorInput.press("ControlOrMeta+A");
    await borderColorInput.fill("rgb(237,237,31)");
    await borderColorInput.press("Enter");

    // Switch to Viewer
    await page.locator("label").filter({ hasText: "Viewer" }).click();

    // Save
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const targetWidget = await getDroppedWidgetByUuid(page, WIDGETS.GROUP);
    const groupRoot = targetWidget.locator(".mi-group-root");

    await groupRoot.waitFor({ state: "visible" });

    // Verify Border Width
    try {
      await expect(groupRoot).toHaveCSS("border-top-width", "6px");
    } catch (error) {
      throw new Error("Border Width property failed: Expected 6px.");
    }

    // Verify Border Radius
    try {
      await expect(groupRoot).toHaveCSS("border-top-left-radius", "12px");
    } catch (error) {
      throw new Error("Border Radius property failed: Expected 12px.");
    }

    // Verify Border Style
    try {
      await expect(groupRoot).toHaveCSS("border-top-style", "dashed");
    } catch (error) {
      throw new Error("Border Style property failed: Expected dashed.");
    }

    // Verify Border Color
    try {
      await expect(groupRoot).toHaveCSS(
        "border-top-color",
        "rgb(237, 237, 31)",
      );
    } catch (error) {
      throw new Error(
        "Border Color property failed: Expected rgb(237, 237, 31).",
      );
    }
  });

  test("8. User can upload image as background colour in Dark Mode to Group Widget", async ({
    page,
  }) => {
    await getDroppedWidgetByUuid(page, WIDGETS.GROUP);

    // Upload background image
    await page
      .locator('input[type="file"]')
      .setInputFiles("tests\\metrixvu\\SampleImages\\sample2.png");

    // ============================================================
    // IMAGE FIT
    // ============================================================

    const imageSizeLabel = GroupLocators.backgroundImageSizeLabel(page);

    if ((await imageSizeLabel.count()) === 0) {
      throw new Error(
        "Test ID prop-label-background-image-size not found. " +
          "Playwright might be stuck hence may not have loaded the test correctly. Please try rerunning the test case.",
      );
    }

    await imageSizeLabel.click();

    const imageSizeControl = GroupLocators.backgroundImageSizeControl(page);

    if ((await imageSizeControl.count()) === 0) {
      throw new Error(
        "Test ID prop-control-background-image-size not found. " +
          "Playwright might be stuck hence may not have loaded the test correctly. Please try rerunning the test case.",
      );
    }

    await imageSizeControl.getByRole("button", { name: "Select" }).click();

    const containOption = GroupLocators.backgroundImageSizeContainOption(page);

    if ((await containOption.count()) === 0) {
      throw new Error(
        "Test ID prop-option-background-image-size-contain not found. " +
          "Playwright might be stuck hence may not have loaded the test correctly. Please try rerunning the test case.",
      );
    }

    await containOption.click();

    // Switch to Viewer
    await page.locator("label").filter({ hasText: "Viewer" }).click();

    // Save
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const targetWidget = await getDroppedWidgetByUuid(page, WIDGETS.GROUP);

    const groupRoot = targetWidget.locator(".mi-group-root");

    await groupRoot.waitFor({ state: "visible" });

    // ============================================================
    // VERIFY IMAGE FIT
    // ============================================================

    try {
      await expect(groupRoot).toHaveCSS("background-size", "contain");
    } catch (error) {
      throw new Error(
        "Background Image Size property failed: Expected contain. " +
          (error instanceof Error ? error.message : String(error)),
      );
    }
  });

  test("9. User can change Link To Dashboard via ACTIONS properties in Dark Mode for Group widget", async ({
    page,
  }) => {
    await setActionsProperties(
      page,
      TEST_DATA.dashboards.dashboardNameForActionPropertyTesting,
    );

    await verifyLinkDashboardAction(page, WIDGETS.GROUP);
  });

  test("10. User can set the action type to NONE in Dark Mode for Group widget", async ({
    page,
  }) => {
    await setActionsToNone(page);

    await verifyActionNone(page, WIDGETS.GROUP);
  });
});

export async function dragAndDropWidgetIntoGroup(
  page: Page,
  widgetType: string,
): Promise<void> {
  // Source widget from widget panel
  const cardWidgetSource = page
    .locator(`.grid-stack-item.cursor-grab[data-widget-type="${widgetType}"]`)
    .first();

  // Target the latest Group widget on the main canvas
  const groupWidget = page
    .locator('.grid-stack-item[data-widget-type="mi-group"]')
    .last();

  // Locate Group's inner canvas
  const groupCanvas = groupWidget.locator(".mi-group-canvas");

  await expect(cardWidgetSource).toBeVisible();
  await expect(groupCanvas).toBeVisible();

  const sourceBox = await cardWidgetSource.boundingBox();
  const targetBox = await groupCanvas.boundingBox();

  if (!sourceBox || !targetBox) {
    throw new Error(
      "Could not calculate bounding coordinates for Group drag-and-drop.",
    );
  }

  // Drag widget into Group
  await page.mouse.move(
    sourceBox.x + sourceBox.width / 2,
    sourceBox.y + sourceBox.height / 2,
  );

  await page.mouse.down();

  await page.mouse.move(
    targetBox.x + targetBox.width / 2,
    targetBox.y + targetBox.height / 2,
    { steps: 15 },
  );

  await page.mouse.up();
}
