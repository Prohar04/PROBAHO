import { expect, test as base } from "@playwright/test";

/** Fails any test that logs a console error, throws in the page or requests another origin. */
export const test = base.extend<{ guard: void }>({
  guard: [
    async ({ page, baseURL }, use) => {
      const problems: string[] = [];
      const origin = new URL(baseURL!).origin;
      page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && problems.push(`${m.type()}: ${m.text()}`));
      page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
      page.on("request", (r) => {
        const url = new URL(r.url());
        if (url.protocol.startsWith("http") && url.origin !== origin) problems.push(`off-origin request: ${r.url()}`);
      });
      await use();
      expect(problems, "console, page and network problems").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export const ROUTES: [path: string, heading: string | RegExp][] = [
  ["/overview", "Operations Overview"],
  ["/demand", "Demand Intelligence"],
  ["/demand/skus/SKU-009", "Glucose Biscuit 75 g"],
  ["/inventory", "Inventory Intelligence"],
  ["/inventory/skus/SKU-009", "Glucose Biscuit 75 g"],
  ["/production", "Production Intelligence"],
  ["/production/lines/LN-03", "Beverage Bottling Line"],
  ["/production/machines/MC-08", "Aseptic Filler"],
  ["/production/schedule/SCH-20261204-A", /^Schedule · /],
  ["/scenarios", "Scenario Simulator"],
  ["/scenarios/sample-demand-surge", "Weekend demand surge"],
  ["/reports", "Reports & Analytics"],
  ["/reports/demand-summary", "Demand Summary"],
  ["/reports/inventory-risk", "Inventory Risk"],
  ["/reports/production-readiness", "Production Readiness"],
  ["/reports/scenario-comparison", "Scenario Comparison"],
  ["/data-import", "Data Import"],
  ["/settings?tab=profile", "Settings"],
  ["/settings?tab=organization", "Settings"],
  ["/settings?tab=preferences", "Settings"],
  ["/settings?tab=notifications", "Settings"],
  ["/settings?tab=team", "Settings"],
  ["/settings?tab=appearance", "Settings"],
  ["/help", "Help & Documentation"],
];
