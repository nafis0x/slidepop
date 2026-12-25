import { defineConfig } from "@playwright/test";
export default defineConfig({
  testIgnore: "**/strategy-pilot.spec.ts",
  testMatch: "**/*.spec.ts",
  use: { launchOptions: { executablePath: process.env.CHROMIUM_PATH } },
  webServer: {
    command: "python -m http.server 4173 --bind 127.0.0.1 --directory out",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: true,
  },
});
