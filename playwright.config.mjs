import { defineConfig } from "@playwright/test";

import { testSite } from "./tests/start-server.mjs";

export default defineConfig({
  testDir: "./tests",
  globalSetup: "./tests/start-server.mjs",
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  globalTimeout: 180_000,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: testSite,
    viewport: { width: 1280, height: 720 },
    trace: "retain-on-failure",
    screenshot: "only-on-failure"
  }
});
