import { defineConfig } from "vitest/config";
export default defineConfig({
  test: {
    include: [
      process.env.npm_lifecycle_event === "audit:strategy"
        ? "scripts/audit-strategy.ts"
        : "scripts/strategy-pilot.ts",
    ],
  },
});
