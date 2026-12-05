import { expect, test } from "./fixtures";

const NAV = ["Operations Overview", "Demand Intelligence", "Inventory Intelligence", "Production Intelligence", "Scenario Simulator", "Reports & Analytics", "Data Import", "Settings", "Help & Documentation"];

test("every primary navigation item works and marks itself current", async ({ page }) => {
  await page.goto("/overview");
  const nav = page.getByRole("navigation", { name: "Primary" });
  for (const label of NAV) {
    await nav.getByRole("link", { name: label }).click();
    await expect(page.getByRole("heading", { level: 1, name: label === "Settings" ? "Settings" : label })).toBeVisible();
    await expect(nav.getByRole("link", { name: label })).toHaveAttribute("aria-current", "page");
  }
});

for (const [width, start, toggled] of [[1440, 236, 68], [900, 68, 236]] as const) {
  test(`sidebar toggles and remembers its state at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/overview");
    const sidebar = page.locator("aside.sidebar");
    const size = async () => Math.round((await sidebar.boundingBox())!.width);
    await expect.poll(size).toBe(start);
    await page.getByRole("button", { name: "Collapse or expand sidebar" }).click();
    await expect.poll(size).toBe(toggled);
    await page.reload();
    await expect.poll(size).toBe(toggled);
  });
}

for (const width of [360, 768]) {
  test(`navigation drawer at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/overview");
    await expect(page.locator("aside.sidebar")).toBeHidden();
    await page.getByRole("button", { name: "Open navigation" }).click();
    const drawer = page.getByRole("dialog", { name: "Navigation" });
    await drawer.getByRole("link", { name: "Inventory Intelligence" }).click();
    await expect(page).toHaveURL(/\/inventory$/);
    await expect(drawer).toBeHidden();
    await page.getByRole("button", { name: "Open navigation" }).click();
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
  });
}

test("local search finds a machine", async ({ page }) => {
  await page.goto("/overview");
  await page.getByRole("button", { name: "Search the workspace" }).click();
  await page.getByRole("textbox", { name: /Search SKUs/ }).fill("aseptic");
  await page.getByRole("dialog").getByRole("link", { name: /Aseptic Filler/ }).click();
  await expect(page).toHaveURL(/machines\/MC-08/);
});

test("notifications can be marked read and filtered by preference", async ({ page }) => {
  await page.goto("/overview");
  const bell = page.getByRole("button", { name: /^Notifications/ });
  await expect(bell).not.toHaveAccessibleName("Notifications, 0 unread");
  await bell.click();
  await page.getByRole("button", { name: "Mark all read" }).click();
  await expect(bell).toHaveAccessibleName("Notifications, 0 unread");
  await page.goto("/settings?tab=notifications");
  await page.getByRole("switch", { name: "Inventory risk alerts" }).click();
  await page.getByRole("switch", { name: "Production exceptions" }).click();
  await bell.click();
  await expect(page.getByText("No notifications.")).toBeVisible();
});

test("appearance switches theme and persists", async ({ page }) => {
  await page.goto("/overview");
  await page.getByRole("button", { name: /^Appearance/ }).click();
  await page.getByRole("button", { name: "Dark", exact: true }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.goto("/settings?tab=appearance");
  await page.getByRole("group", { name: "Theme" }).getByRole("button", { name: /Light/ }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await page.emulateMedia({ colorScheme: "dark" });
  await page.getByRole("group", { name: "Theme" }).getByRole("button", { name: /System/ }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("keyboard: skip link, popover Escape returns focus, dialog takes focus", async ({ page }) => {
  await page.goto("/overview");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  const user = page.getByRole("button", { name: "User menu" });
  await user.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("link", { name: "Profile" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(user).toBeFocused();
  await page.getByRole("button", { name: "Search the workspace" }).focus();
  await page.keyboard.press("Enter");
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest("dialog[open]")))).toBe(true);
});
