import { lowerBound, verify } from "../scripts/catalog";
import { decisions } from "../scripts/tracks";
import { expect, it } from "vitest";
import manifest from "../src/game/puzzles/manifest.json";
import { helperBand } from "../src/game/puzzles/stages";
import starters from "../src/game/puzzles/starters.json";

import { identity } from "../src/game/puzzles/identity";
import { readFileSync } from "node:fs";
import type { Layout } from "../src/game/puzzles/model";
import { play, type Move } from "../src/game/engine";
import { build, solve } from "../scripts/crossings.mjs";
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
    if (L >= 7 && L <= 9) expect(pool[0].board).toEqual(preview[L - 7]);
    expect(pool.length).toBe(10);
    expect(
      new Set(pool.map((l) => decisions(paths[l.id]))).size,
      "unique decisions on " + L,
    ).toBe(10);
    expect(starters.some((l) => l.id === pool[0].id)).toBe(true);
    expect(new Set(pool.map((l) => identity(l.board))).size).toBe(pool.length);
    for (const [index, l] of pool.entries()) {
      if (L >= 7 && !(L <= 9 && index === 0))
        expect(l.board.walls.length).toBeGreaterThan(0);
      if (L >= 3 && L <= 6) expect(paths[l.id].length).toBeLessThanOrEqual(120);
      expect(l.board.N).toBeGreaterThanOrEqual(6);
      expect(l.board.N).toBeLessThanOrEqual(8);
      expect(new Set(l.board.gates.map((g) => g.dir)).size).toBe(4);
      for (const p of l.board.P)
        for (const axis of [0, 1]) {
          const coords = p.cells.map((c) => c[axis]);
          expect(Math.max(...coords) - Math.min(...coords)).toBeLessThan(3);
        }
      if (L >= 7 && l.board.walls.length) {
        const { board } = l,
          open = { ...board, walls: [] };
        const w = board.walls[0];
        for (const gate of board.gates) {
          for (let i = gate.s; i < gate.s + gate.len; i++) {
            const mouth = { U: i, D: i + 30, L: 6 * i, R: 6 * i + 5 }[gate.dir];
            expect(mouth).not.toBe(w);
          }
        }
        let pieces = board.P,
          impacts = false;
        for (const m of paths[l.id]) {
          if (
            pieces.some((p) =>
              ["U", "D", "L", "R"].some((d) => {
                const step = { id: p.id, d, n: 1 };
                return !play(board, pieces, step) && !!play(open, pieces, step);
              }),
            )
          ) {
            impacts = true;
            break;
          }
          pieces = play(board, pieces, m)!.pieces;
        }
        expect(impacts, l.id).toBe(true);
      }
      if (L <= 6) {
        const board = l.board,
          steps = paths[l.id];
        let p = board.P,
          repeat = 0;
        const visited = new Set<string>();
        for (const m of steps) {
          p = play(board, p, m)!.pieces;
          const piece = p.find((v) => v.id === m.id);
          if (!piece) continue;
          const position = m.id + ":" + piece.cells[0];
          if (visited.has(position)) repeat++;
          visited.add(position);
        }
        expect(repeat / steps.length, l.id).toBeLessThan(0.25);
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
      if (L <= 2) {
        const steps = paths[l.id];
        const repeated = steps.filter(
          (m, i) => i && m.d === steps[i - 1].d && m.id === steps[i - 1].id,
        );
        expect(repeated.length / steps.length, l.id).toBeLessThanOrEqual(0.47);
        expect(steps.length, l.id).toBeLessThanOrEqual(L === 1 ? 65 : 76);
        expect(v.opening, l.id).toBeGreaterThanOrEqual(L === 1 ? 5 : 7);
        expect(v.opening, l.id).toBeLessThanOrEqual(L === 1 ? 5 : 9);
        expect(v.report.at(-1)!.swipes, l.id).toBeGreaterThanOrEqual(2);
        expect(v.report.at(-1)!.swipes, l.id).toBeLessThanOrEqual(
          L === 1 ? 4 : 6,
        );
        for (const row of v.report.slice(0, 6)) {
          expect(lowerBound(row), l.id).toBeGreaterThanOrEqual(1);
          expect(row.swipes, l.id).toBeLessThanOrEqual(16);
        }
      }
      if (hints)
        expect(hints[l.id]).toBe(paths[l.id].map((m) => m.id + m.d).join(""));
      expect(v.margin).toBeGreaterThan(0);
      for (const [i, row] of v.report.entries()) {
        if ("minimumHelpers" in row) {
          if (i < 4)
            expect(row.minimumHelpers).toBeGreaterThanOrEqual(
              i === 0
                ? [1, 3, 3, 2, 3, 4, 3, 4, 5, 6][
                    [1, 2, 6, 7, 8, 9, 12, 18, 24, 30].findIndex((t) => L <= t)
                  ]
                : i === 1 && L !== 1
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
it("a fixed obstacle invalidates a crossing path through it", () => {
  const board = build(8, 180258254)!;
  const route = solve(board)!.route;
  const first = route[0],
    p = board.P.find((t) => t.id === first.id)!;
  const cells = p.cells.map(([x, y]) => x + 6 * y);
  const w = cells
    .map((i) => i + { U: -6, D: 6, L: -1, R: 1 }[first.d]!)
    .find((i) => !cells.includes(i))!;
  expect(solve({ ...board, walls: [w] })?.route).not.toEqual(route);
});
