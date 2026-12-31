
import { Page } from "@playwright/test";

// =====================================================================
// PROGRESS BAR LOCATORS
// =====================================================================

export const ProgressBarLocators = {
 

   // VALUE INDICATOR
  minLabel: (page: Page) => page.getByTestId("prop-label-min"),
  minInput: (page: Page) => page.getByTestId("prop-input-min"),

  maxLabel: (page: Page) => page.getByTestId("prop-label-max"),
  maxInput: (page: Page) => page.getByTestId("prop-input-max"),

  valueLabel: (page: Page) => page.getByTestId("prop-label-value"),
  valueInput: (page: Page) => page.getByTestId("prop-input-value"),

  unitLabel: (page: Page) => page.getByTestId("prop-label-unit"),
  unitInput: (page: Page) => page.getByTestId("prop-input-unit"),

  fontSizeLabel: (page: Page) => page.getByTestId("prop-label-font-size"),
  fontSizeInput: (page: Page) => page.getByTestId("prop-input-font-size"),

  textColorLabel: (page: Page) => page.getByTestId("prop-label-text-color"),
  textColorInput: (page: Page) => page.getByTestId("prop-input-text-color"),

  // GENERAL
  hintLabel: (page: Page) => page.getByTestId("prop-label-hint"),
  hintInput: (page: Page) => page.getByTestId("prop-input-hint"),

  showStatusBadgeLabel: (page: Page) => page.getByTestId("prop-label-show-status-badge"),

  gradientSettingLabel: (page: Page) => page.getByTestId("prop-label-gradient-setting-gradient"),
  gradientSettingInput: (page: Page) => page.getByTestId("prop-input-gradient-setting-gradient"),

  heightLabel: (page: Page) => page.getByTestId("prop-label-height"),
  heightInput: (page: Page) => page.getByTestId("prop-input-height"),

  horizontalAlignmentLabel: (page: Page) => page.getByTestId("prop-label-horizontal-alignment"),
  horizontalAlignmentRight: (page: Page) => page.getByTestId("prop-control-horizontal-alignment-right"),
horizontalAlignmentLeft: (page: Page) => page.getByTestId("prop-control-horizontal-alignment-left"),
  verticalAlignmentLabel: (page: Page) => page.getByTestId("prop-label-vertical-alignment"),
  verticalAlignmentBottom: (page: Page) => page.getByTestId("prop-control-vertical-alignment-bottom"),
  verticalAlignmentTop: (page: Page) => page.getByTestId("prop-control-vertical-alignment-top"),



    // BAR TRACK COLOUR
  barBackgroundColorLabel: (page: Page) => page.getByTestId("prop-label-bar-background-color"),
  barBackgroundColorInput: (page: Page) => page.getByTestId("prop-input-bar-background-color"),

  // BAR BORDER RADIUS
  borderRadiusLabel: (page: Page) => page.getByTestId("prop-label-border-radius"),
  borderRadiusInput: (page: Page) => page.getByTestId("prop-input-border-radius"),



  // TITLE ROTATE TEXT
titleRotateTextLabel: (page: Page) => page.getByTestId("prop-label-title-rotate-text"),
titleRotateTextInput: (page: Page) => page.getByTestId("prop-input-title-rotate-text"),
};
