import { test, expect } from "@playwright/test";
import { TEST_DATA } from "../../testData";
import {
  setActionsProperties,
  setActionsToNone,
  setLayoutAndSpacing,
  setRunTimeFilter,
  verifyActionNone,
  verifyLinkDashboardAction,
} from "../../CommonHelperFunctions/commonPropertiesHelpers";
import {
  login,
  ensureDashboardExists,
  openEditorAndClearCanvas,
  goToHomeAndVerify,
  switchToAdvancedMode,
} from "../../CommonHelperFunctions/commonDashboardSetupHelpers";
import {
  getDroppedWidgetByUuid,
  resizeWidget,
} from "../../CommonHelperFunctions/commonWidgetSetupHelpers";
import { dragAndDropWidget } from "../../CommonHelperFunctions/commonDragDropHelpers";
import { CardAndMultiStateLocators } from "../../Locators/cardAndMultistateIndicatorSpecificLocators";
import { addDataPointsInFavouriteDataPoints, attachSingleDataPointToWidget, attachSingleDataPointWithNoneFilter } from "../../CommonHelperFunctions/commonDatapointsHelpers";

const dashboardName =
  TEST_DATA.dashboards.dashboardNameForWidgetPropertiesTesting;
const WIDGETS = { MULTISTATEINDICATOR: "mi-multi-state-indicator" } as const;

test.describe("PROPERTIES - MULTI-STATE INDICATOR Widget", () => {
  test.beforeEach(async ({ page }) => {
    test.setTimeout(120000);
    await login(page);
    const dashboardCard = await ensureDashboardExists(page, dashboardName);
    await openEditorAndClearCanvas(page, dashboardCard);

    // Drop a single Multi-State Indicator widget on the canvas
    await dragAndDropWidget(page, WIDGETS.MULTISTATEINDICATOR);

    const droppedWidget = await getDroppedWidgetByUuid(
      page,
      WIDGETS.MULTISTATEINDICATOR,
    );
    await droppedWidget.waitFor({ state: "visible", timeout: 10000 });

    // Resize widget
    const resizeHandle = droppedWidget.locator(".ui-resizable-se");
    await resizeHandle.waitFor({ state: "visible", timeout: 10000 });
    await resizeWidget(page, droppedWidget, resizeHandle, 150, 150);

    // Switch Property Mode to Advanced
    await switchToAdvancedMode(page);
  });

  test.afterEach(async ({ page }) => {
    await goToHomeAndVerify(page, dashboardName);
  });

  test("1. User can change LAYOUT & SPACING properties for Multi-State Indicator widget", async ({
    page,
  }) => {
    const widget = await getDroppedWidgetByUuid(page, WIDGETS.MULTISTATEINDICATOR);

    await setLayoutAndSpacing(page, "10", "15", "20", "25");

    await page.locator("label").filter({ hasText: "Viewer" }).click();
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const content = widget.locator(".grid-stack-item-content");
    await expect(content).toHaveCSS("padding-top", "10px");
    await expect(content).toHaveCSS("padding-right", "15px");
    await expect(content).toHaveCSS("padding-bottom", "20px");
    await expect(content).toHaveCSS("padding-left", "25px");
  });

  test("2. User can change GENERAL SETTINGS properties for Multi-State Indicator widget", async ({
    page,
  }) => {
    await CardAndMultiStateLocators.titleTextLabel(page).click();
    await CardAndMultiStateLocators.titleTextInput(page).click();
    await CardAndMultiStateLocators.titleTextInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.titleTextInput(page).fill("IndicatorTitleCheck");

    await CardAndMultiStateLocators.titleDescriptionLabel(page).click();
    await CardAndMultiStateLocators.titleDescriptionInput(page).click();
    await CardAndMultiStateLocators.titleDescriptionInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.titleDescriptionInput(page).fill("Tomorrow");

    await CardAndMultiStateLocators.titleDescriptionFontSizeLabel(page).click();
    await CardAndMultiStateLocators.titleDescriptionFontSizeInput(page).click();
    await CardAndMultiStateLocators.titleDescriptionFontSizeInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.titleDescriptionFontSizeInput(page).fill("24");

    await CardAndMultiStateLocators.titleUnitTextLabel(page).click();
    await CardAndMultiStateLocators.titleUnitTextInput(page).click();
    await CardAndMultiStateLocators.titleUnitTextInput(page).fill("C");

    await CardAndMultiStateLocators.valueFontSizeLabel(page).click();
    await CardAndMultiStateLocators.valueFontSizeInput(page).click();
    await CardAndMultiStateLocators.valueFontSizeInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.valueFontSizeInput(page).fill("30");

    await setRunTimeFilter(page);

    await page.locator("label").filter({ hasText: "Viewer" }).click();
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const widgetRoot = await getDroppedWidgetByUuid(
      page,
      WIDGETS.MULTISTATEINDICATOR,
    );

    const title = widgetRoot.locator("span.font-semibold.text-lg");
    const description = widgetRoot.locator("div.text-xs");
    const value = widgetRoot.locator("div.font-semibold");
    const unit = widgetRoot.locator("div.text-sm");

    await expect(title).toHaveText("IndicatorTitleCheck");
    await expect(description).toHaveText("Tomorrow");
    await expect(unit).toHaveText("C");
    await expect(value).toHaveCSS("font-size", "30px");
    await expect(description).toHaveCSS("font-size", "24px");
 await expect(widgetRoot.locator('[title="Filter"]')).toBeVisible();
  });

  test("3. User can change ICON SETTINGS properties for Multi-State Indicator widget", async ({
    page,
  }) => {
    await CardAndMultiStateLocators.iconShowIconLabel(page).click();
    await CardAndMultiStateLocators.iconShowIconInput(page).click();
    await CardAndMultiStateLocators.iconShowIconInput(page).click();

    await CardAndMultiStateLocators.iconNameLabel(page).click();
    await CardAndMultiStateLocators.iconNameSelect(page).click();
    await page.getByText("Cart").click();

    await CardAndMultiStateLocators.iconSizeLabel(page).click();
    await CardAndMultiStateLocators.iconSizeInput(page).click();
    await CardAndMultiStateLocators.iconSizeInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.iconSizeInput(page).fill("36");
    await CardAndMultiStateLocators.iconSizeInput(page).press("Enter");

    await CardAndMultiStateLocators.iconBackgroundColorLabel(page).click();
    await CardAndMultiStateLocators.iconBackgroundColorInput(page).click();
    await CardAndMultiStateLocators.iconBackgroundColorInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.iconBackgroundColorInput(page).fill("rgba(76, 130, 237, 1)");
    await CardAndMultiStateLocators.iconBackgroundColorInput(page).press("Enter");

    await page.locator("label").filter({ hasText: "Viewer" }).click();
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const widgetRoot = await getDroppedWidgetByUuid(
      page,
      WIDGETS.MULTISTATEINDICATOR,
    );
    const icon = widgetRoot.locator('img[src*="cart.svg"]');

    await expect(icon).toBeVisible();
    await expect(icon).toHaveAttribute("src", /cart\.svg$/);
    await expect(icon).toHaveCSS("width", "36px");
    await expect(icon).toHaveCSS("height", "36px");

    const iconContainer = icon.locator("..");
    await expect(iconContainer).toHaveCSS("background-color", "rgb(76, 130, 237)");
    await expect(iconContainer).toHaveCSS("border-radius", "9999px");
  });

  test("4. User can change TREND AND PERCENTAGE properties for Multi-State Indicator widget", async ({
    page,
  }) => {
    await CardAndMultiStateLocators.trendShowLabel(page).click();
    await CardAndMultiStateLocators.trendShowInput(page).click();

    await CardAndMultiStateLocators.trendSourceLabel(page).click();
    await CardAndMultiStateLocators.trendSourceInput(page).click();
    await CardAndMultiStateLocators.trendSourceSelect(page).click();
    await CardAndMultiStateLocators.trendSourceSelect(page).click();
    await page.getByText("Manual Custom Value").click();

    await CardAndMultiStateLocators.trendValueLabel(page).click();
    await CardAndMultiStateLocators.trendValueInput(page).click();
    await CardAndMultiStateLocators.trendValueInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.trendValueInput(page).fill("24.5%");

    await CardAndMultiStateLocators.trendDirectionLabel(page).click();
    await CardAndMultiStateLocators.trendDirectionInput(page).click();
    await page.getByText("Up (▲)").click();

    await CardAndMultiStateLocators.trendBadgeStyleLabel(page).click();
    await CardAndMultiStateLocators.trendBadgeStyleInput(page).click();
    await page.getByText("Pill Badge").click();

    await CardAndMultiStateLocators.trendColorLabel(page).click();
    await CardAndMultiStateLocators.trendColorInput(page).click();
    await CardAndMultiStateLocators.trendColorInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.trendColorInput(page).fill("rgba(55, 37, 219, 1)");
    await CardAndMultiStateLocators.trendColorInput(page).press("Enter");

    await CardAndMultiStateLocators.trendBackgroundColorLabel(page).click();
    await CardAndMultiStateLocators.trendBackgroundColorInput(page).click();
    await CardAndMultiStateLocators.trendBackgroundColorInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.trendBackgroundColorInput(page).fill("rgba(240, 223, 151, 1)");
    await CardAndMultiStateLocators.trendBackgroundColorInput(page).press("Enter");

    await page.locator("label").filter({ hasText: "Viewer" }).click();
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const widgetRoot = await getDroppedWidgetByUuid(
      page,
      WIDGETS.MULTISTATEINDICATOR,
    );
    const trendBadge = widgetRoot.locator("div.inline-flex.items-center.rounded-full");

    await expect(trendBadge).toBeVisible();
    await expect(trendBadge.locator("span").first()).toHaveText("24.5%");
    await expect(trendBadge.locator("span").nth(1)).toHaveText("▲");
    await expect(trendBadge).toHaveCSS("color", "rgb(55, 37, 219)");
    await expect(trendBadge).toHaveCSS("background-color", "rgb(240, 223, 151)");
    await expect(trendBadge).toHaveCSS("border-radius", "9999px");
  });

  test("5. User can change CARD LAYOUT properties for Multi-State Indicator widget", async ({
    page,
  }) => {
    await CardAndMultiStateLocators.cardLayoutOption6(page).click();

    await page.locator("label").filter({ hasText: "Viewer" }).click();
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const widgetRoot = await getDroppedWidgetByUuid(
      page,
      WIDGETS.MULTISTATEINDICATOR,
    );
    const cardLayout = widgetRoot
      .locator("div.flex.flex-col.justify-between.rounded-md.p-4.h-full")
      .first();

    await expect(cardLayout).toHaveClass(/flex-col/);
    await expect(cardLayout).toHaveClass(/justify-between/);
    await expect(cardLayout).toHaveClass(/rounded-md/);
    await expect(cardLayout).toHaveClass(/p-4/);
    await expect(cardLayout).toHaveClass(/h-full/);

    const headerRow = cardLayout.locator("> div.flex.items-start.justify-between.w-full").first();
    await expect(headerRow).toBeVisible();

    const valueSection = cardLayout
      .locator("> div.flex.items-baseline.justify-between.w-full.my-auto")
      .first();
    await expect(valueSection).toBeVisible();

    const progressBarContainer = cardLayout
      .locator("> div.w-full.bg-gray-200.rounded-full.h-2.overflow-hidden.mt-1")
      .first();
    await expect(progressBarContainer).toBeVisible();
  });

  test("6. User can change APPEARANCE properties for Multi-State Indicator widget", async ({
    page,
  }) => {
    await CardAndMultiStateLocators.iconBackgroundColorLabel(page).click();
    await CardAndMultiStateLocators.iconBackgroundColorInput(page).click();
    await CardAndMultiStateLocators.iconBackgroundColorInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.iconBackgroundColorInput(page).fill("rgba(57,117,237,1)");

    await CardAndMultiStateLocators.borderWidthInput(page).click();
    await CardAndMultiStateLocators.borderWidthInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.borderWidthInput(page).fill("6");

    await CardAndMultiStateLocators.borderRadiusLabel(page).click();
    await CardAndMultiStateLocators.borderRadiusInput(page).click();
    await CardAndMultiStateLocators.borderRadiusInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.borderRadiusInput(page).fill("12");

    await CardAndMultiStateLocators.borderStyleLabel(page).click();
    await CardAndMultiStateLocators.borderStyleInput(page).click();
    await page.getByText("Dashed").click();

    await CardAndMultiStateLocators.borderColorLabel(page).click();
    await CardAndMultiStateLocators.borderColorInput(page).click();
    await CardAndMultiStateLocators.borderColorInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.borderColorInput(page).fill("rgb(237,237,31)");
    await CardAndMultiStateLocators.borderColorInput(page).press("Enter");

    await CardAndMultiStateLocators.titleColorLabel(page).click();
    await CardAndMultiStateLocators.titleColorInput(page).click();
    await CardAndMultiStateLocators.titleColorInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.titleColorInput(page).fill("rgb(237, 113, 31)");
    await CardAndMultiStateLocators.titleColorInput(page).press("Enter");

    await CardAndMultiStateLocators.valueColorLabel(page).click();
    await CardAndMultiStateLocators.valueColorInput(page).click();
    await CardAndMultiStateLocators.valueColorInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.valueColorInput(page).fill("rgb(183,34,242)");
    await CardAndMultiStateLocators.valueColorInput(page).press("Enter");

    await CardAndMultiStateLocators.titleDescriptionColorLabel(page).click();
    await CardAndMultiStateLocators.titleDescriptionColorInput(page).click();
    await CardAndMultiStateLocators.titleDescriptionColorInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.titleDescriptionColorInput(page).fill("rgb(19,240,19)");
    await CardAndMultiStateLocators.titleDescriptionColorInput(page).press("Enter");

    await CardAndMultiStateLocators.titleUnitColorLabel(page).click();
    await CardAndMultiStateLocators.titleUnitColorInput(page).click();
    await CardAndMultiStateLocators.titleUnitColorInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.titleUnitColorInput(page).fill("rgb(32,232,212)");
    await CardAndMultiStateLocators.titleUnitColorInput(page).press("Enter");

    await page.locator("label").filter({ hasText: "Viewer" }).click();
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const widgetRoot = await getDroppedWidgetByUuid(
      page,
      WIDGETS.MULTISTATEINDICATOR,
    );
    const mainContainer = widgetRoot.locator("div.flex.items-center.rounded-md").first();

    await expect(mainContainer).toHaveCSS("border-width", "6px");
    await expect(mainContainer).toHaveCSS("border-radius", "12px");
    await expect(mainContainer).toHaveCSS("border-style", "dashed");
    await expect(mainContainer).toHaveCSS("border-color", "rgb(237, 237, 31)");
    await expect(mainContainer.locator("span.font-semibold.text-lg")).toHaveCSS(
      "color",
      "rgb(237, 113, 31)",
    );
    await expect(mainContainer.locator("div.text-xs")).toHaveCSS("color", "rgb(19, 240, 19)");
    await expect(mainContainer.locator("div.font-semibold")).toHaveCSS("color", "rgb(183, 34, 242)");
    await expect(mainContainer.locator("div.text-sm.ml-1")).toHaveCSS("color", "rgb(32, 232, 212)");
  });

  test("7. User can change LINEAR GRADIENT properties for Multi-State Indicator widget", async ({
    page,
  }) => {
    await CardAndMultiStateLocators.backgroundDegreeLabel(page).click();
    await CardAndMultiStateLocators.backgroundDegreeInput(page).click();
    await page.getByText("90").click();

    await CardAndMultiStateLocators.backgroundPrimaryColorLabel(page).click();
    await CardAndMultiStateLocators.backgroundPrimaryColorInput(page).click();
    await CardAndMultiStateLocators.backgroundPrimaryColorInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.backgroundPrimaryColorInput(page).fill("rgb(70,39,245)");
    await CardAndMultiStateLocators.backgroundPrimaryColorInput(page).press("Enter");

    await CardAndMultiStateLocators.backgroundPrimaryColorStopLabel(page).click();
    await page.locator(".dx-trackbar-container").first().click();

    await CardAndMultiStateLocators.backgroundSecondaryColorLabel(page).click();
    await CardAndMultiStateLocators.backgroundSecondaryColorInput(page).click();
    await CardAndMultiStateLocators.backgroundSecondaryColorInput(page).press("ControlOrMeta+a");
    await CardAndMultiStateLocators.backgroundSecondaryColorInput(page).fill("rgb(253, 242, 89)");
    await CardAndMultiStateLocators.backgroundSecondaryColorInput(page).press("Enter");

    await CardAndMultiStateLocators.backgroundSecondaryColorStopLabel(page).click();

    await page.locator("label").filter({ hasText: "Viewer" }).click();
    await page.getByRole("button", { name: "Save", exact: true }).click();

    const widgetRoot = await getDroppedWidgetByUuid(
      page,
      WIDGETS.MULTISTATEINDICATOR,
    );
    const container = widgetRoot.locator("div.flex.items-center.rounded-md.p-4.h-full").first();

    await expect(container).toHaveCSS(
      "background-image",
      "linear-gradient(90deg, rgb(70, 39, 245) 50%, rgb(253, 242, 89) 100%)",
    );
  });

  test("8. User can change Link Dashboard via ACTIONS properties for Multi-State Indicator widget", async ({
    page,
  }) => {
    await setActionsProperties(
      page,
      TEST_DATA.dashboards.dashboardNameForActionPropertyTesting,
    );

    await verifyLinkDashboardAction(page, WIDGETS.MULTISTATEINDICATOR);
  });

  test("9. User can set the action type to NONE for Multi-State Indicator widget", async ({
    page,
  }) => {
    await setActionsToNone(page);

    await verifyActionNone(page, WIDGETS.MULTISTATEINDICATOR);
  });


test("10. User can add state rule properties -text for Multi-State Indicator widget", async ({
  page,
}) => {
  // Add data points through Favourite Data Points
  await addDataPointsInFavouriteDataPoints(page);

  // Attach data points and BatchFilter to widget
  await attachSingleDataPointWithNoneFilter(page);

  // Wait for State Mappings section
  await expect(
    CardAndMultiStateLocators.stateMappingSection(page)
  ).toBeVisible();

  // Wait for Add State Rule button
  const addStateRuleButton =
    CardAndMultiStateLocators.addStateRuleButton(page);

  await addStateRuleButton.scrollIntoViewIfNeeded();
  await expect(addStateRuleButton).toBeVisible();

  await CardAndMultiStateLocators.addStateRuleIcon(page).click();

  // Configure State Rule Value
  await CardAndMultiStateLocators.stateRuleValueLabel(page).click();

  await CardAndMultiStateLocators.stateRuleValueInput(page).click();
  await CardAndMultiStateLocators.stateRuleValueInput(page).fill("25.06");
  await CardAndMultiStateLocators.stateRuleValueInput(page).press("Enter");

  // Configure Display Type as Text
  await CardAndMultiStateLocators.stateRuleDisplayTypeLabel(page).click();
  await CardAndMultiStateLocators.stateRuleDisplayTypeSelect(page).click();
  await page.getByText("Text", { exact: true }).click();

  // Configure Display Text
  await CardAndMultiStateLocators.stateRuleDisplayTextLabel(page).click();

  await CardAndMultiStateLocators.stateRuleDisplayTextInput(page).click();
  await CardAndMultiStateLocators.stateRuleDisplayTextInput(page).fill("Test Success");
  await CardAndMultiStateLocators.stateRuleDisplayTextInput(page).press("Enter");
  await CardAndMultiStateLocators.stateRuleDisplayTextInput(page).press("Enter");

  // Configure Text Color
  await CardAndMultiStateLocators.stateRuleTextColorLabel(page).click();

  await CardAndMultiStateLocators.stateRuleTextColorInput(page).click();
  await CardAndMultiStateLocators.stateRuleTextColorInput(page).press("ControlOrMeta+a");
  await CardAndMultiStateLocators.stateRuleTextColorInput(page).fill("rgb(71, 226, 105)");
  await CardAndMultiStateLocators.stateRuleTextColorInput(page).press("Enter");

  // Configure Background Color
  await CardAndMultiStateLocators.stateRuleBackgroundLabel(page).click();

  await CardAndMultiStateLocators.stateRuleBackgroundInput(page).click();
  await CardAndMultiStateLocators.stateRuleBackgroundInput(page).press("ControlOrMeta+a");
  await CardAndMultiStateLocators.stateRuleBackgroundInput(page).fill("rgb(245, 207, 102)");
  await CardAndMultiStateLocators.stateRuleBackgroundInput(page).press("Enter");

  // Switch to Viewer and Save
  await page.locator("label").filter({ hasText: "Viewer" }).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();

  const widgetRoot = await getDroppedWidgetByUuid(
    page,
    WIDGETS.MULTISTATEINDICATOR,
  );

  // Verify State Rule properties
  try {
    const container = widgetRoot.locator(
      "div.flex.items-center.rounded-md.p-4.h-full"
    );

    // Verify displayed state text
    await expect(
      container.getByText("Test Success", { exact: true })
    ).toBeVisible();

    // Verify text color
    const stateText = container.locator(".font-semibold").filter({
      hasText: "Test Success",
    });

    await expect(stateText).toHaveCSS(
      "color",
      "rgb(71, 226, 105)"
    );

    // Verify background color
    await expect(container).toHaveCSS(
      "background-color",
      "rgb(245, 207, 102)"
    );

    console.log(
      "Successfully verified Multi-State Indicator state rule."
    );

  } catch (error) {
    throw new Error(
      `Multi-State Indicator verification failed. ` +
      `Check whether Temperature has the expected value (25.06) ` +
      `and check if the state rule properties are applied correctly. ` +
      `Original error: ${error instanceof Error ? error.message : String(error)}`
    );
  }
});
   test("11. User can add state rule properties via image for Multi-State Indicator widget", async ({
  page,
}) => {
  // Add data points through Favourite Data Points
  await addDataPointsInFavouriteDataPoints(page);

  // Attach data points and BatchFilter to widget
  await attachSingleDataPointWithNoneFilter(page);

  // Wait for State Mappings section
  await expect(
    CardAndMultiStateLocators.stateMappingSection(page)
  ).toBeVisible();

  // Wait for Add State Rule button
  const addStateRuleButton =
    CardAndMultiStateLocators.addStateRuleButton(page);

  await addStateRuleButton.scrollIntoViewIfNeeded();
  await expect(addStateRuleButton).toBeVisible();

  await CardAndMultiStateLocators.addStateRuleIcon(page).click();

  // Configure State Rule Value
  await CardAndMultiStateLocators.stateRuleValueLabel(page).click();

  await CardAndMultiStateLocators.stateRuleValueInput(page).click();
  await CardAndMultiStateLocators.stateRuleValueInput(page).fill("25.06");
  await CardAndMultiStateLocators.stateRuleValueInput(page).press("Enter");

  // Configure Display Type as Image
  await CardAndMultiStateLocators.stateRuleDisplayTypeLabel(page).click();
  await CardAndMultiStateLocators.stateRuleDisplayTypeSelect(page).click();
  await page.getByLabel("Items").getByText("Image").click();

  // Upload State Rule Image
  await CardAndMultiStateLocators.stateRuleImageLabel(page).click();

  await CardAndMultiStateLocators.stateRuleImageFileInput(page).setInputFiles(
    "tests\\metrixvu\\SampleImages\\sample2.png"
  );

  // Configure Background Color
  await CardAndMultiStateLocators.stateRuleBackgroundLabel(page).click();

  await CardAndMultiStateLocators.stateRuleBackgroundInput(page).click();
  await CardAndMultiStateLocators.stateRuleBackgroundInput(page).press("ControlOrMeta+a");
  await CardAndMultiStateLocators.stateRuleBackgroundInput(page).fill(
    "rgb(245, 207, 102)"
  );
  await CardAndMultiStateLocators.stateRuleBackgroundInput(page).press("Enter");

  // Switch to Viewer and Save
  await page.locator("label").filter({ hasText: "Viewer" }).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();

  const widgetRoot = await getDroppedWidgetByUuid(
    page,
    WIDGETS.MULTISTATEINDICATOR,
  );

  // Verify State Rule Image properties
  try {
    const container = widgetRoot.locator(
      "div.flex.items-center.rounded-md.p-4.h-full"
    );

    // Verify uploaded image is displayed
    const stateImage = container.locator("img.max-h-12.max-w-full");

    await expect(stateImage).toBeVisible();

    // Verify image source corresponds to sample2.png
    await expect(stateImage).toHaveAttribute(
      "src",
      /img_sample2_/
    );

    // Verify image is loaded successfully
    await expect
      .poll(async () =>
        stateImage.evaluate((img: HTMLImageElement) =>
          img.complete && img.naturalWidth > 0
        )
      )
      .toBe(true);

    // Verify background color
    await expect(container).toHaveCSS(
      "background-color",
      "rgb(245, 207, 102)"
    );

    console.log(
      "Successfully verified Multi-State Indicator image state rule."
    );

  } catch (error) {
    throw new Error(
      `Multi-State Indicator image verification failed. ` +
      `Check whether Temperature has the expected value (25.06), ` +
      `sample2.png is uploaded and displayed, and the background color is applied correctly. ` +
      `Original error: ${error instanceof Error ? error.message : String(error)}`
    );
  }
});
});
