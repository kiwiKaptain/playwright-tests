import { Page } from "@playwright/test";

// =====================================================================
// GROUP WIDGET LOCATORS
// =====================================================================

export const GroupLocators = {
  /**
   * Visibility properties
   */
  visibleLabel: (page: Page) =>
    page.getByTestId("prop-label-visible"),

  visibleInput: (page: Page) =>
    page.getByTestId("prop-input-visible"),

  /**
   * Disabled properties
   */
  disabledLabel: (page: Page) =>
    page.getByTestId("prop-label-disabled"),

  disabledInput: (page: Page) =>
    page.getByTestId("prop-input-disabled"),


  /**
 * Border properties
 */

borderShowLabel: (page: Page) =>
  page.getByTestId("prop-label-border-show"),

borderShowInput: (page: Page) =>
  page.getByTestId("prop-input-border-show"),

borderWidthLabel: (page: Page) =>
  page.getByTestId("prop-label-border-width"),

borderWidthInput: (page: Page) =>
  page.getByTestId("prop-input-border-width"),

borderRadiusLabel: (page: Page) =>
  page.getByTestId("prop-label-border-radius"),

borderRadiusInput: (page: Page) =>
  page.getByTestId("prop-input-border-radius"),

borderStyleLabel: (page: Page) =>
  page.getByTestId("prop-label-border-style"),

borderStyleControl: (page: Page) =>
  page.getByTestId("prop-control-border-style"),

borderColorLabel: (page: Page) =>
  page.getByTestId("prop-label-border-color"),

borderColorInput: (page: Page) =>
  page.getByTestId("prop-input-border-color"),



/**
 * Background Image properties
 */
 backgroundImageSizeLabel: (page: Page) =>
    page.getByTestId("prop-label-background-image-size"),

  backgroundImageSizeControl: (page: Page) =>
    page.getByTestId("prop-control-background-image-size"),

  backgroundImageSizeContainOption: (page: Page) =>
    page.getByTestId("prop-option-background-image-size-contain"),
};
