import { test, expect, Page, Locator } from "@playwright/test";
import { TEST_DATA } from "../../testData";
import {
  setRunTimeFilter,
  setMultipleBatchSelection,
  setRelativeTime,
  setRelativeTimeMode,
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
  setupWidgets,
} from "../../CommonHelperFunctions/commonWidgetSetupHelpers";
import {
  addDataPointsInFavouriteDataPoints,
  applyRuntimeFilter,
  attachDataPointsToWidget,
  attachDataPointsWithNoneFilterToWidget,
  attachSingleDataPointToWidget,
  DATA_POINTS,
  selectAllBatchesForDataPoint,
  selectBatchForDataPoint,
} from "../../CommonHelperFunctions/commonDatapointsHelpers";
import { RelativeTimeLocators } from "../../Locators/commonLocators";

const dashboardName = TEST_DATA.dashboards.dashboardNameForWidgetPropertiesTesting;
const WIDGETS = { AREACHART: "mi-area-chart" } as const;

/**
 * Robust helper to wait for the dashboard and widget to finish rendering.
 */
async function waitForDashboardLoaded(page: Page, bufferMs = 2000) {
  try {
    await page.locator(".widget-loader-overlay").waitFor({ state: "hidden", timeout: 15000 });
  } catch {}
  try {
    await page.locator(".widget-loader").waitFor({ state: "hidden", timeout: 15000 });
  } catch {}
  if (bufferMs > 0) {
    await page.waitForTimeout(bufferMs);
  }
}

/**
 * Helper to switch to Viewer mode, save, and ensure viewer is fully settled.
 */
async function switchToViewerAndSave(page: Page, bufferMs = 2000) {
  await page.locator("label").filter({ hasText: "Viewer" }).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await waitForDashboardLoaded(page, bufferMs);
}

test.describe("FILTERS - AREA-CHART Widget", () => {
  test.beforeEach(async ({ page }) => {
    test.setTimeout(180000);
    await login(page);
    const dashboardCard = await ensureDashboardExists(page, dashboardName);
    await openEditorAndClearCanvas(page, dashboardCard);

    // Create 1 Area Chart
    await setupWidgets(page, WIDGETS.AREACHART, 1);

    // Switch Property Mode to Advanced
    await switchToAdvancedMode(page);
  });

  test.afterEach(async ({ page }) => {
    await goToHomeAndVerify(page, dashboardName);
  });

  // =========================================================================
  // BATCH FILTER FUNCTIONALITY TESTS
  // =========================================================================

  test("1. User adds a new batch from filter popup and verifies it appears on the area chart", async ({
    page,
  }) => {
    await addDataPointsInFavouriteDataPoints(page);
    await attachDataPointsToWidget(page);
    await setRunTimeFilter(page);
    await setMultipleBatchSelection(page);
    await switchToViewerAndSave(page, 2000);

    const targetWidget = await getDroppedWidgetByUuid(page, WIDGETS.AREACHART);
    const filterBtn = targetWidget.locator('.widget-action-icons [title="Filter"]');
    await expect(filterBtn).toBeVisible();
    await filterBtn.click();

    await selectBatchForDataPoint(page, DATA_POINTS[0], "BATCH_A000");
    await page.getByText("Batch per data point").click();
    await page.getByRole("button", { name: "OK" }).click();
    await page.waitForTimeout(1500);

    let valueAxes = targetWidget.locator("svg.dxc-chart .dxc-val-axis");
    await expect(valueAxes).toHaveCount(1);
    let axisTitles = targetWidget.locator("svg.dxc-chart .dxc-val-axis .dxc-val-title text");
    await expect(axisTitles.first()).toContainText("BATCH_A000");

    // Add a second batch
    await filterBtn.click();
    await selectBatchForDataPoint(page, DATA_POINTS[0], "BATCH_A001");
    await page.getByRole("button", { name: "OK" }).click();
    await page.waitForTimeout(1500);

    valueAxes = targetWidget.locator("svg.dxc-chart .dxc-val-axis");
    await expect(valueAxes).toHaveCount(2);

    axisTitles = targetWidget.locator("svg.dxc-chart .dxc-val-axis .dxc-val-title text");
    await expect(axisTitles).toHaveCount(2);
    await expect(axisTitles.nth(0)).toContainText("BATCH_A000");
    await expect(axisTitles.nth(1)).toContainText("BATCH_A001");

    const seriesElements = targetWidget.locator(".dxc-series-group > .dxc-series .dxc-elements path");
    expect(await seriesElements.count()).toBeGreaterThanOrEqual(2);
  });

  test("2. User removes a batch from filter popup and verifies it disappears from the area chart", async ({
    page,
  }) => {
    await addDataPointsInFavouriteDataPoints(page);
    await attachDataPointsToWidget(page);
    await setRunTimeFilter(page);
    await setMultipleBatchSelection(page);
    await switchToViewerAndSave(page, 2000);

    const targetWidget = await getDroppedWidgetByUuid(page, WIDGETS.AREACHART);
    await applyRuntimeFilter(page, targetWidget);
    await page.waitForTimeout(1500);

    let valueAxes = targetWidget.locator("svg.dxc-chart .dxc-val-axis");
    await expect(valueAxes).toHaveCount(4);

    let axisTitles = targetWidget.locator("svg.dxc-chart .dxc-val-axis .dxc-val-title text");
    await expect(axisTitles).toHaveCount(4);
    await expect(axisTitles.nth(0)).toContainText("BATCH_A000");
    await expect(axisTitles.nth(1)).toContainText("BATCH_A001");
    await expect(axisTitles.nth(2)).toContainText("BATCH_A002");
    await expect(axisTitles.nth(3)).toContainText("BATCH_A003");

    // Deselect BATCH_A001
    const filterBtn = targetWidget.locator('.widget-action-icons [title="Filter"]');
    await filterBtn.click();
    await selectBatchForDataPoint(page, DATA_POINTS[0], "BATCH_A001");
    await page.getByRole("button", { name: "OK" }).click();
    await page.waitForTimeout(1500);

    valueAxes = targetWidget.locator("svg.dxc-chart .dxc-val-axis");
    await expect(valueAxes).toHaveCount(3);

    axisTitles = targetWidget.locator("svg.dxc-chart .dxc-val-axis .dxc-val-title text");
    await expect(axisTitles).toHaveCount(3);

    const remainingTitles = await axisTitles.allTextContents();
    for (const title of remainingTitles) {
      expect(title).not.toContain("BATCH_A001");
    }
  });

  test("3. User cancels batch selection in filter popup and verifies changes are discarded", async ({
    page,
  }) => {
    await addDataPointsInFavouriteDataPoints(page);
    await attachSingleDataPointToWidget(page);
    await setRunTimeFilter(page);
    await setMultipleBatchSelection(page);
    await switchToViewerAndSave(page, 2000);

    const targetWidget = await getDroppedWidgetByUuid(page, WIDGETS.AREACHART);
    const filterBtn = targetWidget.locator('.widget-action-icons [title="Filter"]');
    await filterBtn.click();
    await selectBatchForDataPoint(page, DATA_POINTS[0], "BATCH_A000");
    await page.getByText("Batch per data point").click();
    await page.getByRole("button", { name: "OK" }).click();
    await page.waitForTimeout(1500);

    let valueAxes = targetWidget.locator("svg.dxc-chart .dxc-val-axis");
    await expect(valueAxes).toHaveCount(1);
    await expect(
      targetWidget.locator("svg.dxc-chart .dxc-val-axis .dxc-val-title text").first(),
    ).toContainText("BATCH_A000");

    // Select BATCH_A001 then CANCEL
    await filterBtn.click();
    await selectBatchForDataPoint(page, DATA_POINTS[0], "BATCH_A001");

    const cancelBtn = page
      .getByRole("button", { name: "CANCEL", exact: true })
      .or(page.getByRole("button", { name: "Cancel" }));
    if ((await cancelBtn.count()) > 0) {
      await cancelBtn.first().click();
    } else {
      await page.keyboard.press("Escape");
    }
    await page.waitForTimeout(1000);

    valueAxes = targetWidget.locator("svg.dxc-chart .dxc-val-axis");
    await expect(valueAxes).toHaveCount(1);
    await expect(
      targetWidget.locator("svg.dxc-chart .dxc-val-axis .dxc-val-title text").first(),
    ).toContainText("BATCH_A000");
  });

 
 test("4. User selects All batches using Select All and verifies all batches are displayed in bar chart", async ({
   page,
 }) => {
   await addDataPointsInFavouriteDataPoints(page);
   await attachSingleDataPointToWidget(page);
   await setRunTimeFilter(page);
   await setMultipleBatchSelection(page);
   await switchToViewerAndSave(page, 2000);
 
   const targetWidget = await getDroppedWidgetByUuid(page, WIDGETS.AREACHART);
 
   const filterBtn = targetWidget.locator(
     '.widget-action-icons [title="Filter"]'
   );
   await filterBtn.click();
 
   // Select all batches for Pressure
   const availableBatchCount = await selectAllBatchesForDataPoint(
     page,
     "Pressure"
   );
 
   // Verify all batches are displayed
   const valueAxes = targetWidget.locator(".dxc-val-axis");
 
   await expect(valueAxes).toHaveCount(availableBatchCount, {
     timeout: 15000,
   });
 });
 

  test("5. User verifies selected batches stay on the area chart after page refresh", async ({
    page,
  }) => {
    await addDataPointsInFavouriteDataPoints(page);
    await attachDataPointsToWidget(page);
    await setRunTimeFilter(page);
    await setMultipleBatchSelection(page);
    await switchToViewerAndSave(page, 2000);

    const targetWidget = await getDroppedWidgetByUuid(page, WIDGETS.AREACHART);
    await applyRuntimeFilter(page, targetWidget);
    await page.waitForTimeout(1500);

    let valueAxes = targetWidget.locator("svg.dxc-chart .dxc-val-axis");
    await expect(valueAxes).toHaveCount(4);

    await page.reload({ waitUntil: "domcontentloaded" });
    await waitForDashboardLoaded(page, 2500);

    const reloadedWidget = await getDroppedWidgetByUuid(page, WIDGETS.AREACHART);
    valueAxes = reloadedWidget.locator("svg.dxc-chart .dxc-val-axis");
    await expect(valueAxes).toHaveCount(4);

    const axisTitles = reloadedWidget.locator("svg.dxc-chart .dxc-val-axis .dxc-val-title text");
    await expect(axisTitles).toHaveCount(4);
    await expect(axisTitles.nth(0)).toContainText("BATCH_A000");
  });

});
