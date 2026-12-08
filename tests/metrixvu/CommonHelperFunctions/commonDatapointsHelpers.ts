import { expect, Page, type Locator } from "@playwright/test";




export async function addDataPointsInFavouriteDataPoints(page: Page) {

  // Open Favourite Data Points
  await page.getByTestId("toolbar-favourite-button").click();

  // Open Selected Data Points
  await page.getByText("Selected Data Points").click();

  // Remove all existing selected data points if enabled
  const removeAllButton = page.getByRole("button", {
    name: "Remove all",
  });

  if (
    (await removeAllButton.count()) > 0 &&
    (await removeAllButton.isEnabled())
  ) {
    await removeAllButton.click();
  }

  // Navigate to Plant → DB → BatchData
  await page.getByText("Plant").click();
  await page.getByText("DB").click();
  await page.getByText("BatchData").click();

  // Add Humidity and Pressure
  await page.getByText("Humidity").click();
  await page.getByText("Pressure").first().click();

  // Search and add Temperature
  const searchBox = page.getByRole("textbox", {
    name: "Search data points...",
  });

  await searchBox.fill("Temperature");
  await searchBox.press("Enter");

  // await page.getByText("BatchData").click();
  await page.getByText("Temperature").first().click();

  
  // Save selected data points
  await page.getByRole("button", { name: "Save" }).click();
}
export async function attachDataPointsToWidget(page: Page) {

  await page.locator(".widget-interaction-shield").click();

  await page.getByTestId("panel-tab-datasource").click();

  // Only attach Pressure and Temperature
  const dataPoints = [
    "Pressure",
    "Temperature",
  ];

  for (const dataPoint of dataPoints) {

    // Add data point to widget
    await page.getByTestId(
      `favourite-add-btn-${dataPoint}`
    ).click();

    // Open filter selection
    await page.getByTestId(
      `selected-dp-filter-${dataPoint}`
    ).click();

    // Attach BatchFilter
    await page.getByTestId("attach-filter-modal").click();
    await page.getByTestId("attach-filter-tab-dynamic").click();
  //  await page.getByTestId("attach-filter-item-BatchFilter").click();
    await page.getByTestId("attach-filter-item-Datapoint Batch Filter").click();

    await page.getByTestId("attach-filter-save-btn").click();
  }

  // Close selected data points panel
  await page.getByTestId("selected-datapoints-close-btn").click();

  // Open Properties panel
  await page.getByTestId("panel-tab-properties").click();
}

export async function attachDataPointsWithNoneFilterToWidget(page: Page) {

  await page.locator(".widget-interaction-shield").click();

  await page.getByTestId("panel-tab-datasource").click();

  // Only attach Pressure and Temperature
  const dataPoints = [
    "Pressure",
    "Temperature",
  ];

  for (const dataPoint of dataPoints) {

    // Add data point to widget
    await page.getByTestId(
      `favourite-add-btn-${dataPoint}`
    ).click();

    // Open filter selection
    await page.getByTestId(
      `selected-dp-filter-${dataPoint}`
    ).click();

    // Attach BatchFilter
    await page.getByTestId("attach-filter-modal").click();
    await page.getByTestId("attach-filter-tab-dynamic").click();
    await page.getByTestId("attach-filter-item-none").click();
    await page.getByTestId("attach-filter-save-btn").click();
  }

  // Close selected data points panel
  await page.getByTestId("selected-datapoints-close-btn").click();

  // Open Properties panel
  await page.getByTestId("panel-tab-properties").click();
}



export async function attachSingleDataPointToWidget(page: Page) {

  await page.locator(".widget-interaction-shield").click();

  await page.getByTestId("panel-tab-datasource").click();

  const dataPoints = ["Pressure"];

  for (const dataPoint of dataPoints) {

    // Add data point to widget
    await page.getByTestId(`favourite-add-btn-${dataPoint}`).click();

    // Open filter selection
    await page.getByTestId(`selected-dp-filter-${dataPoint}`).click();

    // Attach BatchFilter
    await page.getByTestId("attach-filter-modal").click();
    await page.getByTestId("attach-filter-tab-dynamic").click();
    //await page.getByTestId("attach-filter-item-BatchFilter").click();
    await page.getByTestId("attach-filter-item-Datapoint Batch Filter").click();
    await page.getByTestId("attach-filter-save-btn").click();
  }

  await page.getByTestId("selected-datapoints-close-btn").click();

  await page.getByTestId("panel-tab-properties").click();
}




// export async function attachDataPointWithBatchFilter(
//   page: Page,
//   testId: string
// ) {
//   // Add data point to widget
//   await page.getByTestId(`favourite-add-btn-${testId}`).click();

//   // Open filter selection
//   await page.getByTestId(`selected-dp-filter-${testId}`).click();

//   // Attach BatchFilter
//   await page.getByTestId("attach-filter-modal").click();
//   await page.getByTestId("attach-filter-tab-dynamic").click();
//   await page.getByTestId("attach-filter-item-BatchFilter").click();
//   await page.getByTestId("attach-filter-save-btn").click();
// }




export async function selectBatchForDataPoint(
  page: Page,
  dataPointName: string,
  batchName: string
) {
  // Locate the data point card
  const dataPointCard = page
    .locator(".bg-gray-50\\/90")
    .filter({
      has: page.getByTitle(dataPointName, { exact: true }),
    });

  if ((await dataPointCard.count()) === 0) {
    throw new Error(
      `${dataPointName} data point card not found. ` +
        "Playwright might be stuck or the filter popup may not have loaded."
    );
  }

  // Open batch dropdown
  await dataPointCard
    .locator(".dx-texteditor-input-container")
    .click();

  // Locate the batch in the currently visible dropdown
  const batchOption = page
    .locator('.dx-list-items[role="listbox"]:visible')
    .locator('.dx-list-item[role="option"]')
    .filter({
      has: page.locator(".dx-item-content").getByText(batchName, {
        exact: true,
      }),
    });

  await expect(batchOption).toHaveCount(1);

  // Select batch
  await batchOption
    .locator(":scope > .dx-list-item-before-bag .dx-checkbox-container")
    .click();

  // Close dropdown
  await page.keyboard.press("Escape");
}

export async function applyRuntimeFilter(
  page: Page,
  targetWidget: Locator
) {
  // Open runtime filter
  const runtimeFilter = targetWidget.locator(
    '.widget-action-icons [title="Filter"]'
  );

  if ((await runtimeFilter.count()) === 0) {
    throw new Error(
      "Runtime Filter button not found. " +
        "Playwright might be stuck or the widget may not have loaded correctly."
    );
  }

  await runtimeFilter.click();

  // Select Pressure batches
  await selectBatchForDataPoint(page, "Pressure", "BATCH_A000");
  await selectBatchForDataPoint(page, "Pressure", "BATCH_A001");

  // Select Temperature batches
  await selectBatchForDataPoint(page, "Temperature", "BATCH_A002");
  await selectBatchForDataPoint(page, "Temperature", "BATCH_A003");

  // Enable Batch per data point
  await page.getByText("Batch per data point").click();

  // Save batch selections
  await page.getByRole("button", { name: "OK" }).click();
}
export async function applySingleDatapointToRuntimeFilter(
  page: Page,
  targetWidget: Locator
) {
  // Open runtime filter
  const runtimeFilter = targetWidget.locator(
    '.widget-action-icons [title="Filter"]'
  );

  if ((await runtimeFilter.count()) === 0) {
    throw new Error(
      "Runtime Filter button not found. " +
        "Playwright might be stuck or the widget may not have loaded correctly."
    );
  }

  await runtimeFilter.click();

  // Select Pressure batches
  await selectBatchForDataPoint(page, "Pressure", "BATCH_A000");
 
  // Enable Batch per data point
  await page.getByText("Batch per data point").click();

  // Save batch selections
  await page.getByRole("button", { name: "OK" }).click();
}
