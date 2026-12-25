import { guardCatalog } from "./guard-catalog";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { it, expect } from "vitest";
import { screenLayout } from "../src/game/puzzles/strategy";
import type { Layout } from "../src/game/puzzles/model";
it("audits current strategy baseline", () => {
  const assertUnchanged = guardCatalog();
  const rows = [7, 8, 9].map((L) => {
    const layouts: Layout[] = JSON.parse(
      readFileSync("public/puzzles/" + L + ".json", "utf8"),
    );
    const cases = layouts.map((l) => ({ id: l.id, ...screenLayout(l.board) }));
    return {
      L,
      adjacent: cases.filter((c) => c.near > 1).length,
      far: cases.filter((c) => c.fraction >= 0.6).length,
      both: cases.filter((c) => c.near <= 1 && c.fraction >= 0.6).length,
      clusters: cases.filter((c) => c.cluster >= 3).length,
      cases,
    };
  });
  console.table(rows.map(({ cases, ...row }) => row));
  expect(rows.every((r) => r.cases.length === 10)).toBe(true);
  mkdirSync("pilot/strategy", { recursive: true });
  writeFileSync("pilot/strategy/baseline.json", JSON.stringify(rows, null, 2));
  assertUnchanged();
});
