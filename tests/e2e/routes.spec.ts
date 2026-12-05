import { expect, ROUTES, test } from "./fixtures";

const WIDTHS = [360, 390, 430, 768, 1024, 1280, 1440];

for (const width of WIDTHS) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });
    for (const [path, heading] of ROUTES) {
      test(`${path}`, async ({ page }) => {
        const response = await page.goto(path);
        expect(response!.status()).toBe(200);
        await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
        await page.waitForTimeout(250);
        const overflow = await page.evaluate(() => {
          const main = document.querySelector("main")!;
          const scrollsItself = (el: Element): boolean => {
            for (let n: Element | null = el; n && n !== main; n = n.parentElement) {
              if (["auto", "scroll", "hidden", "clip"].includes(getComputedStyle(n).overflowX)) return true;
            }
            return false;
          };
          const right = main.getBoundingClientRect().right + 1;
          const escaped = [...main.querySelectorAll("*")]
            .filter((el) => el.getBoundingClientRect().width > 1 && el.getBoundingClientRect().right > right && !scrollsItself(el))
            .map((el) => `${el.tagName.toLowerCase()} "${(el.textContent ?? "").slice(0, 40)}"`)
            .slice(0, 5);
          return { page: document.documentElement.scrollWidth - window.innerWidth, escaped };
        });
        expect(overflow).toEqual({ page: 0, escaped: [] });
      });
    }
  });
}

test("every internal link on every route resolves", async ({ page, request }) => {
  test.setTimeout(120_000);
  const links = new Set<string>();
  for (const [path] of ROUTES) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    for (const href of await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")!))) links.add(href);
  }
  const broken: string[] = [];
  for (const href of links) {
    const res = await request.get(href);
    const body = await res.text();
    if (!res.ok() || body.includes("There is no record with that ID</")) broken.push(`${res.status()} ${href}`);
  }
  expect(links.size).toBeGreaterThan(80);
  expect(broken).toEqual([]);
});

test("/ redirects to the overview", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/overview$/);
});
