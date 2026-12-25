import { verify } from "../scripts/catalog";
import { decisions } from "../scripts/tracks";
import { expect, it } from "vitest";
import manifest from "../src/game/puzzles/manifest.json";
import { helperBand } from "../src/game/puzzles/stages";
import starters from "../src/game/puzzles/starters.json";

import { identity } from "../src/game/puzzles/identity";
import { readFileSync } from "node:fs";
import type { Layout } from "../src/game/puzzles/model";
import type { Move } from "../src/game/engine";
const paths: Record<string, Move[]> = JSON.parse(
  readFileSync("tests/fixtures/pool-routes.json", "utf8"),
);
it("pool coverage and winning routes", () => {
  expect(Object.keys(paths)).toHaveLength(300);
  const preview = JSON.parse(
    readFileSync("tests/fixtures/layout-a.json", "utf8"),
  );
  const shapes = new Set<string>();
  for (let L = 1; L <= 30; L++) {
    const pool: Layout[] = JSON.parse(
      readFileSync("public/puzzles/" + L + ".json", "utf8"),
    );
    const hints =
      L < 25
        ? JSON.parse(
            readFileSync("public/puzzles/hints-" + L + ".json", "utf8"),
          )
        : null;
    expect(pool.map((l) => l.id)).toEqual(
      (manifest as Record<string, string[]>)[L],
    );
    if (L >= 7 && L <= 9)
      expect(pool[0].board).toEqual(preview[L - 7]);
    expect(pool.length).toBe(10);
    expect(
      new Set(pool.map((l) => decisions(paths[l.id]))).size,
      "unique decisions on " + L,
    ).toBe(10);
    expect(starters.some((l) => l.id === pool[0].id)).toBe(true);
    expect(new Set(pool.map((l) => identity(l.board))).size).toBe(pool.length);
    for (const l of pool) {
      expect(l.board.N).toBeGreaterThanOrEqual(6);
      expect(l.board.N).toBeLessThanOrEqual(8);
      expect(new Set(l.board.gates.map((g) => g.dir)).size).toBe(4);
      for (const p of l.board.P)
        for (const axis of [0, 1]) {
          const coords = p.cells.map((c) => c[axis]);
          expect(Math.max(...coords) - Math.min(...coords)).toBeLessThan(3);
        }
      const v = verify({ ...l, route: paths[l.id] });
      for (const { cells } of l.board.P) {
        const crowded = cells.some(
          ([x, y]) =>
            cells.filter(([u, v]) => Math.abs(x - u) + Math.abs(y - v) === 1)
              .length === 3,
        );
        const spans = [0, 1]
          .map((i) => new Set(cells.map((c) => c[i])).size)
          .sort()
          .join("");
        if (cells.length === 4 && spans === "23") {
          if (crowded) shapes.add("T");
          else if (
            !cells.some((c) =>
              [0, 1].some(
                (i) => cells.filter((v) => c[i] === v[i]).length === 3,
              ),
            )
          )
            shapes.add("Z");
        }
        if (spans === "22") shapes.add(cells.length === 3 ? "L" : "square");
      }
      expect(v, l.id).toMatchObject({ ok: true });
      if (!v.ok) throw Error(v.reason);
      if (hints)
        expect(hints[l.id]).toBe(paths[l.id].map((m) => m.id + m.d).join(""));
      expect(v.margin).toBeGreaterThan(0);
      for (const [i, row] of v.report.entries()) {
        if ("minimumHelpers" in row) {
          if (i < 4)
            expect(row.minimumHelpers).toBeGreaterThanOrEqual(
              i === 0
                ? [2, 3, 4, 3, 4, 5, 6][
                    [7, 8, 9, 12, 18, 24, 30].findIndex((t) => L <= t)
                  ]
                : i === 1
                  ? 2
                  : 1,
            );
          expect(row.helpers.length).toBeGreaterThanOrEqual(row.minimumHelpers);
          if (!i) expect(row.swipes).toBe(row.swipeFloor);
          continue;
        }
        const band = helperBand(L, i, v.report.length);
        if (!band) continue;
        expect(row.required.length).toBeGreaterThanOrEqual(band[0]);
        expect(row.helpers.length).toBeLessThanOrEqual(band[1]);
        expect(row.swipeFloor).toBeLessThanOrEqual(row.swipes);
        if (i < 4)
          expect(row.helpers.slice().sort()).toEqual(
            row.required.slice().sort(),
          );
        if (!i && L <= 6) expect(row.swipeFloor).toEqual(row.swipes);
        if (!i && L === 30) expect(row.swipeFloor).toBeGreaterThanOrEqual(15);
      }
    }
  }
  expect([...shapes].sort()).toEqual(["L", "T", "Z", "square"]);
}, 900000);
