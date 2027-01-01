import { test, expect, Page, Locator } from "@playwright/test";
import { TEST_DATA } from "../../testData";
import {
  setRunTimeFilter,
  setSeriesType,
  setMultipleBatchSelection,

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
const WIDGETS = { LINECHART: "mi-line-chart" } as const;

/**
 * Robust helper to wait for the dashboard and widget to finish rendering.
 */
async function waitForDashboardLoaded(page: Page, bufferMs = 2000) {
  try {
    await page.locator(".widget-loader-overlay").waitFor({ state: "hidden", timeout: 15000 });
  } catch { }
  try {
    await page.locator(".widget-loader").waitFor({ state: "hidden", timeout: 15000 });
  } catch { }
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

test.describe("FILTERS - LINE-CHART Widget", () => {
  test.beforeEach(async ({ page }) => {
    test.setTimeout(180000);
    await login(page);
    const dashboardCard = await ensureDashboardExists(page, dashboardName);
    await openEditorAndClearCanvas(page, dashboardCard);

    // Create 1 Line Chart
    await setupWidgets(page, WIDGETS.LINECHART, 1);
     // Switch Property Mode to Advanced
                     await switchToAdvancedMode(page);
  });

  test.afterEach(async ({ page }) => {
    await goToHomeAndVerify(page, dashboardName);
  });

  // =========================================================================
  // BATCH FILTER FUNCTIONALITY TESTS
  // =========================================================================


  // test("1. User adds a new batch from filter popup and verifies it appears on the line chart", async ({
  //   page,
  // }) => {
  //   // 1. Add and attach datapoints (Pressure & Temperature)
  //   await addDataPointsInFavouriteDataPoints(page);
  //   await attachDataPointsToWidget(page);

  //   // 2. Enable runtime filter and multiple batch selection
  //   await setRunTimeFilter(page);
  //   await setMultipleBatchSelection(page);

  //   // 3. Switch to Viewer & Save
  //   await switchToViewerAndSave(page, 2000);

  //   const targetWidget = await getDroppedWidgetByUuid(page, WIDGETS.LINECHART);

  //   // 4. Initially select only 1 batch (BATCH_A000 for Pressure)
  //   const filterBtn = targetWidget.locator('.widget-action-icons [title="Filter"]');
  //   await expect(filterBtn).toBeVisible();
  //   await filterBtn.click();

  //   await selectBatchForDataPoint(page, "Pressure", "BATCH_A000");
  //   await page.getByText("Batch per data point").click();
  //   await page.getByRole("button", { name: "OK" }).click();
  //   await page.waitForTimeout(1500);

  //   // Verify initial state: exactly 1 batch is displayed
  //   let valueAxes = targetWidget.locator("svg.dxc-chart .dxc-val-axis");
  //   await expect(valueAxes).toHaveCount(1);
  //   let axisTitles = targetWidget.locator("svg.dxc-chart .dxc-val-axis .dxc-val-title text");
  //   await expect(axisTitles.first()).toContainText("BATCH_A000");

  //   // 5. Open Filter popup again and ADD a second batch (BATCH_A001 for Pressure)
  //   await filterBtn.click();
  //   await selectBatchForDataPoint(page, "Pressure", "BATCH_A001");
  //   await page.getByRole("button", { name: "OK" }).click();
  //   await page.waitForTimeout(1500);

  //   // 6. Verify that the new batch is added
  //   valueAxes = targetWidget.locator("svg.dxc-chart .dxc-val-axis");
  //   await expect(valueAxes).toHaveCount(2);

  //   axisTitles = targetWidget.locator("svg.dxc-chart .dxc-val-axis .dxc-val-title text");
  //   await expect(axisTitles).toHaveCount(2);
  //   await expect(axisTitles.nth(0)).toContainText("BATCH_A000");
  //   await expect(axisTitles.nth(1)).toContainText("BATCH_A001");

  //   // 7. Verify both batch curves are rendered in the chart
  //   const seriesPaths = targetWidget.locator(".dxc-series-group > .dxc-series .dxc-elements path");
  //   expect(await seriesPaths.count()).toBeGreaterThanOrEqual(2);
  // });
test("1. User adds a new batch from filter popup and verifies it appears on the line chart", async ({
  page,
}) => {
  // 1. Add and attach datapoints
  await addDataPointsInFavouriteDataPoints(page);
  await attachDataPointsToWidget(page);

  // 2. Enable runtime filter and multiple batch selection
  await setRunTimeFilter(page);
  await setMultipleBatchSelection(page);

  // 3. Switch to Viewer & Save
  await switchToViewerAndSave(page, 2000);

  const targetWidget = await getDroppedWidgetByUuid(page, WIDGETS.LINECHART);

  const dataPoint = DATA_POINTS[0];
  const firstBatch = "BATCH_A000";
  const secondBatch = "BATCH_A001";

  const filterBtn = targetWidget.locator(
    '.widget-action-icons [title="Filter"]'
  );

  // 4. Initially select only the first batch
  await expect(filterBtn).toBeVisible();
  await filterBtn.click();

  await selectBatchForDataPoint(page, dataPoint, firstBatch);
  await page.getByText("Batch per data point").click();
  await page.getByRole("button", { name: "OK" }).click();
  await page.waitForTimeout(1500);

  // Verify initial state: exactly one batch is displayed
  let valueAxes = targetWidget.locator("svg.dxc-chart .dxc-val-axis");
  await expect(valueAxes).toHaveCount(1);

  let axisTitles = targetWidget.locator(
    "svg.dxc-chart .dxc-val-axis .dxc-val-title text"
  );

  await expect(axisTitles.first()).toContainText(firstBatch);

  // 5. Open Filter popup again and add the second batch
  await filterBtn.click();
  await selectBatchForDataPoint(page, dataPoint, secondBatch);
  await page.getByRole("button", { name: "OK" }).click();
  await page.waitForTimeout(1500);

  // 6. Verify that the new batch is added
  valueAxes = targetWidget.locator("svg.dxc-chart .dxc-val-axis");
  await expect(valueAxes).toHaveCount(2);

  axisTitles = targetWidget.locator(
    "svg.dxc-chart .dxc-val-axis .dxc-val-title text"
  );

  await expect(axisTitles).toHaveCount(2);
  await expect(axisTitles.nth(0)).toContainText(firstBatch);
  await expect(axisTitles.nth(1)).toContainText(secondBatch);

  // 7. Verify both batch curves are rendered in the chart
  const seriesPaths = targetWidget.locator(
    ".dxc-series-group > .dxc-series .dxc-elements path"
  );

  expect(await seriesPaths.count()).toBeGreaterThanOrEqual(2);
});
  
  
test("2. User removes a batch from filter popup and verifies it disappears from the line chart", async ({
  page,
}) => {
  // 1. Add and attach datapoints
  await addDataPointsInFavouriteDataPoints(page);
  await attachDataPointsToWidget(page);

  // 2. Enable runtime filter and multiple batch selection
  await setRunTimeFilter(page);
  await setMultipleBatchSelection(page);

  // 3. Switch to Viewer & Save
  await switchToViewerAndSave(page, 2000);

  const targetWidget = await getDroppedWidgetByUuid(page, WIDGETS.LINECHART);

  // Generate expected batch IDs for all data points
  const expectedBatchIds = DATA_POINTS.flatMap((_, index) => [
    `BATCH_A${String(index * 2).padStart(3, "0")}`,
    `BATCH_A${String(index * 2 + 1).padStart(3, "0")}`,
  ]);

  // Identify Pressure and its second batch
  const pressureDataPoint = DATA_POINTS.find(
    (dataPoint) => dataPoint === "Pressure"
  );

  if (!pressureDataPoint) {
    throw new Error("Pressure data point was not found in DATA_POINTS.");
  }

  const removedBatch = `BATCH_A${String(
    DATA_POINTS.indexOf(pressureDataPoint) * 2 + 1
  ).padStart(3, "0")}`;

  // 4. Initially apply runtime filter
  await applyRuntimeFilter(page, targetWidget);
  await page.waitForTimeout(1500);

  // Verify all batches are displayed
  let valueAxes = targetWidget.locator("svg.dxc-chart .dxc-val-axis");
  await expect(valueAxes).toHaveCount(expectedBatchIds.length);

  let axisTitles = targetWidget.locator(
    "svg.dxc-chart .dxc-val-axis .dxc-val-title text"
  );

  await expect(axisTitles).toHaveCount(expectedBatchIds.length);

  for (const [index, expectedBatch] of expectedBatchIds.entries()) {
    await expect(axisTitles.nth(index)).toContainText(expectedBatch);
  }

  // 5. Open Filter popup and deselect the second Pressure batch
  const filterBtn = targetWidget.locator(
    '.widget-action-icons [title="Filter"]'
  );

  await filterBtn.click();
  await selectBatchForDataPoint(page, pressureDataPoint, removedBatch);
  await page.getByRole("button", { name: "OK" }).click();
  await page.waitForTimeout(1500);

  // 6. Verify that the batch count decreases by one
  const remainingBatchIds = expectedBatchIds.filter(
    (batchId) => batchId !== removedBatch
  );

  valueAxes = targetWidget.locator("svg.dxc-chart .dxc-val-axis");
  await expect(valueAxes).toHaveCount(remainingBatchIds.length);

  // 7. Verify the removed batch no longer appears on the chart
  axisTitles = targetWidget.locator(
    "svg.dxc-chart .dxc-val-axis .dxc-val-title text"
  );

  await expect(axisTitles).toHaveCount(remainingBatchIds.length);

  const remainingTitles = await axisTitles.allTextContents();

  for (const title of remainingTitles) {
    expect(title).not.toContain(removedBatch);
  }
});
 
test("3. User cancels batch selection in filter popup and verifies changes are discarded", async ({
  page,
}) => {
  // 1. Add and attach single datapoint
  await addDataPointsInFavouriteDataPoints(page);
  await attachSingleDataPointToWidget(page);

  // 2. Enable runtime filter
  await setRunTimeFilter(page);
  await setMultipleBatchSelection(page);

  // 3. Switch to Viewer & Save
  await switchToViewerAndSave(page, 2000);

  const targetWidget = await getDroppedWidgetByUuid(page, WIDGETS.LINECHART);

  const dataPoint = DATA_POINTS[0];
  const initialBatch = "BATCH_A000";
  const additionalBatch = "BATCH_A001";

  // 4. Select initial batch
  const filterBtn = targetWidget.locator(
    '.widget-action-icons [title="Filter"]'
  );

  await filterBtn.click();
  await selectBatchForDataPoint(page, dataPoint, initialBatch);
  await page.getByText("Batch per data point").click();
  await page.getByRole("button", { name: "OK" }).click();
  await page.waitForTimeout(1500);

  // Verify one batch is displayed
  let valueAxes = targetWidget.locator("svg.dxc-chart .dxc-val-axis");
  await expect(valueAxes).toHaveCount(1);

  const axisTitles = targetWidget.locator(
    "svg.dxc-chart .dxc-val-axis .dxc-val-title text"
  );

  await expect(axisTitles.first()).toContainText(initialBatch);

  // 5. Open Filter popup, select another batch, but cancel
  await filterBtn.click();
  await selectBatchForDataPoint(page, dataPoint, additionalBatch);

  const cancelBtn = page
    .getByRole("button", { name: "CANCEL", exact: true })
    .or(page.getByRole("button", { name: "Cancel", exact: true }));

  if ((await cancelBtn.count()) > 0) {
    await cancelBtn.first().click();
  } else {
    await page.keyboard.press("Escape");
  }

  await page.waitForTimeout(1000);

  // 6. Verify the additional batch was not added
  valueAxes = targetWidget.locator("svg.dxc-chart .dxc-val-axis");
  await expect(valueAxes).toHaveCount(1);

  await expect(axisTitles.first()).toContainText(initialBatch);
});

//   page,
// }) => {
//   await addDataPointsInFavouriteDataPoints(page);
//   await attachSingleDataPointToWidget(page);
//   await setRunTimeFilter(page);
//   await setMultipleBatchSelection(page);
//   await switchToViewerAndSave(page, 2000);

//   const targetWidget = await getDroppedWidgetByUuid(
//     page,
//     WIDGETS.LINECHART
//   );

//   const filterBtn = targetWidget.locator(
//     '.widget-action-icons [title="Filter"]'
//   );
//   await filterBtn.click();

//   // Select all batches for Pressure
//   const availableBatchCount = await selectAllBatchesForDataPoint(
//     page,
//     "Pressure"
//   );

//   // Verify all batches are displayed
//   const valueAxes = targetWidget.locator(".dxc-val-axis");

//   await expect(valueAxes).toHaveCount(availableBatchCount, {
//     timeout: 15000,
//   });
// });
test("4. User selects All batches using Select All and verifies all batches are displayed in Line chart", async ({
  page,
}) => {
  await addDataPointsInFavouriteDataPoints(page);
  await attachSingleDataPointToWidget(page);
  await setRunTimeFilter(page);
  await setMultipleBatchSelection(page);
  await switchToViewerAndSave(page, 2000);

  const targetWidget = await getDroppedWidgetByUuid(
    page,
    WIDGETS.LINECHART
  );

  const dataPoint = DATA_POINTS.find(
    (item) => item === "Pressure"
  );

  if (!dataPoint) {
    throw new Error("Pressure data point was not found in DATA_POINTS.");
  }

  const filterBtn = targetWidget.locator(
    '.widget-action-icons [title="Filter"]'
  );
  await filterBtn.click();

  // Select all batches for the selected data point
  const availableBatchCount = await selectAllBatchesForDataPoint(
    page,
    dataPoint
  );

  // Verify all batches are displayed
  const valueAxes = targetWidget.locator(".dxc-val-axis");

  await expect(valueAxes).toHaveCount(availableBatchCount, {
    timeout: 15000,
  });
});
  
test("5. User verifies selected batches stay on the chart after page refresh", async ({
  page,
}) => {
  // 1. Add and attach datapoints
  await addDataPointsInFavouriteDataPoints(page);
  await attachDataPointsToWidget(page);

  // 2. Enable runtime filter
  await setRunTimeFilter(page);
  await setMultipleBatchSelection(page);

  // 3. Switch to Viewer & Save
  await switchToViewerAndSave(page, 2000);

  const targetWidget = await getDroppedWidgetByUuid(
    page,
    WIDGETS.LINECHART
  );

  // Calculate expected batch count
  const expectedBatchIds = DATA_POINTS.flatMap((_, index) => [
    `BATCH_A${String(index * 2).padStart(3, "0")}`,
    `BATCH_A${String(index * 2 + 1).padStart(3, "0")}`,
  ]);

  // 4. Apply batches
  await applyRuntimeFilter(page, targetWidget);
  await page.waitForTimeout(1500);

  // Verify all batches exist before refresh
  let valueAxes = targetWidget.locator(
    "svg.dxc-chart .dxc-val-axis"
  );
  await expect(valueAxes).toHaveCount(expectedBatchIds.length);

  // 5. Reload the page
  await page.reload({ waitUntil: "domcontentloaded" });
  await waitForDashboardLoaded(page, 2500);

  // 6. Verify all batches remain after refresh
  const reloadedWidget = await getDroppedWidgetByUuid(
    page,
    WIDGETS.LINECHART
  );

  valueAxes = reloadedWidget.locator(
    "svg.dxc-chart .dxc-val-axis"
  );
  await expect(valueAxes).toHaveCount(expectedBatchIds.length);

  const axisTitles = reloadedWidget.locator(
    "svg.dxc-chart .dxc-val-axis .dxc-val-title text"
  );

  await expect(axisTitles).toHaveCount(expectedBatchIds.length);

  // Verify each batch title
  for (const [index, expectedBatch] of expectedBatchIds.entries()) {
    await expect(axisTitles.nth(index)).toContainText(expectedBatch);
  }
});

});
