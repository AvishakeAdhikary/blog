import { defineConfig, devices } from "@playwright/test";
import { LOW_SPEC_LAUNCH } from "./lowspec.mjs";

const PORT = 4175;
// Serve out/ under the base path it was built with (CI builds with /blog).
const BASE = `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/`;

export default defineConfig({
  testDir: ".",
  testMatch: /\.spec\.mjs$/,
  timeout: 60_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["github"], ["list"]] : [["list"]],
  outputDir: "test-results",
  use: { baseURL: `http://localhost:${PORT}${BASE}`, trace: "retain-on-failure" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] }, testMatch: /(routes|features)\.spec\.mjs/ },
    { name: "firefox", use: { ...devices["Desktop Firefox"] }, testMatch: /(routes|features)\.spec\.mjs/ },
    { name: "webkit", use: { ...devices["Desktop Safari"] }, testMatch: /(routes|features)\.spec\.mjs/ },
    // Alone, after the others: parallel workers would skew a throttled-CPU measurement.
    { name: "lowspec", use: { ...devices["Desktop Chrome"], launchOptions: LOW_SPEC_LAUNCH }, testMatch: /lowspec\.spec\.mjs/, workers: 1, dependencies: ["chromium", "firefox", "webkit"] },
  ],
  webServer: {
    command: `node serve.mjs ../out ${PORT} ${BASE}`,
    url: `http://localhost:${PORT}${BASE}`,
    reuseExistingServer: !process.env.CI,
  },
});
