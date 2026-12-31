import { expect, Page, type Locator } from "@playwright/test";




export const DATA_POINTS = ["Pressure", "Temperature"];

export async function addDataPointsInFavouriteDataPoints(
  page: Page,
  dataPoints: string[] = DATA_POINTS
) {
  await page.getByTestId("toolbar-favourite-button").click();

  await page.getByText("Selected Data Points").click();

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
  await page.getByText('Plant', { exact: true }).click();
  await page.locator('.dx-icon.dx-icon-spinright').click();
  await page.getByLabel('DB').getByText('DB').click();
  await page.locator('.dx-item.dx-treeview-item.dx-state-hover > .dx-icon.dx-icon-spinright').click();
  await page.getByLabel('DB').getByText('BatchData').click();
  // await page.getByText("Plant").click();
  // await page.getByText("Plant").click();
  // await page.locator("i").nth(1).click();
  // await page.getByLabel("DB").getByText("DB").click();
  // await page.locator("i").nth(3).click();

  await page.locator("div").filter({
    hasText: /^BatchData$/,
  }).first().click();

  // Search and add all data points dynamically
  const searchBox = page.getByRole("textbox", {
    name: "Search data points...",
  });

  for (const dataPoint of dataPoints) {
    await searchBox.fill(dataPoint);
    await searchBox.press("Enter");

    const locator = page.getByText(dataPoint, {
      exact: true,
    });

    if (await locator.count() === 0) {
      throw new Error(`Data point "${dataPoint}" not found.`);
    }

    await locator.first().click();
  }

  await page.getByRole("button", { name: "Save" }).click();
}
export async function attachDataPointsToWidget(
  page: Page,
  dataPoints: string[] = DATA_POINTS
) {
  await page.locator(".widget-interaction-shield").click();

  await page.getByTestId("panel-tab-datasource").click();

  for (const dataPoint of dataPoints) {
    await page.getByTestId(
      `favourite-add-btn-${dataPoint}`
    ).click();

    await page.getByTestId(
      `selected-dp-filter-${dataPoint}`
    ).click();

    await page.getByTestId("attach-filter-modal").click();
    await page.getByTestId("attach-filter-tab-dynamic").click();

    await page.getByTestId(
      "attach-filter-item-Datapoint Batch Filter"
    ).click();

    await page.getByTestId("attach-filter-save-btn").click();
  }

  await page.getByTestId("selected-datapoints-close-btn").click();

  await page.getByTestId("panel-tab-properties").click();
}

// export async function addDataPointsInFavouriteDataPoints(page: Page) {

//   // Open Favourite Data Points
//   await page.getByTestId("toolbar-favourite-button").click();

//   // Open Selected Data Points
//   await page.getByText("Selected Data Points").click();

//   // Remove all existing selected data points if enabled
//   const removeAllButton = page.getByRole("button", {
//     name: "Remove all",
//   });

//   if (
//     (await removeAllButton.count()) > 0 &&
//     (await removeAllButton.isEnabled())
//   ) {
//     await removeAllButton.click();
//   }

//   // Navigate to Plant → DB → BatchData
//   await page.getByText("Plant").click();
//   await page.getByText("Plant").click();
//   await page.locator("i").nth(1).click();
//   await page.getByLabel("DB").getByText("DB").click();
//   await page.locator("i").nth(3).click();

//   await page.locator("div").filter({
//     hasText: /^BatchData$/,
//   }).first().click();

//   // Add Humidity and Pressure
//   const dataPoints = ["Humidity", "Pressure"];

//   for (const dataPoint of dataPoints) {

//     const locator = page.getByText(dataPoint, { exact: true });

//     if (await locator.count() === 0) {
//       throw new Error(
//         `Data point "${dataPoint}" not found under Plant → DB → BatchData.`
//       );
//     }

//     await locator.first().click();
//   }

//   // Search and add Temperature
//   const searchBox = page.getByRole("textbox", {
//     name: "Search data points...",
//   });

//   await searchBox.fill("Temperature");
//   await searchBox.press("Enter");

//   const temperature = page.getByText("Temperature", {
//     exact: true,
//   });

//   if (await temperature.count() === 0) {
//     throw new Error(
//       'Data point "Temperature" not found under Plant → DB → BatchData.'
//     );
//   }

//   await temperature.first().click();

//   // Save selected data points
//   await page.getByRole("button", { name: "Save" }).click();
// }
// export async function attachDataPointsToWidget(page: Page) {

//   await page.locator(".widget-interaction-shield").click();

//   await page.getByTestId("panel-tab-datasource").click();

//   // Only attach Pressure and Temperature
//   const dataPoints = [
//     "Pressure",
//     "Temperature",
//   ];

//   for (const dataPoint of dataPoints) {

//     // Add data point to widget
//     await page.getByTestId(
//       `favourite-add-btn-${dataPoint}`
//     ).click();

//     // Open filter selection
//     await page.getByTestId(
//       `selected-dp-filter-${dataPoint}`
//     ).click();

//     // Attach BatchFilter
//     await page.getByTestId("attach-filter-modal").click();
//     await page.getByTestId("attach-filter-tab-dynamic").click();
//   //  await page.getByTestId("attach-filter-item-BatchFilter").click();
//     await page.getByTestId("attach-filter-item-Datapoint Batch Filter").click();

//     await page.getByTestId("attach-filter-save-btn").click();
//   }

//   // Close selected data points panel
//   await page.getByTestId("selected-datapoints-close-btn").click();

//   // Open Properties panel
//   await page.getByTestId("panel-tab-properties").click();
// }

export async function attachDataPointsWithNoneFilterToWidget(page: Page) {
await page.locator('div').filter({ hasText: /^Plant$/ }).nth(5).click();
await page.locator('i').nth(1).click();
await page.getByLabel('DB').getByText('DB').click();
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



export async function attachSingleDataPointWithNoneFilter(page: Page) {

  await page.locator(".widget-interaction-shield").click();

  await page.getByTestId("panel-tab-datasource").click();

  // Only attach Pressure and Temperature
  const dataPoints = [
 
    "Temperature"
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




export async function selectBatchForDataPoint(
  page: Page,
  dataPointName: string,
  batchName: string
) {
  // Locate the data point card
  // const dataPointCard = page
  //   .locator(".bg-gray-50\\/90")
  //   .filter({
  //     has: page.getByTitle(dataPointName, { exact: true }),
  //   });
  // Locate the data point card using its title
  const dataPointCard = page
    .getByTitle(dataPointName, { exact: true })
    .locator("xpath=ancestor::div[contains(@class, 'py-2.5')]")
    .first();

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


export async function selectAllBatchesForDataPoint(
  page: Page,
  dataPointName: string
): Promise<number> {
  // Locate the data point card
  const dataPointCard = page
    .locator("div.py-2\\.5")
    .filter({
      has: page.locator(`span[title="${dataPointName}"]`),
    });

  await expect(dataPointCard).toHaveCount(1);

  // Open batch dropdown
  await dataPointCard
    .locator(".dx-texteditor-input-container")
    .click();

  // Locate visible batch dropdown
  const batchDropdown = page
    .locator(".dx-overlay-content:visible")
    .filter({
      has: page.locator(".dx-list-select-all-checkbox"),
    });

  const batchOptions = batchDropdown.locator(
    '.dx-list-items[role="listbox"] .dx-list-item[role="option"]'
  );

  const selectAllCheckbox = batchDropdown.locator(
    ".dx-list-select-all-checkbox"
  );

  // Get available batch count
  const availableBatchCount = await batchOptions.count();

  if (availableBatchCount === 0) {
    throw new Error(
      `No batches available for ${dataPointName}. ` +
        "Playwright might be stuck or the batch dropdown may not have loaded."
    );
  }

  // Select all batches
  await selectAllCheckbox.click();

  // Verify all batches are selected
  await expect(selectAllCheckbox).toHaveAttribute(
    "aria-checked",
    "true"
  );

  const selectedBatchCheckboxes = batchOptions.locator(
    '.dx-list-select-checkbox[aria-checked="true"]'
  );

  await expect(selectedBatchCheckboxes).toHaveCount(
    availableBatchCount
  );

  // Close dropdown
  await page.keyboard.press("Escape");

  // Apply batch selection
  await page.getByRole("button", {
    name: "OK",
    exact: true,
  }).click();

  return availableBatchCount;
}

// export async function applyRuntimeFilter(
//   page: Page,
//   targetWidget: Locator
// ) {
//   // Open runtime filter
//   const runtimeFilter = targetWidget.locator(
//     '.widget-action-icons [title="Filter"]'
//   );

//   if ((await runtimeFilter.count()) === 0) {
//     throw new Error(
//       "Runtime Filter button not found. " +
//         "Playwright might be stuck or the widget may not have loaded correctly."
//     );
//   }

//   await runtimeFilter.click();

//   // Select Pressure batches
//   await selectBatchForDataPoint(page, "Pressure", "BATCH_A000");
//   await selectBatchForDataPoint(page, "Pressure", "BATCH_A001");

//   // Select Temperature batches
//   await selectBatchForDataPoint(page, "Temperature", "BATCH_A002");
//   await selectBatchForDataPoint(page, "Temperature", "BATCH_A003");

//   // Enable Batch per data point
//   await page.getByText("Batch per data point").click();

//   // Save batch selections
//   await page.getByRole("button", { name: "OK" }).click();
// }
// export async function applySingleDatapointToRuntimeFilter(
//   page: Page,
//   targetWidget: Locator
// ) {
//   // Open runtime filter
//   const runtimeFilter = targetWidget.locator(
//     '.widget-action-icons [title="Filter"]'
//   );

//   if ((await runtimeFilter.count()) === 0) {
//     throw new Error(
//       "Runtime Filter button not found. " +
//         "Playwright might be stuck or the widget may not have loaded correctly."
//     );
//   }

//   await runtimeFilter.click();

//   // Select Pressure batches
//   await selectBatchForDataPoint(page, "Pressure", "BATCH_A000");
 
//   // Enable Batch per data point
//   await page.getByText("Batch per data point").click();

//   // Save batch selections
//   await page.getByRole("button", { name: "OK" }).click();
// }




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

  // Select batches dynamically for each data point
  for (const [index, dataPoint] of DATA_POINTS.entries()) {
    await selectBatchForDataPoint(
      page,
      dataPoint,
      `BATCH_A${String(index * 2).padStart(3, "0")}`
    );

    await selectBatchForDataPoint(
      page,
      dataPoint,
      `BATCH_A${String(index * 2 + 1).padStart(3, "0")}`
    );
  }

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

  // Select first data point batch
  const dataPoint = DATA_POINTS[0];

  await selectBatchForDataPoint(
    page,
    dataPoint,
    "BATCH_A000"
  );

  // Enable Batch per data point
  await page.getByText("Batch per data point").click();

  // Save batch selections
  await page.getByRole("button", { name: "OK" }).click();
}
