import { defineConfig } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 4,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${PORT}`, channel: "chrome", viewport: { width: 1440, height: 900 } },
  webServer: { command: `npm run start -- --port ${PORT}`, url: `http://localhost:${PORT}/overview`, reuseExistingServer: false, timeout: 60_000 },
});
