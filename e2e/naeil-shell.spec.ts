import { test, expect } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { storyAxe } from "./story-axe";

for (const service of ["abstorm", "home", "estimate", "jev"]) for (const locale of ["ko", "ja", "en"]) for (const width of [1440, 390]) for (const colorScheme of ["light", "dark"] as const) {
  test(`shell rhythm ${service}/${locale}/${width}/OS-${colorScheme}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ colorScheme });
    // Each test has a fresh context: no theme storage, even when the OS prefers light.
    await page.goto(`/iframe.html?id=brand-naeilserviceshell--${service}&viewMode=story&shellLocale=${locale}`);
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(page.locator("main h1")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const values = await page.evaluate(() => {
      const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      const header = box("[data-naeil-header]"), title = box("main h1"), description = box(".ui-page-description");
      const pageHeader = box(".ui-page-header"), content = box("[data-shell-content]"), footer = box("[data-naeil-footer]");
      const titleStyle = getComputedStyle(document.querySelector("main h1")!);
      return { headerTitle: title.top - header.bottom, titleDescription: description.top - title.bottom,
        headerContent: content.top - pageHeader.bottom, contentFooter: footer.top - content.bottom,
        fontSize: titleStyle.fontSize, lineHeight: titleStyle.lineHeight, weight: titleStyle.fontWeight,
        body: getComputedStyle(document.body).fontSize, lang: document.documentElement.lang,
        theme: document.documentElement.className, stored: localStorage.getItem("theme"),
        overflow: document.documentElement.scrollWidth > document.documentElement.getBoundingClientRect().width,
      };
    });
    expect(values).toMatchObject({ headerTitle: 48, titleDescription: 12, headerContent: 32,
      fontSize: "32px", lineHeight: "42px", weight: "600", body: "16px", lang: locale, theme: "dark", stored: null, overflow: false });
    expect(values.contentFooter).toBeGreaterThanOrEqual(95.99);
    expect(await page.locator("footer").evaluate(e => e.getBoundingClientRect().bottom)).toBeCloseTo(900, 2);
    const path = info.outputPath("measurements.json"); mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, JSON.stringify(values, null, 2));
    if (service === "estimate" && locale === "ko" && colorScheme === "light") {
      await page.screenshot({ path: info.outputPath(width === 1440 ? "desktop.png" : "mobile.png"), fullPage: true });
    }
  });
}

test("skip link focuses main, theme changes persist, and shared account works", async ({ page }) => {
  await page.goto('/iframe.html?id=brand-naeilserviceshell--home&viewMode=story&shellLocale=en');
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.keyboard.press("Tab");
  await expect(page.locator('.ui-skip-link')).toBeFocused();
  await expect(page.locator('.ui-skip-link')).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator('main')).toBeFocused();
  await page.getByRole('button', { name: 'Switch to light theme', exact: true }).click();
  await expect(page.locator('html')).toHaveClass(/light/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/light/);
  await page.locator('[data-naeil-account-trigger]').click();
  await page.getByRole('menuitem', { name: 'Log out', exact: true }).click();
  await expect(page.locator('main [role="status"]')).toHaveText('Signed out');
  await expect(page.locator('[data-app-toolbar] a[href="/login"]')).toBeVisible();
});

test("page header action runs from the keyboard", async ({ page }) => {
  await page.goto('/iframe.html?id=brand-naeilserviceshell--estimate&viewMode=story&shellLocale=en');
  const action = page.locator('main .ui-page-header-actions button');
  const status = page.locator('main').getByRole('status');
  await expect(status).toBeEmpty();
  await action.focus();
  await expect(action).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(status).toHaveText('New estimate');
});

test("recorded Home login has no footer or redundant account control", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto('/iframe.html?id=brand-naeilserviceshell--home&viewMode=story&shellLocale=ja&shellAuth=out&noFooter&loginPage');
  await expect(page.locator('main')).toBeVisible();
  await expect(page.locator('footer')).toHaveCount(0);
  await page.locator('.ui-navigation-toggle').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.locator('[data-naeil-account-state]')).toHaveCount(0);
});

for (const [locale,label] of [['ko','로그인'],['ja','ログイン'],['en','Log in']]) for (const width of [1440,390]) {
  test(`shell owns signed-out login presentation ${locale}/${width}`, async ({page}) => {
    await page.setViewportSize({width,height:900});
    await page.goto(`/iframe.html?id=brand-naeilserviceshell--abstorm&viewMode=story&shellLocale=${locale}&shellAuth=out`);
    if (width===390) await page.locator('.ui-navigation-toggle').click();
    const control=page.getByRole('link',{name:label,exact:true});
    await expect(control).toBeVisible(); await expect(control).toHaveAttribute('href','/login');
    await control.click(); await expect(page.locator('main [role="status"]')).toHaveText('/login');
  });
}

test("shared header theme choice writes a host-only preference on loopback", async ({ page }) => {
  await page.goto('/iframe.html?id=brand-naeilserviceshell--home&viewMode=story&shellLocale=en');
  await page.getByRole('button', { name: 'Switch to light theme', exact: true }).click();
  await expect(page.locator('html')).toHaveClass(/light/);
  expect((await page.context().cookies()).find(cookie => cookie.name === 'naeil_theme_v1')).toMatchObject({ value: 'light', domain: '127.0.0.1', path: '/', sameSite: 'Lax' });
});

const workspaceStory = (locale = "ko", suffix = "") => `/iframe.html?id=brand-naeilserviceshell--deck-workspace-layout&viewMode=story&shellLocale=${locale}${suffix}`;
for (const [width, colorScheme, island] of [[1440, "light", false], [1440, "dark", false], [390, "light", false], [390, "dark", false], [1440, "dark", true], [390, "dark", true]] as const) {
  test(`workspace layout frame ${width}/OS-${colorScheme}${island ? "/island" : ""}`, async ({ page }, info) => {
    const height = width === 1440 ? 900 : 844;
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme });
    await page.goto(workspaceStory("ko", island ? "&island" : ""));
    if (island) await expect(page.locator("main > [data-island-target]")).toHaveCSS("display", "contents");
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(page.locator("main .ui-workspace-bar h1")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const values = await page.evaluate(() => {
      const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      const header = box("[data-naeil-header]"), main = box("main"), bar = box(".ui-workspace-bar");
      const title = getComputedStyle(document.querySelector("main h1")!);
      const panels = Array.from(document.querySelectorAll<HTMLElement>("[data-deck-panel]"), panel => ({
        scrolls: panel.scrollHeight > panel.clientHeight + 1, overflowY: getComputedStyle(panel).overflowY }));
      return { headerMain: main.top - header.bottom, mainBottom: main.bottom, barTop: bar.top - main.top, barHeight: bar.height,
        scrollHeight: document.documentElement.scrollHeight, footers: document.querySelectorAll("footer").length,
        mains: document.querySelectorAll("main").length, h1s: document.querySelectorAll("main h1").length,
        fontSize: title.fontSize, lineHeight: title.lineHeight, weight: title.fontWeight, panels,
        overflow: document.documentElement.scrollWidth > document.documentElement.getBoundingClientRect().width };
    });
    expect(values).toMatchObject({ footers: 0, mains: 1, h1s: 1, fontSize: "16px", lineHeight: "25px", weight: "600", overflow: false, barTop: 0 });
    // Default bar: one control height + 12px = 52px (56px where the control height is 44px at narrow widths).
    expect(values.barHeight).toBe(width === 1440 ? 52 : 56);
    expect(Math.abs(values.headerMain)).toBeLessThanOrEqual(0.5);
    if (width === 1440) {
      // Exactly the remaining viewport: no page scroll; each panel scrolls on its own.
      expect(Math.abs(values.mainBottom - height)).toBeLessThanOrEqual(0.5);
      expect(values.scrollHeight).toBeLessThanOrEqual(height);
      expect(values.panels.map(panel => panel.overflowY)).toEqual(["auto", "auto", "auto"]);
      expect(values.panels.every(panel => panel.scrolls)).toBe(true);
      const chat = page.locator('[data-deck-panel="chat"]');
      await chat.hover(); await page.mouse.wheel(0, 400);
      await expect.poll(() => chat.evaluate(panel => panel.scrollTop)).toBeGreaterThan(0);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
    } else {
      // Narrow screens: panels stack at natural height and the page scrolls.
      expect(values.panels.map(panel => panel.overflowY)).toEqual(["visible", "visible", "visible"]);
      expect(values.scrollHeight).toBeGreaterThan(height);
      expect(values.mainBottom).toBeGreaterThanOrEqual(height - 0.5);
    }
    const path = info.outputPath("measurements.json"); mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, JSON.stringify(values, null, 2));
  });
}

test("workspace skip link focuses main and the work bar action is keyboard reachable", async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(workspaceStory("en"));
  await expect(page.locator("main h1")).toHaveText("Quarterly report deck");
  // WebKit moves Tab focus to links only with Option held.
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
  await expect(page.locator(".ui-skip-link")).toBeFocused();
  await expect(page.locator(".ui-skip-link")).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  const action = page.locator("main .ui-workspace-bar-actions button");
  await action.focus();
  await expect(action).toBeFocused();
  expect(await action.evaluate(button => getComputedStyle(button).outlineStyle !== "none" || getComputedStyle(button).boxShadow !== "none")).toBe(true);
  // Scrollable panels are keyboard reachable (tabIndex=0 in the example); the workspace main has no axe violations.
  await page.locator('[data-deck-panel="outline"]').focus();
  await expect(page.locator('[data-deck-panel="outline"]')).toBeFocused();
  // Storybook's own a11y addon may still be running axe in the same frame; wait for it instead of failing.
  await expect.poll(async () => {
    try { return (await storyAxe(page).include("main").analyze()).violations; }
    catch (error) { if (String(error).includes("Axe is already running")) return "busy"; throw error; }
  }).toEqual([]);
});

test("workspace work area spans the viewport with the standard gutter; the header keeps its frame", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(workspaceStory("en"));
  await expect(page.locator("main h1")).toBeVisible();
  const values = await page.evaluate(() => {
    const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
    // The fixed header spans the area left of the scrollbar gutter (clientWidth can include an empty gutter).
    return { width: document.querySelector("[data-naeil-header]")!.getBoundingClientRect().right, bar: box(".ui-workspace-bar"), panels: box("[data-deck-panels]"),
      headerFrame: box("[data-naeil-header] .ui-navigation-frame") };
  });
  for (const area of [values.bar, values.panels]) {
    expect(area.left).toBeCloseTo(40, 1); // clamp(16px, 2.4vw, 40px) at 1920
    expect(values.width - area.right).toBeCloseTo(40, 1);
  }
  expect(values.headerFrame.width).toBeCloseTo(1600, 1);
});

/** Pixels of the visible viewport, decoded in a blank page so the measured page stays untouched. */
async function viewportPixel(page: import("@playwright/test").Page, points: [number, number][]) {
  const data = (await page.screenshot()).toString("base64");
  const decoder = await page.context().newPage();
  try {
    return await decoder.evaluate(async ({ data, points }) => {
      const image = new Image(); image.src = `data:image/png;base64,${data}`; await image.decode();
      const canvas = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height });
      const context = canvas.getContext("2d")!; context.drawImage(image, 0, 0);
      return points.map(([x, y]) => [...context.getImageData(x, y, 1, 1).data]);
    }, { data, points });
  } finally { await decoder.close(); }
}
for (const colorScheme of ["light", "dark"]) test(`workspace keeps the header in place and shows the same scrollbar strip as a scrolling page (${colorScheme})`, async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  if (colorScheme === "light") await page.addInitScript(() => localStorage.setItem("theme", "light"));
  // The fixed header spans the viewport minus the scrollbar gutter; documentElement.clientWidth may include an empty gutter.
  const measure = () => page.evaluate(() => ({ left: document.querySelector("[data-naeil-header] a")!.getBoundingClientRect().left,
    gutter: innerWidth - document.querySelector("[data-naeil-header]")!.getBoundingClientRect().right,
    scrollable: document.documentElement.scrollHeight > innerHeight }));
  await page.goto("/iframe.html?id=brand-naeilserviceshell--estimate&viewMode=story&shellLocale=en&shellLong");
  await expect(page.locator("main h1")).toBeVisible();
  const list = await measure();
  // Below the thumb of the long list page the strip shows the bare scrollbar track.
  const [listTrack] = list.gutter ? await viewportPixel(page, [[1440 - Math.ceil(list.gutter / 2), 860]]) : [];
  await page.goto(workspaceStory("en"));
  await expect(page.locator("main h1")).toBeVisible();
  await expect(page.locator("html")).toHaveClass(new RegExp(colorScheme));
  const workspace = await measure();
  // No sideways header shift between a scrolling list and the non-scrolling workspace.
  expect(workspace.left).toBe(list.left);
  expect(workspace.gutter).toBe(list.gutter);
  expect(list.scrollable).toBe(true);
  expect(workspace.scrollable).toBe(false);
  info.annotations.push({ type: "scrollbar gutter", description: `${workspace.gutter}px` });
  if (workspace.gutter === 0) return; // Overlay scrollbars reserve no gutter, so there is no strip to compare.
  // The workspace shows an empty scrollbar track (overflow-y: scroll), not a strip the header border stops short of.
  const x = 1440 - Math.ceil(workspace.gutter / 2);
  const column = await viewportPixel(page, [[x, 30], [x, 64], [x, 450], [x, 860]]);
  // Chromium draws a non-scrollable dark track 2 levels lighter (45 vs 43); allow 4 per channel.
  for (const pixel of column) pixel.forEach((channel, index) => expect(Math.abs(channel - listTrack[index])).toBeLessThanOrEqual(4));
});
