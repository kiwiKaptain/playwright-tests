import { test, expect, Page, Locator } from "@playwright/test";
import { TEST_DATA } from "../../testData";
import { setActionsProperties, setAppearance, setWidgetWidth, setColorTheme, setLayoutAndSpacing, setLegendProperties, setMinorGridProperties, setRotated, setRunTimeFilter, setSeriesType, setSubtitleProperties, setTitleProperties, setTooltipProperties, setXAxisGridProperties, setXAxisLabelProperties, setXAxisTickProperties, setXAxisTitleProperties, setYAxisGridProperties, setYAxisLabelProperties, setYAxisTickProperties, setYAxisTitleProperties, setActionsToNone, setMultipleBatchSelection, setSingleCursor, setMultipleCursor, setStackedPanes, setMultipleYAxes, uncheckStackedPanes, setMultipleAxesSpacing, setRelativeTime, setRelativeTimeMode, setYAxisMinMax, setYAxisPosition, setYAxisOffset, verifyLinkDashboardAction, verifyActionNone } from "../../CommonHelperFunctions/commonPropertiesHelpers";
import { login, ensureDashboardExists, openEditorAndClearCanvas, goToHomeAndVerify, turnDarkMode, switchToAdvancedMode } from "../../CommonHelperFunctions/commonDashboardSetupHelpers";
import { getDroppedWidgetByUuid, setupWidgets } from "../../CommonHelperFunctions/commonWidgetSetupHelpers";
import {  DATA_POINTS, addDataPointsInFavouriteDataPoints, applyRuntimeFilter, attachDataPointsToWidget, attachSingleDataPointToWidget } from "../../CommonHelperFunctions/commonDatapointsHelpers";
import { RelativeTimeLocators, StackedPanesLocators } from "../../Locators/commonLocators";

const dashboardName = TEST_DATA.dashboards.dashboardNameForWidgetPropertiesTesting;
const WIDGETS = { LINECHART: "mi-line-chart" } as const;
test.describe("MULTIPLE AXIS PROPERTIES - LINE-CHART Widget", () => {

    test.beforeEach(async ({ page }) => {
        test.setTimeout(120000);
        await login(page);
        const dashboardCard = await ensureDashboardExists(page, dashboardName);
        await openEditorAndClearCanvas(page, dashboardCard);
        // Create ONLY 1 LINECHART
        await setupWidgets(
            page,
            WIDGETS.LINECHART,
            1
        );


        // Switch Property Mode to Advanced
        await switchToAdvancedMode(page);
    });

    test.afterEach(async ({ page }) => {
        await goToHomeAndVerify(page, dashboardName);
    });

  


test("1. User can change BATCH & FILTER properties for line chart widget in Light Mode", async ({
  page,
}) => {

  // Add data points through Favourite Data Points
  await addDataPointsInFavouriteDataPoints(page);

  // Attach data points and BatchFilter to widget
  await attachDataPointsToWidget(page);

  await setRunTimeFilter(page);
  await setMultipleBatchSelection(page);

  // Switch to Viewer
  await page.locator("label").filter({ hasText: "Viewer" }).click();

  // Save
  await page.getByRole("button", { name: "Save", exact: true }).click();

  const targetWidget = await getDroppedWidgetByUuid(
    page,
    WIDGETS.LINECHART
  );

  // Verify runtime filter is visible
  const runtimeFilter = targetWidget.locator('[title="Filter"]');
  await expect(runtimeFilter).toBeVisible();

  // Configure runtime filter and select batches
  await applyRuntimeFilter(page, targetWidget);

  // Expected axes based on selected data points
  const expectedAxisTitles = DATA_POINTS.flatMap((dataPoint, index) => [
    `BATCH_A${String(index * 2).padStart(3, "0")} (${dataPoint})`,
    `BATCH_A${String(index * 2 + 1).padStart(3, "0")} (${dataPoint})`,
  ]);

  // Verify value axes count
  const valueAxes = targetWidget.locator(
    "svg.dxc-chart .dxc-val-axis"
  );

  await expect(valueAxes).toHaveCount(expectedAxisTitles.length);

  // Verify axis titles
  const axisTitles = targetWidget.locator(
    "svg.dxc-chart .dxc-val-axis .dxc-val-title text"
  );

  await expect(axisTitles).toHaveCount(expectedAxisTitles.length);


for (const [index, expectedTitle] of expectedAxisTitles.entries()) {
  try {
    await expect(axisTitles.nth(index)).toContainText(
      expectedTitle.substring(0, 15)
    );
  } catch (error) {
    throw new Error(
      `Expected batch title "${expectedTitle}" was not found or does not match.`
    );
  }
}
});

    test("2. User can add single cursor in TOOLS & CURSORS properties for line chart widget in Light Mode", async ({
        page,
    }) => {
        // Add data points through Favourite Data Points
        await addDataPointsInFavouriteDataPoints(page);

        // Attach data points and BatchFilter to widget
        await attachDataPointsToWidget(page);

        await setRunTimeFilter(page);
        await setMultipleBatchSelection(page);

        await setSingleCursor(page);

        // Switch to Viewer
        await page.locator("label").filter({ hasText: "Viewer" }).click();

        // Save
        await page.getByRole("button", { name: "Save", exact: true }).click();

        const targetWidget = await getDroppedWidgetByUuid(
            page,
            WIDGETS.LINECHART
        );

        // Verify runtime filter is visible
        const runtimeFilter = targetWidget.locator('[title="Filter"]');
        await expect(runtimeFilter).toBeVisible();
        // Configure runtime filter and select batches
        await applyRuntimeFilter(page, targetWidget);

        // Verify single cursor layer
        const cursorLayer = targetWidget.locator(".mi-chart-cursor-layer");

        if ((await cursorLayer.count()) === 0) {
            throw new Error(
                "Single cursor is not displayed on the line chart. Please verify the cursor settings and try rerunning the test case."
            );
        }

        await expect(cursorLayer).toBeVisible();

        // Verify exactly one cursor
        const cursorHit = cursorLayer.locator(".mi-chart-cursor-hit");

        if ((await cursorHit.count()) !== 1) {
            throw new Error(
                "Single cursor verification failed. Expected exactly one cursor to be displayed on the line chart."
            );
        }

        await expect(cursorHit).toBeVisible();

        // Verify cursor line
        const cursorLine = cursorHit.locator(".mi-chart-cursor-line");

        if ((await cursorLine.count()) === 0) {
            throw new Error(
                "Single cursor line is not displayed on the line chart. Please verify the cursor settings."
            );
        }

        await expect(cursorLine).toBeVisible();

        // Verify top and bottom handles
        const topHandle = cursorHit.locator(".mi-chart-cursor-handle-top");

        if ((await topHandle.count()) === 0) {
            throw new Error(
                "Single cursor top handle is not displayed on the line chart."
            );
        }

        await expect(topHandle).toBeVisible();

        const bottomHandle = cursorHit.locator(".mi-chart-cursor-handle-bottom");

        if ((await bottomHandle.count()) === 0) {
            throw new Error(
                "Single cursor bottom handle is not displayed on the line chart."
            );
        }

        await expect(bottomHandle).toBeVisible();
    });

    test("3. User can add double cursor in TOOLS & CURSORS properties for line chart widget in Light Mode", async ({
        page,
    }) => {
        // Add data points through Favourite Data Points
        await addDataPointsInFavouriteDataPoints(page);

        // Attach data points and BatchFilter to widget
        await attachDataPointsToWidget(page);

        await setRunTimeFilter(page);
        await setMultipleBatchSelection(page);

        await setMultipleCursor(page);

        // Switch to Viewer
        await page.locator("label").filter({ hasText: "Viewer" }).click();

        // Save
        await page.getByRole("button", { name: "Save", exact: true }).click();

        const targetWidget = await getDroppedWidgetByUuid(
            page,
            WIDGETS.LINECHART
        );

        // Verify runtime filter is visible
        const runtimeFilter = targetWidget.locator('[title="Filter"]');
        await expect(runtimeFilter).toBeVisible();
        // Configure runtime filter and select batches
        await applyRuntimeFilter(page, targetWidget);



        // Verify double cursor layer is visible
        const doubleCursorLayer = targetWidget.locator(
            ".mi-chart-double-cursor-layer"
        );

        await expect(doubleCursorLayer).toBeVisible();

        // Verify Cursor 1 and Cursor 2 are visible
        const cursor1 = doubleCursorLayer.locator(
            ".double-cursor-c1"
        );

        const cursor2 = doubleCursorLayer.locator(
            ".double-cursor-c2"
        );

        await expect(cursor1).toBeVisible();
        await expect(cursor2).toBeVisible();

        // Verify both cursor lines are visible
        await expect(
            cursor1.locator(".line-c1")
        ).toBeVisible();

        await expect(
            cursor2.locator(".line-c2")
        ).toBeVisible();

        // Verify C1 and C2 handles are displayed
        await expect(
            cursor1.locator(".handle-c1").first()
        ).toContainText("C1");

        await expect(
            cursor2.locator(".handle-c2").first()
        ).toContainText("C2");

        // Verify measurement interval span is visible
        await expect(
            doubleCursorLayer.locator(".mi-double-cursor-span")
        ).toBeVisible();

        // Verify time difference label
        await expect(
            doubleCursorLayer.locator(".mi-double-cursor-span-pill")
        ).toContainText("ΔT:");
    });



test("4. User can enable multiple Y axes properties for line chart widget in Light Mode", async ({
  page,
}) => {

  // Add data points through Favourite Data Points
  await addDataPointsInFavouriteDataPoints(page);

  // Attach data points and BatchFilter to widget
  await attachDataPointsToWidget(page);

  // Configure runtime filter properties
  await setRunTimeFilter(page);
  await setMultipleBatchSelection(page);

  // Enable multiple Y axes
  await setMultipleYAxes(page);

  // Disable Stacked Panes View
  await uncheckStackedPanes(page);

  // Switch to Viewer
  await page.locator("label").filter({ hasText: "Viewer" }).click();

  // Save dashboard
  await page.getByRole("button", { name: "Save", exact: true }).click();

  // Get Line Chart widget
  const targetWidget = await getDroppedWidgetByUuid(
    page,
    WIDGETS.LINECHART
  );

  // Verify runtime filter is visible
  await expect(
    targetWidget.locator('[title="Filter"]')
  ).toBeVisible();

  // Configure runtime filter and select batches
  await applyRuntimeFilter(page, targetWidget);

  // Expected Y-axis titles based on selected data points
  const expectedAxisTitles = DATA_POINTS.flatMap((dataPoint, index) => [
    `BATCH_A${String(index * 2).padStart(3, "0")} (${dataPoint})`,
    `BATCH_A${String(index * 2 + 1).padStart(3, "0")} (${dataPoint})`,
  ]);

  // Verify multiple Y axes are displayed
  const yAxes = targetWidget.locator(".dxc-val-axis");

  await expect(yAxes).toHaveCount(expectedAxisTitles.length);

  // Verify Y-axis titles
  const yAxisTitles = targetWidget.locator(
    ".dxc-val-axis .dxc-val-title text"
  );

  await expect(yAxisTitles).toHaveCount(expectedAxisTitles.length);

  for (const [index, expectedTitle] of expectedAxisTitles.entries()) {
    try {
      await expect(yAxisTitles.nth(index)).toContainText(
        expectedTitle.substring(0, 15)
      );
    } catch (error) {
      throw new Error(
        `Expected Y-axis title "${expectedTitle}" was not found or does not match.`
      );
    }
  }
});

    test("5. User can enable multiple axes spacing properties for line chart widget in Light Mode", async ({
        page,
    }) => {
        // Add data points through Favourite Data Points
        await addDataPointsInFavouriteDataPoints(page);

        // Attach data points and BatchFilter to widget
        await attachDataPointsToWidget(page);

        // Configure runtime filter properties
        await setRunTimeFilter(page);
        await setMultipleBatchSelection(page);

        // Enable multiple Y axes
        await setMultipleYAxes(page);

        // Set multiple axes spacing to 100
        await setMultipleAxesSpacing(page, "100");

        // Disable Stacked Panes View
        await uncheckStackedPanes(page);

        // Switch to Viewer
        await page.locator("label").filter({ hasText: "Viewer" }).click();

        // Save dashboard
        await page.getByRole("button", { name: "Save", exact: true }).click();

        // Get Line Chart widget
        const targetWidget = await getDroppedWidgetByUuid(
            page,
            WIDGETS.LINECHART
        );

        // Verify runtime filter is visible
        await expect(
            targetWidget.locator('[title="Filter"]')
        ).toBeVisible();

        // Configure runtime filter and select batches
        await applyRuntimeFilter(page, targetWidget);

        // Verify four Y-axes are displayed
        const yAxes = targetWidget.locator(".dxc-val-axis");

        await expect(yAxes).toHaveCount(4);

        // Verify Y-axis spacing is applied
        const firstYAxis = yAxes.nth(0);
        const secondYAxis = yAxes.nth(1);

        const firstAxisX = await firstYAxis.evaluate((axis) => {
            const path = axis.querySelector(".dxc-val-line path");
            return path?.getBoundingClientRect().x;
        });

        const secondAxisX = await secondYAxis.evaluate((axis) => {
            const path = axis.querySelector(".dxc-val-line path");
            return path?.getBoundingClientRect().x;
        });

        expect(firstAxisX).toBeDefined();
        expect(secondAxisX).toBeDefined();
        expect(Math.abs(secondAxisX! - firstAxisX!)).toBeGreaterThan(0);
    });

    test("6. User can enable Stacked Panes properties for line chart widget in Light Mode", async ({
        page,
    }) => {
        // Add data points through Favourite Data Points
        await addDataPointsInFavouriteDataPoints(page);

        // Attach data points and BatchFilter to widget
        await attachDataPointsToWidget(page);

        // Configure runtime filter properties
        await setRunTimeFilter(page);
        await setMultipleBatchSelection(page);

        // Enable Multiple Y Axes
        await setMultipleYAxes(page);

        // Enable Stacked Panes
        await setStackedPanes(page);


        // Switch to Viewer
        await page.locator("label").filter({ hasText: "Viewer" }).click();

        // Save dashboard
        await page.getByRole("button", { name: "Save", exact: true }).click();

        // Get Line Chart widget
        const targetWidget = await getDroppedWidgetByUuid(
            page,
            WIDGETS.LINECHART
        );

        // Verify runtime filter is visible
        await expect(
            targetWidget.locator('[title="Filter"]')
        ).toBeVisible();

        // Configure runtime filter and select batches
        await applyRuntimeFilter(page, targetWidget);
        // Verify Stacked Panes
        const yAxes = targetWidget.locator(".dxc-val-axis");

        // Verify Y-axes are displayed
        await expect(yAxes).toHaveCount(4);

        // Get the vertical positions of all Y-axes
        const axisYPositions = await yAxes.evaluateAll((axes) =>
            axes.map((axis) => axis.getBoundingClientRect().y)
        );

        // Verify that the Y-axes are positioned in separate panes
        const uniqueYPositions = new Set(
            axisYPositions.map((position) => Math.round(position))
        );

        expect(
            uniqueYPositions.size,
            "Stacked Panes should display Y-axes at different vertical positions."
        ).toBeGreaterThan(1);

    });

    test("7. User can enable Relative Time properties to Overlay (Align each at 00:00) for line chart widget in Light Mode", async ({
        page,
    }) => {
        // Add data points through Favourite Data Points
        await addDataPointsInFavouriteDataPoints(page);

        // Attach data points and BatchFilter to widget
        await attachDataPointsToWidget(page);

        // Configure runtime filter properties
        await setRunTimeFilter(page);
        await setMultipleBatchSelection(page);

        // Enable Relative Time
        await setRelativeTime(page);

        // Verify Relative Time is enabled
        await expect(
            RelativeTimeLocators.relativeTime(page)
        ).toHaveAttribute("aria-checked", "true");

        // Switch to Viewer
        await page.locator("label").filter({ hasText: "Viewer" }).click();

        // Save dashboard
        await page.getByRole("button", { name: "Save", exact: true }).click();

        // Get Line Chart widget
        const targetWidget = await getDroppedWidgetByUuid(
            page,
            WIDGETS.LINECHART
        );

        // Verify runtime filter is visible
        await expect(
            targetWidget.locator('[title="Filter"]')
        ).toBeVisible();

        // Configure runtime filter and select batches
        await applyRuntimeFilter(page, targetWidget);



        // Verify Relative Time - Overlay mode
        const xAxisLabels = targetWidget.locator(
            ".dxc-arg-elements text"
        );

        // Verify X-axis labels are displayed
        await expect(xAxisLabels.first()).toBeVisible();

        // Verify the first X-axis label starts at 00:00:00
        await expect(xAxisLabels.first()).toHaveText("00:00:00");


    });
    test("8. User can set Relative Time Mode to Continuous (Offset from First Batch) for line chart widget in Light Mode", async ({
        page,
    }) => {
        // Add data points through Favourite Data Points
        await addDataPointsInFavouriteDataPoints(page);

        // Attach data points and BatchFilter to widget
        await attachDataPointsToWidget(page);

        // Configure runtime filter properties
        await setRunTimeFilter(page);
        await setMultipleBatchSelection(page);

        // Enable Relative Time
        await setRelativeTime(page);

        // Set Relative Time Mode to Continuous (Offset from First)
        await setRelativeTimeMode(page);

        // Verify Relative Time is enabled
        await expect(
            RelativeTimeLocators.relativeTime(page)
        ).toHaveAttribute("aria-checked", "true");

        // Switch to Viewer
        await page.locator("label").filter({ hasText: "Viewer" }).click();

        // Save dashboard
        await page.getByRole("button", { name: "Save", exact: true }).click();

        // Get Line Chart widget
        const targetWidget = await getDroppedWidgetByUuid(
            page,
            WIDGETS.LINECHART
        );

        // Verify runtime filter is visible
        await expect(
            targetWidget.locator('[title="Filter"]')
        ).toBeVisible();

        // Configure runtime filter and select batches
        await applyRuntimeFilter(page, targetWidget);

        // Open runtime filter
        const runtimeFilter = targetWidget.locator(
            '.widget-action-icons [title="Filter"]'
        );
        await runtimeFilter.click();
        await page.getByText('BATCH_A000:26 Oct, 11:50→26 Oct, 13:').click();
        await page.getByText('BATCH_A001:26 Oct, 13:50→26 Oct, 15:').click();
        await page.getByText('BATCH_A002:26 Oct, 15:50→26 Oct, 17:').click();
        await page.getByText('BATCH_A003:26 Oct, 17:50→26 Oct, 19:').click();
        await page.getByRole('button', { name: 'OK' }).click();


        // Verify Continuous (Offset from First) time mode
        const xAxisLabels = targetWidget.locator(
            ".dxc-arg-elements text"
        );

        // Verify X-axis labels are visible
        await expect(xAxisLabels.first()).toBeVisible();

        // Get all displayed X-axis time labels
        const displayedTimeLabels = await xAxisLabels.allTextContents();

        // Verify the first displayed time starts around the first batch time
        expect(displayedTimeLabels[0]).toBe("11:50:00");




    });

    test("9. User can change y Axis Parameters - Min & Max properties for line chart widget in Light Mode", async ({
        page,
    }) => {

        // Add data points through Favourite Data Points
        await addDataPointsInFavouriteDataPoints(page);

        // Attach data points and BatchFilter to widget
        await attachDataPointsToWidget(page);

        // Configure runtime filter properties
        await setRunTimeFilter(page);
        await setMultipleBatchSelection(page);

        // Enable Relative Time
        await setRelativeTime(page);

        // Verify Relative Time is enabled
        await expect(
            RelativeTimeLocators.relativeTime(page)
        ).toHaveAttribute("aria-checked", "true");

        // Switch to Viewer
        await page.locator("label").filter({ hasText: "Viewer" }).click();

        // Save dashboard
        await page.getByRole("button", { name: "Save", exact: true }).click();

        // Get Line Chart widget
        const targetWidget = await getDroppedWidgetByUuid(
            page,
            WIDGETS.LINECHART
        );

        // Verify runtime filter is visible
        await expect(
            targetWidget.locator('[title="Filter"]')
        ).toBeVisible();

        // Configure runtime filter and select batches
        await applyRuntimeFilter(page, targetWidget);

        await page.getByTestId('settings-panel-toggle-btn').click();
        await page.locator('.mi-line-chart-container').click();
        await setYAxisMinMax(page);

        await page.getByTestId('settings-panel-toggle-btn').click();

        // Verify Pressure Y-Axis tick labels
        const y1AxisLabels = targetWidget
            .locator('.dxc-val-elements[title="Drag horizontally to adjust Pressure axis position"]')
            .locator("> text");

        try {
            await expect(y1AxisLabels).toHaveText(["1", "2", "3"]);

        } catch (error) {
            throw new Error(
                `Y1 Axis Verification Failed: Pressure axis should display tick labels [1, 2, 3].\nOriginal Error: ${error instanceof Error ? error.message : String(error)
                }`
            );
        }
    });

 
test("10. User can change y Axis Parameters - Position for line chart widget in Light Mode", async ({
  page,
}) => {

  // Add data points through Favourite Data Points
  await addDataPointsInFavouriteDataPoints(page);

  // Attach data points and BatchFilter to widget
  await attachDataPointsToWidget(page);

  // Configure runtime filter properties
  await setRunTimeFilter(page);
  await setMultipleBatchSelection(page);

  // Enable Relative Time
  await setRelativeTime(page);

  // Verify Relative Time is enabled
  await expect(
    RelativeTimeLocators.relativeTime(page)
  ).toHaveAttribute("aria-checked", "true");

  // Switch to Viewer
  await page.locator("label").filter({ hasText: "Viewer" }).click();

  // Save dashboard
  await page.getByRole("button", { name: "Save", exact: true }).click();

  // Get Line Chart widget
  const targetWidget = await getDroppedWidgetByUuid(
    page,
    WIDGETS.LINECHART
  );

  // Verify runtime filter is visible
  await expect(
    targetWidget.locator('[title="Filter"]')
  ).toBeVisible();

  // Configure runtime filter and select batches
  await applyRuntimeFilter(page, targetWidget);

  // Open settings panel
  await page.getByTestId("settings-panel-toggle-btn").click();
  await page.locator(".mi-line-chart-container").click();
  await setYAxisPosition(page);

  // Close settings panel
  await page.getByTestId("settings-panel-toggle-btn").click();

  // Expected Y2 axis title
  const expectedAxisTitle = `BATCH_A000 (${DATA_POINTS[0]})`;

  // Locate Y2 axis
  const y2Axis = targetWidget
    .locator(".dxc-val-axis")
    .filter({ hasText: expectedAxisTitle.substring(0, 15) });

  try {
    // Verify Y2 axis exists
    await expect(y2Axis).toHaveCount(1);

    // Verify Y2 axis title
    await expect(
      y2Axis.locator(".dxc-val-title text")
    ).toContainText(expectedAxisTitle.substring(0, 15));

    // Verify Y2 axis is positioned on the right
    const axisBox = await y2Axis.boundingBox();
    const chartBox = await targetWidget.boundingBox();

    if (!axisBox || !chartBox) {
      throw new Error("Unable to retrieve Y2 axis or chart position.");
    }

    expect(
      axisBox.x + axisBox.width / 2,
      "Y-Axis position has not shifted to the RIGHT (Y2)."
    ).toBeGreaterThan(
      chartBox.x + chartBox.width / 2
    );

  } catch (error) {
    throw new Error(
      `Y-Axis Position Verification Failed: Y-Axis for "${expectedAxisTitle}" has not shifted to the RIGHT (Y2), or the expected Y2 axis could not be verified.\nOriginal Error: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
});

 
test("11. User can change y Axis Parameters - Offset properties for line chart widget in Light Mode", async ({
  page,
}) => {

  // Add data points through Favourite Data Points
  await addDataPointsInFavouriteDataPoints(page);

  // Attach data points and BatchFilter to widget
  await attachDataPointsToWidget(page);

  // Configure runtime filter properties
  await setRunTimeFilter(page);
  await setMultipleBatchSelection(page);

  // Enable Relative Time
  await setRelativeTime(page);

  // Verify Relative Time is enabled
  await expect(
    RelativeTimeLocators.relativeTime(page)
  ).toHaveAttribute("aria-checked", "true");

  // Switch to Viewer
  await page.locator("label").filter({ hasText: "Viewer" }).click();

  // Save dashboard
  await page.getByRole("button", { name: "Save", exact: true }).click();

  // Get Line Chart widget
  const targetWidget = await getDroppedWidgetByUuid(
    page,
    WIDGETS.LINECHART
  );

  // Verify runtime filter is visible
  await expect(
    targetWidget.locator('[title="Filter"]')
  ).toBeVisible();

  // Configure runtime filter and select batches
  await applyRuntimeFilter(page, targetWidget);

  await page.getByTestId("settings-panel-toggle-btn").click();
  await page.locator(".mi-line-chart-container").click();
  await setYAxisOffset(page);

  await page.getByTestId("settings-panel-toggle-btn").click();

  // Verify Y-Axis Offset
  const expectedAxisTitle = `BATCH_A000 (${DATA_POINTS[0]})`;

  const yAxisTitle = targetWidget
    .locator(".dxc-val-title text")
    .filter({ hasText: expectedAxisTitle.substring(0, 15) });

  try {
    // Verify Y-Axis title is visible
    await expect(yAxisTitle).toBeVisible();

    // Verify Y-Axis title position after applying Offset = 100
    await expect(yAxisTitle).toHaveAttribute("x", "148");

  } catch (error) {
    throw new Error(
      `Y-Axis Offset Verification Failed: Expected "${expectedAxisTitle}" axis title X position to be 148 after applying Offset = 100, but the position did not update correctly.\nOriginal Error: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
});

    /**
     * Helper to attach datapoints, enable runtime filter + multiple batch selection + multiple Y axes,
     * apply a specific axis/grid/tick/label/title property, switch to Viewer & Save, and apply runtime filter.
     */
    async function setupMultipleAxisWithProperty(
        page: Page,
        configureProperty: () => Promise<void>,
        shouldUncheckStackedPanes = true,
    ): Promise<Locator> {
        await addDataPointsInFavouriteDataPoints(page);
        await attachDataPointsToWidget(page);
        await setRunTimeFilter(page);
        await setMultipleBatchSelection(page);
        await setMultipleYAxes(page);
        if (shouldUncheckStackedPanes) {
            await uncheckStackedPanes(page);
        }

        await configureProperty();

        await page.locator("label").filter({ hasText: "Viewer" }).click();
        await page.getByRole("button", { name: "Save", exact: true }).click();

        const targetWidget = await getDroppedWidgetByUuid(page, WIDGETS.LINECHART);
        await targetWidget.locator(".mi-line-chart-container").waitFor({ state: "visible" });
        await expect(targetWidget.locator('[title="Filter"]')).toBeVisible();
        await applyRuntimeFilter(page, targetWidget);
        return targetWidget;
    }

    test("12. User can change X-AXIS TITLE properties on multiple axis for line chart widget in Light Mode", async ({
        page,
    }) => {
        const targetWidget = await setupMultipleAxisWithProperty(
            page,
            () => setXAxisTitleProperties(page, "X-Axis Sample Title", "rgb(255, 0, 0)", "20", "700"),
            false,
        );

        const xAxisTitle = targetWidget.locator(".dxc-arg-axis .dxc-arg-title text");
        await expect(xAxisTitle).toHaveCount(1);
        await expect(xAxisTitle).toHaveText("X-Axis Sample Title");
        await expect(xAxisTitle).toHaveCSS("fill", "rgb(255, 0, 0)");
        await expect(xAxisTitle).toHaveCSS("font-size", "20px");
        await expect(xAxisTitle).toHaveCSS("font-weight", "700");
    });

  

    test("13. User can change X-AXIS LABEL properties on multiple axis for line chart widget in Light Mode", async ({
        page,
    }) => {
        const targetWidget = await setupMultipleAxisWithProperty(
            page,
            () => setXAxisLabelProperties(page, "rgb(255, 165, 0)", "16", "700"),
            false,
        );

        const xAxisLabels = targetWidget.locator(".dxc-arg-axis .dxc-arg-elements text");
        const labelCount = await xAxisLabels.count();
      
        for (let i = 0; i < labelCount; i++) {
            await expect(xAxisLabels.nth(i)).toHaveCSS("fill", "rgb(255, 165, 0)");
            await expect(xAxisLabels.nth(i)).toHaveCSS("font-size", "16px");
            await expect(xAxisLabels.nth(i)).toHaveCSS("font-weight", "700");
        }
    });

   

    test("14. User can change X-AXIS TICK properties on multiple axis for line chart widget in Light Mode", async ({
        page,
    }) => {
        const targetWidget = await setupMultipleAxisWithProperty(
            page,
            () => setXAxisTickProperties(page, "rgb(255, 0, 255)"),
            false,
        );

        const xAxisTicks = targetWidget.locator('.dxc-arg-axis .dxc-arg-line path[opacity="1"]');
        const tickCount = await xAxisTicks.count();
        expect(tickCount).toBeGreaterThan(0);

        for (let i = 0; i < tickCount; i++) {
            const stroke = await xAxisTicks.nth(i).getAttribute("stroke");
            expect(stroke).toContain("255, 0, 255");
        }
    });

   

    test("15. User can change X-AXIS GRID properties on multiple axis for line chart widget in Light Mode", async ({
        page,
    }) => {
        const targetWidget = await setupMultipleAxisWithProperty(page, () =>
            setXAxisGridProperties(page, "rgb(2, 240, 172)"),
        );

        const xAxisGrid = targetWidget.locator(".dxc-arg-grid path, .dxc-arg-grid line");
        const gridCount = await xAxisGrid.count();
        expect(gridCount).toBeGreaterThan(0);

        for (let i = 0; i < gridCount; i++) {
            const stroke = await xAxisGrid.nth(i).getAttribute("stroke");
            expect(stroke).toContain("2, 240, 172");
        }
    });

    test("16. User can change Y-AXIS GRID properties on multiple axis for line chart widget in Light Mode", async ({
        page,
    }) => {
        const targetWidget = await setupMultipleAxisWithProperty(page, () =>
            setYAxisGridProperties(page, "rgb(2, 240, 172)"),
        );

        const yAxisGridGroups = targetWidget.locator(".dxc-val-grid");
        await expect(yAxisGridGroups).toHaveCount(4);

        const yAxisGrid = targetWidget.locator(".dxc-val-grid path, .dxc-val-grid line");
        const gridCount = await yAxisGrid.count();
        expect(gridCount).toBeGreaterThan(0);

        for (let i = 0; i < gridCount; i++) {
            const stroke = await yAxisGrid.nth(i).getAttribute("stroke");
            expect(stroke).toContain("2, 240, 172");
        }
    });

    test("17. User can change MINOR GRID properties on multiple axis for line chart widget in Light Mode", async ({
        page,
    }) => {
      
        const targetWidget = await setupMultipleAxisWithProperty(page, () =>
            setMinorGridProperties(page, "rgb(255, 165, 0)"),
        );

        const yAxisGridGroups = targetWidget.locator(".dxc-val-grid");
        await expect(yAxisGridGroups).toHaveCount(4);

        await expect
            .poll(async () =>
                yAxisGridGroups.evaluateAll((groups) =>
                    groups.every((group) =>
                        Array.from(group.querySelectorAll("path")).every(
                            (path) => path.getAttribute("stroke") === "rgba(255, 165, 0, 1)",
                        ),
                    ),
                ),
            )
            .toBe(true);
    });

});









