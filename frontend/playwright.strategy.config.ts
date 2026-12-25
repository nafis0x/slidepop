import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "**/strategy-pilot.spec.ts",
  use: { launchOptions: { executablePath: process.env.CHROMIUM_PATH } },
});
