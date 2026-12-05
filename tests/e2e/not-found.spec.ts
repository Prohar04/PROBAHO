import { expect, test } from "@playwright/test";

for (const path of ["/demand/skus/NOPE", "/inventory/skus/NOPE", "/production/lines/NOPE", "/production/machines/NOPE", "/production/schedule/NOPE", "/reports/NOPE"]) {
  test(`${path} shows a record-not-found state`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByText("Record not found")).toBeVisible();
  });
}

test("unknown scenario and unknown address", async ({ page }) => {
  await page.goto("/scenarios/nope");
  await expect(page.getByText("Scenario not found")).toBeVisible();
  await page.goto("/nowhere");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});
