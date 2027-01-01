import { test, expect, Page, Locator } from "@playwright/test";
import { TEST_DATA } from "../../testData";
import {
  setRunTimeFilter,
  setMultipleBatchSelection,
  setSingleCursor,
  setMultipleCursor,
  setStackedPanes,
  setMultipleYAxes,
  uncheckStackedPanes,
  setMultipleAxesSpacing,
  setRelativeTime,
  setRelativeTimeMode,
  setYAxisMinMax,
  setYAxisPosition,
  setYAxisOffset,
  setXAxisTitleProperties,
  setYAxisTitleProperties,
  setXAxisLabelProperties,
  setYAxisLabelProperties,
  setXAxisTickProperties,
  setYAxisTickProperties,
  setXAxisGridProperties,
  setYAxisGridProperties,
  setMinorGridProperties,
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
  DATA_POINTS,
} from "../../CommonHelperFunctions/commonDatapointsHelpers";
import { RelativeTimeLocators } from "../../Locators/commonLocators";

const dashboardName = TEST_DATA.dashboards.dashboardNameForWidgetPropertiesTesting;
const WIDGETS = { AREACHART: "mi-area-chart" } as const;

/**
 * Helper to attach datapoints, enable runtime filter + multiple batch selection + multiple Y axes,
 * optionally apply a property or cursor/relative-time configuration, switch to Viewer & Save,
 * and apply the standard 4-batch runtime filter.
 */
async function setupMultipleAxisAreaChart(
  page: Page,
  configureProperty?: () => Promise<void>,
  shouldUncheckStackedPanes = false,
): Promise<Locator> {
  await addDataPointsInFavouriteDataPoints(page);
  await attachDataPointsToWidget(page);
  await setRunTimeFilter(page);
  await setMultipleBatchSelection(page);
  await setMultipleYAxes(page);

  if (shouldUncheckStackedPanes) {
    await uncheckStackedPanes(page);
  }

  if (configureProperty) {
    await configureProperty();
  }

  await page.locator("label").filter({ hasText: "Viewer" }).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();

  const targetWidget = await getDroppedWidgetByUuid(page, WIDGETS.AREACHART);
  await targetWidget.locator("svg.dxc-chart").waitFor({ state: "visible" });
  await expect(targetWidget.locator('[title="Filter"]')).toBeVisible();
  await applyRuntimeFilter(page, targetWidget);
  return targetWidget;
}

test.describe("MULTIPLE AXIS PROPERTIES - AREA-CHART Widget", () => {
  test.beforeEach(async ({ page }) => {
    test.setTimeout(120000);
    await login(page);
    const dashboardCard = await ensureDashboardExists(page, dashboardName);
    await openEditorAndClearCanvas(page, dashboardCard);

    // Create ONLY 1 AREACHART
    await setupWidgets(page, WIDGETS.AREACHART, 1);

    // Switch Property Mode to Advanced
    await switchToAdvancedMode(page);
  });

  test.afterEach(async ({ page }) => {
    await goToHomeAndVerify(page, dashboardName);
  });

  // test("1. User can change BATCH & FILTER properties for area chart widget in Light Mode", async ({
  //   page,
  // }) => {
  //   const targetWidget = await setupMultipleAxisAreaChart(page);

  //   const valueAxes = targetWidget.locator("svg.dxc-chart .dxc-val-axis");
  //   await expect(valueAxes).toHaveCount(4);

  //   const axisTitles = targetWidget.locator("svg.dxc-chart .dxc-val-axis .dxc-val-title text");
  //   await expect(axisTitles).toHaveCount(4);
  //   await expect(axisTitles.nth(0)).toContainText("BATCH_A000 (Pressu");
  //   await expect(axisTitles.nth(1)).toHaveText("BATCH_A001 (Pressure)");
  //   await expect(axisTitles.nth(2)).toContainText("BATCH_A002 (Tempe");
  //   await expect(axisTitles.nth(3)).toContainText("BATCH_A003 (Tempe");
  // });

test("1. User can change BATCH & FILTER properties for area chart widget in Light Mode", async ({
  page,
}) => {

  const targetWidget = await setupMultipleAxisAreaChart(page);

  // Expected axis titles based on selected data points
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

  test("2. User can add single cursor in TOOLS & CURSORS properties for area chart widget in Light Mode", async ({
    page,
  }) => {
    const targetWidget = await setupMultipleAxisAreaChart(page, () => setSingleCursor(page));

    const cursorLayer = targetWidget.locator(".mi-chart-cursor-layer");
    await expect(cursorLayer).toBeVisible();

    const cursorHit = cursorLayer.locator(".mi-chart-cursor-hit");
    await expect(cursorHit).toHaveCount(1);
    await expect(cursorHit.locator(".mi-chart-cursor-line")).toBeVisible();
    await expect(cursorHit.locator(".mi-chart-cursor-handle-top")).toBeVisible();
    await expect(cursorHit.locator(".mi-chart-cursor-handle-bottom")).toBeVisible();
  });

  test("3. User can add double cursor in TOOLS & CURSORS properties for area chart widget in Light Mode", async ({
    page,
  }) => {
    const targetWidget = await setupMultipleAxisAreaChart(page, () => setMultipleCursor(page));

    const doubleCursorLayer = targetWidget.locator(".mi-chart-double-cursor-layer");
    await expect(doubleCursorLayer).toBeVisible();

    const cursor1 = doubleCursorLayer.locator(".double-cursor-c1");
    const cursor2 = doubleCursorLayer.locator(".double-cursor-c2");
    await expect(cursor1).toBeVisible();
    await expect(cursor2).toBeVisible();
    await expect(cursor1.locator(".line-c1")).toBeVisible();
    await expect(cursor2.locator(".line-c2")).toBeVisible();
    await expect(cursor1.locator(".handle-c1").first()).toContainText("C1");
    await expect(cursor2.locator(".handle-c2").first()).toContainText("C2");
    await expect(doubleCursorLayer.locator(".mi-double-cursor-span")).toBeVisible();
    await expect(doubleCursorLayer.locator(".mi-double-cursor-span-pill")).toContainText("ΔT:");
  });

  // test("4. User can enable multiple Y axes properties for area chart widget in Light Mode", async ({
  //   page,
  // }) => {
  //   const targetWidget = await setupMultipleAxisAreaChart(page, undefined, true);

  //   const yAxes = targetWidget.locator(".dxc-val-axis");
  //   await expect(yAxes).toHaveCount(4);

  //   const yAxisTitles = targetWidget.locator(".dxc-val-axis .dxc-val-title text");
  //   await expect(yAxisTitles).toHaveText([
  //     "BATCH_A000 (Pressure)",
  //     "BATCH_A001 (Pressure)",
  //     "BATCH_A002 (Temperature)",
  //     "BATCH_A003 (Temperature)",
  //   ]);
  // });

test("4. User can enable multiple Y axes properties for area chart widget in Light Mode", async ({
  page,
}) => {

  const targetWidget = await setupMultipleAxisAreaChart(page, undefined, true);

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

  test("5. User can enable multiple axes spacing properties for area chart widget in Light Mode", async ({
    page,
  }) => {
    const targetWidget = await setupMultipleAxisAreaChart(
      page,
      () => setMultipleAxesSpacing(page, "100"),
      true,
    );

    const yAxes = targetWidget.locator(".dxc-val-axis");
    await expect(yAxes).toHaveCount(4);

    const firstAxisX = await yAxes.nth(0).evaluate((axis) => {
      return axis.querySelector(".dxc-val-line path")?.getBoundingClientRect().x;
    });
    const secondAxisX = await yAxes.nth(1).evaluate((axis) => {
      return axis.querySelector(".dxc-val-line path")?.getBoundingClientRect().x;
    });

    expect(firstAxisX).toBeDefined();
    expect(secondAxisX).toBeDefined();
    expect(Math.abs(secondAxisX! - firstAxisX!)).toBeGreaterThan(0);
  });

  test("6. User can enable Stacked Panes properties for area chart widget in Light Mode", async ({
    page,
  }) => {
    const targetWidget = await setupMultipleAxisAreaChart(page, () => setStackedPanes(page));

    const yAxes = targetWidget.locator(".dxc-val-axis");
    await expect(yAxes).toHaveCount(4);

    const axisYPositions = await yAxes.evaluateAll((axes) =>
      axes.map((axis) => Math.round(axis.getBoundingClientRect().y)),
    );
    expect(
      new Set(axisYPositions).size,
      "Stacked Panes should display Y-axes at different vertical positions.",
    ).toBeGreaterThan(1);
  });

  test("7. User can enable Relative Time properties to Overlay (Align each at 00:00) for area chart widget in Light Mode", async ({
    page,
  }) => {
    const targetWidget = await setupMultipleAxisAreaChart(page, async () => {
      await setRelativeTime(page);
      await expect(RelativeTimeLocators.relativeTime(page)).toHaveAttribute("aria-checked", "true");
    });

    const xAxisLabels = targetWidget.locator(".dxc-arg-elements text");
    await expect(xAxisLabels.first()).toBeVisible();
    await expect(xAxisLabels.first()).toHaveText("00:00:00");
  });

  test("8. User can set Relative Time Mode to Continuous (Offset from First Batch) for area chart widget in Light Mode", async ({
    page,
  }) => {
    const targetWidget = await setupMultipleAxisAreaChart(page, async () => {
      await setRelativeTime(page);
      await setRelativeTimeMode(page);
      await expect(RelativeTimeLocators.relativeTime(page)).toHaveAttribute("aria-checked", "true");
    });

    const runtimeFilter = targetWidget.locator('.widget-action-icons [title="Filter"]');
    await runtimeFilter.click();
    await page.getByText("BATCH_A000:26 Oct, 11:50→26 Oct, 13:").click();
    await page.getByText("BATCH_A001:26 Oct, 13:50→26 Oct, 15:").click();
    await page.getByText("BATCH_A002:26 Oct, 15:50→26 Oct, 17:").click();
    await page.getByText("BATCH_A003:26 Oct, 17:50→26 Oct, 19:").click();
    await page.getByRole("button", { name: "OK" }).click();

    const xAxisLabels = targetWidget.locator(".dxc-arg-elements text");
    await expect(xAxisLabels.first()).toBeVisible();
    const displayedTimeLabels = await xAxisLabels.allTextContents();
    expect(displayedTimeLabels[0]).toBe("11:50:00");
  });

  test("9. User can change y Axis Parameters - Min & Max properties for area chart widget in Light Mode", async ({
    page,
  }) => {
    const targetWidget = await setupMultipleAxisAreaChart(page, async () => {
      await setRelativeTime(page);
      await expect(RelativeTimeLocators.relativeTime(page)).toHaveAttribute("aria-checked", "true");
    });

    await page.getByTestId("settings-panel-toggle-btn").click();
    await targetWidget.locator("svg.dxc-chart").click();
    await setYAxisMinMax(page);
    await page.getByTestId("settings-panel-toggle-btn").click();

    const y1AxisLabels = targetWidget
      .locator('.dxc-val-elements[title="Drag horizontally to adjust Pressure axis position"]')
      .locator("> text");
    await expect(y1AxisLabels).toHaveText(["1","2","3"]);
  });

//   test("10. User can change y Axis Parameters - Position for area chart widget in Light Mode", async ({
//     page,
//   }) => {
//     const targetWidget = await setupMultipleAxisAreaChart(page, async () => {
//       await setRelativeTime(page);
//       await expect(RelativeTimeLocators.relativeTime(page)).toHaveAttribute("aria-checked", "true");
//     });

//     await page.getByTestId("settings-panel-toggle-btn").click();
//     await targetWidget.locator("svg.dxc-chart").click();
//     await setYAxisPosition(page);
//     await page.getByTestId("settings-panel-toggle-btn").click();

  
// const y2Axis = targetWidget.locator(".dxc-val-axis").filter({
//   hasText: "BATCH_A000",
// });

// await expect(y2Axis.locator(".dxc-val-title text")).toContainText(
//   "BATCH_A000 (Pressu..."
// );
//     const axisBox = await y2Axis.boundingBox();
//     const chartBox = await targetWidget.boundingBox();
//     expect(axisBox).not.toBeNull();
//     expect(chartBox).not.toBeNull();
//     expect(axisBox!.x + axisBox!.width / 2).toBeGreaterThan(chartBox!.x + chartBox!.width / 2);
//   });

test("10. User can change y Axis Parameters - Position for area chart widget in Light Mode", async ({
  page,
}) => {

  const targetWidget = await setupMultipleAxisAreaChart(page, async () => {
    await setRelativeTime(page);
    await expect(
      RelativeTimeLocators.relativeTime(page)
    ).toHaveAttribute("aria-checked", "true");
  });

  await page.getByTestId("settings-panel-toggle-btn").click();
  await targetWidget.locator("svg.dxc-chart").click();
  await setYAxisPosition(page);
  await page.getByTestId("settings-panel-toggle-btn").click();

  // Expected Y2 axis title
  const expectedAxisTitle = `BATCH_A000 (${DATA_POINTS[0]})`;

  // Locate Y2 axis
  const y2Axis = targetWidget.locator(".dxc-val-axis").filter({
    hasText: expectedAxisTitle.substring(0, 15),
  });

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
      axisBox.x + axisBox.width / 2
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

  // test("11. User can change y Axis Parameters - Offset properties for area chart widget in Light Mode", async ({
  //   page,
  // }) => {
  //   const targetWidget = await setupMultipleAxisAreaChart(page, async () => {
  //     await setRelativeTime(page);
  //     await expect(RelativeTimeLocators.relativeTime(page)).toHaveAttribute("aria-checked", "true");
  //   });

  //   await page.getByTestId("settings-panel-toggle-btn").click();
  //   await targetWidget.locator("svg.dxc-chart").click();
  //   await setYAxisOffset(page);
  //   await page.getByTestId("settings-panel-toggle-btn").click();

 
  // const yAxisTitle = targetWidget
  // .locator(".dxc-val-title text")
  // .filter({ hasText: "BATCH_A000" });


      
  //   await expect(yAxisTitle).toBeVisible();
  //   await expect(yAxisTitle).toHaveAttribute("x", "148");
  // });

test("11. User can change y Axis Parameters - Offset properties for area chart widget in Light Mode", async ({
  page,
}) => {

  const targetWidget = await setupMultipleAxisAreaChart(page, async () => {
    await setRelativeTime(page);
    await expect(
      RelativeTimeLocators.relativeTime(page)
    ).toHaveAttribute("aria-checked", "true");
  });

  await page.getByTestId("settings-panel-toggle-btn").click();
  await targetWidget.locator("svg.dxc-chart").click();
  await setYAxisOffset(page);
  await page.getByTestId("settings-panel-toggle-btn").click();

  // Expected Y-axis title
  const expectedAxisTitle = `BATCH_A000 (${DATA_POINTS[0]})`;

  const yAxisTitle = targetWidget
    .locator(".dxc-val-title text")
    .filter({ hasText: expectedAxisTitle.substring(0, 15) });

  try {
    // Verify Y-axis title is visible
    await expect(yAxisTitle).toBeVisible();

    // Verify Y-axis title position after applying Offset = 100
    await expect(yAxisTitle).toHaveAttribute("x", "148");

  } catch (error) {
    throw new Error(
      `Y-Axis Offset Verification Failed: Expected "${expectedAxisTitle}" axis title X position to be 148 after applying Offset = 100, but the position did not update correctly.\nOriginal Error: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
});

  test("12. User can change X-AXIS TITLE properties on multiple axis for area chart widget in Light Mode", async ({
    page,
  }) => {
    const targetWidget = await setupMultipleAxisAreaChart(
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

  test("13. User can change X-AXIS LABEL properties on multiple axis for area chart widget in Light Mode", async ({
    page,
  }) => {
    const targetWidget = await setupMultipleAxisAreaChart(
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

  test("14. User can change X-AXIS TICK properties on multiple axis for area chart widget in Light Mode", async ({
    page,
  }) => {
    const targetWidget = await setupMultipleAxisAreaChart(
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

 

  test("15. User can change X-AXIS GRID properties on multiple axis for area chart widget in Light Mode", async ({
    page,
  }) => {
    const targetWidget = await setupMultipleAxisAreaChart(
      page,
      () => setXAxisGridProperties(page, "rgb(2, 240, 172)"),
      true,
    );

    const xAxisGrid = targetWidget.locator(".dxc-arg-grid path, .dxc-arg-grid line");
    const gridCount = await xAxisGrid.count();
    expect(gridCount).toBeGreaterThan(0);

    for (let i = 0; i < gridCount; i++) {
      const stroke = await xAxisGrid.nth(i).getAttribute("stroke");
      expect(stroke).toContain("2, 240, 172");
    }




     
  });

  test("16. User can change Y-AXIS GRID properties on multiple axis for area chart widget in Light Mode", async ({
    page,
  }) => {
    const targetWidget = await setupMultipleAxisAreaChart(
      page,
      () => setYAxisGridProperties(page, "rgb(2, 240, 172)"),
      true,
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

  test("17. User can change MINOR GRID properties on multiple axis for area chart widget in Light Mode", async ({
    page,
  }) => {
    const targetWidget = await setupMultipleAxisAreaChart(
      page,
      () => setMinorGridProperties(page, "rgb(255, 165, 0)"),
      true,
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
