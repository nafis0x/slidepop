import { defineConfig } from "vitest/config";
export default defineConfig({
  test: { include: ["scripts/pools.build.ts"], testTimeout: 900000 },
});
