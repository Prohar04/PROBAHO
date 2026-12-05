import { readFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

const rows = (page: Page, name: string) => page.getByRole("region", { name }).locator("tbody tr");
async function downloaded(page: Page, button: string) {
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: button }).click()]);
  return readFile((await file.path())!, "utf8");
}

test("overview range changes the KPIs and chart table", async ({ page }) => {
  await page.goto("/overview");
  await expect(page.getByText("Simulated forecast, next 14 days")).toBeVisible();
  await page.getByRole("group", { name: "Date range" }).getByRole("button", { name: "7 days" }).click();
  await expect(page.getByText("Simulated forecast, next 7 days")).toBeVisible();
  await page.getByRole("button", { name: "Show table" }).click();
  await expect(rows(page, "Demand trend — daily units")).toHaveCount(14);
});

test("overview KPI and priority actions carry their context", async ({ page }) => {
  await page.goto("/overview");
  const count = Number(await page.getByRole("link", { name: /^SKUs at risk/ }).locator("p").nth(1).evaluate((p) => p.firstChild!.textContent));
  await page.getByRole("link", { name: /^SKUs at risk/ }).click();
  await expect(rows(page, "Inventory table")).toHaveCount(count);
  await page.goto("/overview");
  await page.getByRole("link", { name: /Create scenario for Beverage Bottling Line/ }).first().click();
  await expect(page.getByLabel("SKU or product family")).toHaveValue("family:Beverages");
  await expect(page.getByLabel("Downtime per affected line (hours)")).toHaveValue("8");
});

test("demand: horizon, filters, sort, empty state, export", async ({ page }) => {
  await page.goto("/demand");
  const table = rows(page, "SKU forecast table");
  await expect(table).toHaveCount(24);
  await page.getByRole("combobox", { name: "Category" }).selectOption("Beverages");
  await expect(table).toHaveCount(6);
  await page.getByRole("group", { name: "Forecast horizon" }).getByRole("button", { name: "60d" }).click();
  await expect(page.getByRole("columnheader", { name: "Forecast 60 days" })).toBeVisible();
  await page.getByRole("button", { name: "SKU / Product" }).click();
  await expect(page.getByRole("columnheader", { name: "SKU / Product" })).toHaveAttribute("aria-sort", "ascending");
  await expect(table.first()).toContainText("Drinking Water");
  const csv = await downloaded(page, "Export demo CSV");
  expect(csv).toContain("DEMO DATA");
  expect(csv.trim().split("\r\n")).toHaveLength(8);
  await page.getByRole("textbox", { name: "Search SKU or product" }).fill("zzzz");
  await expect(page.getByText("No SKUs match these filters")).toBeVisible();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(table).toHaveCount(24);
  await table.first().locator("td").nth(1).click();
  await expect(page).toHaveURL(/\/demand\/skus\/SKU-/);
  await expect(page.getByText("Illustrative explanation")).toBeVisible();
});

test("inventory: risk segment, deep link, quick view", async ({ page }) => {
  await page.goto("/inventory");
  const table = rows(page, "Inventory table");
  const critical = page.getByRole("button", { name: /Critical \d+/ });
  const n = Number((await critical.innerText()).match(/\d+/)![0]);
  await critical.click();
  await expect(table).toHaveCount(n);
  await critical.click();
  await expect(table).toHaveCount(24);
  await page.getByRole("combobox", { name: "Site" }).selectOption("SITE-CTG");
  await expect(table).toHaveCount(8);
  await page.getByRole("button", { name: "Reset" }).click();
  await page.getByRole("button", { name: /Quick view of/ }).first().click();
  const drawer = page.getByRole("dialog");
  await expect(drawer.getByRole("term").filter({ hasText: "Days of cover" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await page.goto("/inventory?type=excess");
  await expect(page.getByRole("combobox", { name: "Risk type" })).toHaveValue("excess");
  expect(await table.count()).toBeLessThan(24);
  await page.getByRole("link", { name: "Import inventory" }).click();
  await expect(page).toHaveURL(/data-import/);
});

test("production: shift, filters, timeline selection and list", async ({ page }) => {
  await page.goto("/production");
  await expect(page.getByText("Capacity overload")).toBeVisible();
  await page.getByRole("region", { name: "Production timeline" }).getByRole("button").first().click();
  await expect(page.getByRole("status").filter({ hasText: "units" })).toBeVisible();
  await page.getByRole("group", { name: "Schedule view" }).getByRole("button", { name: "List" }).click();
  await expect(page.getByRole("region", { name: "Planned jobs" })).toBeVisible();
  await page.getByRole("group", { name: "Shift", exact: true }).getByRole("button", { name: "Shift B" }).click();
  await expect(page.getByText("Capacity overload")).toHaveCount(0);
  await page.getByRole("combobox", { name: "Site" }).selectOption("SITE-CTG");
  await expect(page.getByText("No production lines match these filters")).toBeVisible();
  await page.getByRole("button", { name: "Show all lines" }).click();
  await page.getByRole("combobox", { name: "Line" }).selectOption("LN-02");
  await expect(page.getByRole("link", { name: /Open line/ })).toHaveCount(1);
  await page.getByRole("link", { name: "View schedule" }).click();
  await expect(page).toHaveURL(/SCH-20261204-B/);
});

test("production: phones get the job list instead of the timeline", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/production");
  await expect(page.getByRole("region", { name: "Planned jobs" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Production timeline" })).toBeHidden();
});

test("line BOM selector and schedule hand-off to the simulator", async ({ page }) => {
  await page.goto("/production/lines/LN-02");
  await page.getByRole("combobox", { name: "SKU" }).selectOption("SKU-009");
  await expect(page.getByText("Unavailable (demo flag)")).toBeVisible();
  await page.goto("/production/schedule/SCH-20261204-A");
  await page.getByRole("link", { name: "Next shift →" }).click();
  await expect(page).toHaveURL(/SCH-20261204-B/);
  await page.getByRole("link", { name: "Open in Scenario Simulator" }).click();
  await expect(page).toHaveURL(/\/scenarios/);
});

test("scenario: validate, run, reset, save, compare, open, export, delete", async ({ page }) => {
  await page.goto("/scenarios");
  const demand = page.getByLabel("Demand change (%)");
  const shortfall = page.getByTestId("shortfall");
  const after = page.getByTestId("after-Demand");
  const before = await after.innerText();
  await expect(page.getByText("Simulated result — not an operational recommendation.")).toBeVisible();
  await demand.fill("80");
  await page.getByRole("button", { name: "Run simulation" }).click();
  await expect(page.getByText("Demand change cannot be above 50")).toBeVisible();
  await expect(demand).toHaveAttribute("aria-invalid", "true");
  await expect(after).toHaveText(before);
  await demand.fill("");
  await page.getByRole("button", { name: "Run simulation" }).click();
  await expect(page.getByText("Demand change must be a number")).toBeVisible();
  await demand.fill("40");
  await expect(page.getByRole("button", { name: "Save scenario" })).toBeDisabled();
  await page.getByRole("button", { name: "Run simulation" }).click();
  await expect(after).not.toHaveText(before);
  await page.getByLabel("Downtime per affected line (hours)").fill("72");
  await page.getByRole("switch", { name: "Materials available" }).click();
  await page.getByRole("button", { name: "Run simulation" }).click();
  await expect(shortfall).not.toHaveText("0");
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(demand).toHaveValue("10");
  await expect(after).toHaveText(before);
  await page.getByLabel("Scenario name").fill("E2E plan");
  await page.getByRole("button", { name: "Run simulation" }).click();
  await page.getByRole("button", { name: "Save scenario" }).click();
  await page.reload();
  await page.getByRole("checkbox", { name: /E2E plan/ }).check();
  await page.getByRole("checkbox", { name: /Weekend demand surge/ }).check();
  await expect(page.getByRole("region", { name: "Scenario comparison" })).toBeVisible();
  await page.getByRole("link", { name: "Open E2E plan" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "E2E plan" })).toBeVisible();
  expect(await downloaded(page, "Export demo CSV")).toContain("not an operational recommendation");
  await page.getByRole("link", { name: "Return to simulator" }).click();
  await page.getByRole("button", { name: "Delete E2E plan" }).click();
  await expect(page.getByRole("link", { name: "Open E2E plan" })).toHaveCount(0);
});

test("reports: filters, period and export", async ({ page }) => {
  await page.goto("/reports");
  await page.getByRole("group", { name: "Report type" }).getByRole("button", { name: "Inventory" }).click();
  await page.getByRole("group", { name: "Period" }).getByRole("button", { name: "7 days" }).click();
  await expect(page.getByText("No reports match these filters")).toBeVisible();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await page.getByRole("link", { name: /Open report.*Production Readiness/ }).click();
  await expect(rows(page, "Daily plan history")).toHaveCount(14);
  await page.getByRole("group", { name: "Date range" }).getByRole("button", { name: "7 days" }).click();
  await expect(rows(page, "Daily plan history")).toHaveCount(7);
  expect(await downloaded(page, "Export demo CSV")).toContain("Daily plan history");
  await page.getByRole("link", { name: "Open source module" }).click();
  await expect(page).toHaveURL(/\/production$/);
});

test("import: sample, mapping, validation, bad files", async ({ page }) => {
  await page.goto("/data-import");
  await expect(page.getByText("Preview only — no data is sent to an external system.")).toBeVisible();
  await page.getByRole("button", { name: "Use sample file" }).click();
  await page.getByRole("button", { name: "Validate preview" }).click();
  await expect(page.getByTestId("Rows parsed")).toHaveText("5");
  await expect(page.getByTestId("Rows with issues")).toHaveText("1");
  await page.getByLabel("On-hand units *").selectOption("");
  await page.getByRole("button", { name: "Validate preview" }).click();
  await expect(page.getByTestId("Missing required fields")).toHaveText("1");
  expect(await downloaded(page, "Download sample CSV")).toContain("sku_code");
  const input = page.locator('input[type="file"]');
  await input.setInputFiles({ name: "stock.xlsx", mimeType: "application/octet-stream", buffer: Buffer.from("x") });
  await expect(page.getByText("Only .csv files are accepted")).toBeVisible();
  await input.setInputFiles({ name: "empty.csv", mimeType: "text/csv", buffer: Buffer.from("sku_code,site\n") });
  await expect(page.getByText("no data rows")).toBeVisible();
  await input.setInputFiles({ name: "mine.csv", mimeType: "text/csv", buffer: Buffer.from("SKU code,Site,On hand units,Allocated units,Average daily demand\nPB-EO-01,SITE-DHK,10,1,2\n") });
  await expect(page.getByText("mine.csv · 1 rows")).toBeVisible();
  await page.getByRole("button", { name: "Clear file" }).click();
  await expect(page.getByRole("button", { name: "Validate preview" })).toHaveCount(0);
});

test("settings: validation, persistence and applied preferences", async ({ page }) => {
  await page.goto("/settings?tab=profile");
  await page.getByLabel("Email (demo value only)").fill("nope");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Enter a valid email address")).toBeVisible();
  await page.getByLabel("Email (demo value only)").fill("planner@example.com");
  await page.getByLabel("Display name").fill("Plan Tester");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.reload();
  await expect(page.getByLabel("Display name")).toHaveValue("Plan Tester");
  await expect(page.locator("aside").getByText("Plan Tester")).toBeVisible();

  await page.getByRole("link", { name: "Organization" }).click();
  await page.getByLabel("Workspace name").fill("Test Workspace");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.locator("aside").getByText("Test Workspace")).toBeVisible();

  await page.getByRole("link", { name: "Preferences" }).click();
  await page.getByRole("group", { name: "Default demand horizon" }).getByRole("button", { name: "90 days" }).click();
  await page.getByRole("switch", { name: "Compact tables" }).click();
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.goto("/demand");
  await expect(page.getByRole("columnheader", { name: "Forecast 90 days" })).toBeVisible();
  await expect(page.locator('[data-density="compact"]')).toHaveCount(1);

  await page.goto("/settings?tab=team");
  await expect(page.getByRole("button", { name: "Invite member" })).toBeDisabled();
  await page.getByRole("button", { name: "User menu" }).click();
  await page.getByRole("button", { name: "Reset data saved on this device" }).click();
  await expect(page.locator("aside").getByText("PROBAHO Demo Workspace")).toBeVisible();
});

test("help: search and FAQ", async ({ page }) => {
  await page.goto("/help");
  await page.getByRole("textbox", { name: "Search help topics" }).fill("expiry");
  await expect(page.getByRole("heading", { name: "Inventory Risks" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Getting Started" })).toHaveCount(0);
  await page.getByRole("textbox", { name: "Search help topics" }).fill("qqqq");
  await expect(page.getByText("No help topics match")).toBeVisible();
  await page.getByRole("button", { name: "Clear search", exact: true }).first().click();
  await page.getByText("Is my CSV file uploaded anywhere?").click();
  await expect(page.getByText("read and checked in the browser")).toBeVisible();
});
