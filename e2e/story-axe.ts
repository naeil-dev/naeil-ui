import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import axe from "axe-core";

// Firefox build 1572 has a cross-world ARIA reflection bug (microsoft/playwright#44135).
// The stories set aria-labelledby as an HTML attribute, so axe can read its IDs directly.
const standards = { ariaAttrs: { "aria-labelledby": { prop: null } } };
const firefoxSource = axe.source + "\n;axe.configure(" + JSON.stringify({ standards }) + ");";

export function storyAxe(page: Page) {
  const browser = page.context().browser();
  if (browser?.browserType().name() === "firefox" && browser.version() === "159.0") {
    return new AxeBuilder({ page, axeSource: firefoxSource });
  }
  return new AxeBuilder({ page });
}
