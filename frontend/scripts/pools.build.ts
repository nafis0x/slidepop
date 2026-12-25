import { it } from "vitest";
import { buildPools } from "./pools";
it("generate checked pools", () => {
  const pilot = process.env.npm_lifecycle_event?.endsWith(":pilot");
  buildPools(
    pilot
      ? [1, 2, 3, 4, 7, 15, 30]
      : Array.from({ length: 30 }, (_, i) => i + 1),
    pilot ? 3 : 10,
    1142,
  );
});
