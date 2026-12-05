import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

/** Facts about the fixed demo dataset that these tests rely on. */
const SKU_COUNT = 24;
const MUSTARD_SKUS = 2;
const GLUCOSE_SKU = "SKU-009";
const SCHEDULE_A = "SCH-20261204-A";
const SCHEDULE_B = "SCH-20261204-B";
/** Narrowest required viewport. */
const SMALL_PHONE = { width: 360, height: 800 };
/** History alone is longer than this, so the chart table must exceed it. */
const MIN_CHART_ROWS = 30;
/** Two samples plus the two saved by the comparison test. */
const COMPARE_CHOICES = 4;

const rows = (page: Page, name: string) => page.getByRole("region", { name }).locator("tbody tr");
const pick = (page: Page, name: string, value: string | { index: number }) => page.getByRole("combobox", { name, exact: true }).selectOption(value);

/** Applies one filter, checks that it narrows the table to a non-empty set, then resets. */
async function narrows(page: Page, table: string, name: string, value: string) {
  await pick(page, name, value);
  await expect.poll(() => rows(page, table).count()).toBeLessThan(SKU_COUNT);
  expect(await rows(page, table).count()).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(rows(page, table)).toHaveCount(SKU_COUNT);
}

test("overview links and header actions", async ({ page }) => {
  const follow = async (name: string | RegExp, url: RegExp) => {
    await page.goto("/overview");
    await page.getByRole("main").getByRole("link", { name }).first().click();
    await expect(page).toHaveURL(url);
  };
  await follow("View reports", /\/reports$/);
  await follow("Create scenario", /\/scenarios$/);
  await follow("Open demand", /\/demand\?horizon=14/);
  await follow(/^Excess stock/, /type=excess/);
  await follow(/^Open /, /\/(inventory|production|demand)/);
  await follow("View schedule", /\/production\/schedule\//);
  await follow("Shelf", /\/inventory$/);
});

test("demand: remaining filters, chart table and SKU detail controls", async ({ page }) => {
  await page.goto("/demand");
  await narrows(page, "SKU forecast table", "Demand trend", "rising");
  await narrows(page, "SKU forecast table", "Forecast status", "spike");
  await narrows(page, "SKU forecast table", "Inventory risk", "critical");
  await page.getByRole("button", { name: "Show table" }).click();
  await expect.poll(() => rows(page, "Actual and forecast demand").count()).toBeGreaterThan(MIN_CHART_ROWS);
  await page.goto(`/demand/skus/${GLUCOSE_SKU}`);
  await page.getByRole("group", { name: "Forecast horizon" }).getByRole("button", { name: "7d" }).click();
  await expect(page.getByText("Next 7 days", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Create scenario" }).click();
  await expect(page.getByLabel("SKU or product family")).toHaveValue(GLUCOSE_SKU);
});

test("inventory: remaining filters, sort, drawer actions and SKU detail links", async ({ page }) => {
  await page.goto("/inventory");
  const table = "Inventory table";
  await narrows(page, table, "Category", "Beverages");
  await narrows(page, table, "Risk level", "critical");
  await narrows(page, table, "Days of cover", "under-5");
  await page.getByRole("textbox", { name: "Search SKU or product" }).fill("mustard");
  await expect(rows(page, table)).toHaveCount(MUSTARD_SKUS);
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await page.getByRole("button", { name: "On hand" }).click();
  await expect(page.getByRole("columnheader", { name: "On hand" })).toHaveAttribute("aria-sort", /ending/);
  await page.getByRole("button", { name: /Quick view of/ }).first().click();
  await page.getByRole("dialog").getByRole("link", { name: "Create scenario" }).click();
  await expect(page).toHaveURL(/\/scenarios\?scope=SKU-/);
  await page.goto("/inventory");
  await page.getByRole("button", { name: /Quick view of/ }).first().click();
  await page.getByRole("dialog").getByRole("link", { name: "Open full detail" }).click();
  await expect(page).toHaveURL(/\/inventory\/skus\//);
  await page.getByRole("link", { name: "View demand forecast" }).click();
  await expect(page).toHaveURL(/\/demand\/skus\//);
});

test("production: date, family and status filters, job details, previous shift", async ({ page }) => {
  await page.goto("/production");
  await pick(page, "Product family", "Beverages");
  await expect(page.getByRole("link", { name: /Open line/ })).toHaveCount(1);
  await page.getByRole("button", { name: "Reset filters" }).click();
  await pick(page, "Schedule status", "delayed");
  await page.getByRole("group", { name: "Schedule view" }).getByRole("button", { name: "List" }).click();
  await expect(rows(page, "Planned jobs")).toHaveCount(1);
  await page.getByRole("button", { name: "Reset filters" }).click();
  await page.getByRole("group", { name: "Schedule view" }).getByRole("button", { name: "Timeline" }).click();
  await pick(page, "Date", { index: 1 });
  await expect(page.getByRole("link", { name: "View schedule" })).not.toHaveAttribute("href", /20261204/);
  const job = page.getByRole("region", { name: "Production timeline" }).getByRole("button").first();
  await job.click();
  await expect(job).toHaveAttribute("aria-pressed", "true");
  await job.click();
  await expect(page.getByText("Select a job to see its details.")).toBeVisible();
  await job.click();
  await page.getByRole("status").filter({ hasText: "units" }).getByRole("link").first().click();
  await expect(page).toHaveURL(/\/production\/machines\//);
  await page.goto(`/production/schedule/${SCHEDULE_B}`);
  await page.getByRole("link", { name: /Previous shift/ }).click();
  await expect(page).toHaveURL(new RegExp(SCHEDULE_A));
});

test("production: 360px shows the job list, not the timeline", async ({ page }) => {
  await page.setViewportSize(SMALL_PHONE);
  await page.goto("/production");
  await expect(page.getByRole("region", { name: "Planned jobs" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Production timeline" })).toBeHidden();
});

test("scenario comparison stops at three", async ({ page }) => {
  await page.goto("/scenarios");
  for (const name of ["Plan one", "Plan two"]) {
    await page.getByLabel("Scenario name").fill(name);
    await page.getByRole("button", { name: "Run simulation" }).click();
    await page.getByRole("button", { name: "Save scenario" }).click();
  }
  const boxes = page.getByRole("checkbox");
  await expect(boxes).toHaveCount(COMPARE_CHOICES);
  await page.getByRole("checkbox", { name: /Plan one/ }).check();
  await page.getByRole("checkbox", { name: /Plan two/ }).check();
  await page.getByRole("checkbox", { name: /Weekend demand surge/ }).check();
  await expect(page.getByRole("checkbox", { name: /Beverage filler stoppage/ })).toBeDisabled();
});

test("import accepts a dropped file", async ({ page }) => {
  await page.goto("/data-import");
  const data = await page.evaluateHandle(() => {
    const transfer = new DataTransfer();
    transfer.items.add(new File(["sku_code,site\nPB-EO-01,SITE-DHK\n"], "dropped.csv", { type: "text/csv" }));
    return transfer;
  });
  await page.getByText("Drag a CSV file here").dispatchEvent("drop", { dataTransfer: data });
  await expect(page.getByText("dropped.csv · 1 rows")).toBeVisible();
});

test("settings discard, user menu and help links", async ({ page }) => {
  await page.goto("/settings?tab=profile");
  const name = page.getByLabel("Display name");
  const before = await name.inputValue();
  await name.fill("Temporary");
  await page.getByRole("button", { name: "Discard" }).click();
  await expect(name).toHaveValue(before);
  for (const [item, url] of [["Appearance", /tab=appearance/], ["Help", /\/help$/], ["Profile", /tab=profile/]] as const) {
    await page.getByRole("button", { name: "User menu" }).click();
    await page.getByRole("banner").getByRole("link", { name: item }).click();
    await expect(page).toHaveURL(url);
  }
  await page.goto("/help");
  await page.getByRole("link", { name: "Open Demand Intelligence" }).click();
  await expect(page).toHaveURL(/\/demand$/);
});

test("empty results: zero-row filters, header-only and zero-byte files", async ({ page }) => {
  await page.goto("/inventory");
  await page.getByRole("textbox", { name: "Search SKU or product" }).fill("no-such-product");
  await expect(page.getByText("No SKUs match these filters")).toBeVisible();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(rows(page, "Inventory table")).toHaveCount(SKU_COUNT);
  await page.goto("/data-import");
  const input = page.locator('input[type="file"]');
  for (const [body, message] of [["", "The file is empty."], ["sku_code,site\n", "no data rows"]] as const) {
    await input.setInputFiles({ name: "stock.csv", mimeType: "text/csv", buffer: Buffer.from(body) });
    await expect(page.getByText(message)).toBeVisible();
    await expect(page.getByRole("button", { name: "Validate preview" })).toHaveCount(0);
  }
});
