import { it, expect } from "vitest";
import { visibleDistance, screenLayout } from "../src/game/puzzles/strategy";
import type { Board } from "../src/game/engine";
const b: Board = { N: 8, L: 8, title: "test", walls: [], P: [], gates: [] };
for (const [dir, d] of Object.entries({ U: 3, D: 5, L: 3, R: 5 }))
  it("checks the whole footprint " + dir, () => {
    const p = {
      id: "A",
      color: "red",
      cells: [
        [3, 2],
        [2, 3],
        [3, 3],
      ],
    };
    expect(
      visibleDistance(
        { ...b, gates: [{ dir, s: 3, len: 2, color: "red" }] },
        p,
      ),
    ).toBe(d);
  });
it("flags a cluster even with ice and distant goals", () => {
  const P = [0, 1, 2, 4, 5, 6, 7, 7].map((y, i) => ({
    id: String(i),
    color: String(i),
    cells: [[i, y]],
    ice: i === 0 ? 3 : 0,
    rock: i === 7,
  }));
  const result = screenLayout({
    ...b,
    P,
    gates: P.map((p, s) => ({ dir: "U", s, len: 1, color: p.color })),
  });
  expect(result.near).toBe(2);
  expect(result.cluster).toBe(3);
  expect(result.far).toBe(4);
  expect(result.pass).toBe(false);
});
import { make, tracks } from "../scripts/tracks";
import { arena } from "../scripts/arena";
import { analyzeChoices } from "../src/game/puzzles/strategy";
import { play } from "../src/game/engine";
import { readFileSync } from "node:fs";
import type { Layout } from "../src/game/puzzles/model";
import { layout } from "../src/game/puzzles/model";
it("flags the retired Level 08 cluster", () => {
  const retired = tracks(8, 10, 1142).find(
    (c) => layout(c.board, c.seed, "pool").id === "8-v3-woksxt",
  )!;
  expect(screenLayout(retired.board).reasons).toContain("cluster");
}, 30000);
it("keeps all Level 08 pieces away from matching gates", () => {
  const boards: Layout[] = JSON.parse(
    readFileSync("public/puzzles/8.json", "utf8"),
  );
  for (const l of boards) expect(screenLayout(l.board).cluster).toBe(0);
});
it("requires a retreat and checks recovery against the winning continuation", () => {
  const c = make(8, 590 * 133793, arena(8, 590))!;
  const report = analyzeChoices(c);
  expect(report.forced).toEqual(["E", "F", "G"]);
  expect(report.pockets.length).toBeGreaterThanOrEqual(2);
  expect(analyzeChoices(c, 1).complete).toBe(false);
  for (const d of report.decisions) {
    let state = c.board.P;
    for (const m of c.route.slice(0, d.offset))
      state = play(c.board, state, m)!.pieces;
    expect(play(c.board, state, d.blocked)).toBeTruthy();
    const parked = play(c.board, state, d.park)!.pieces;
    expect(play(c.board, parked, d.blocked)).toBeNull();
    expect(play(c.board, parked, d.recover)!.pieces).toEqual(state);
  }
});

it("does not credit repeated translations, later retreats or a clear shared lane", () => {
  const c = make(8, 590 * 133793, arena(8, 590))!;
  const r = analyzeChoices(c);
  expect(c.route.slice(0, 2).map((m) => m.id + m.d)).toEqual(["GL", "GL"]);
  expect(r.forced.filter((id) => id === "G")).toHaveLength(1);
  expect(r.forced).not.toContain("C");
  expect(r.decisions.some((d) => d.blocked.id === d.park.id)).toBe(false);
  const signatures = r.decisions.map((d) =>
    [d.stage, d.park.id, d.blocked.id].join("/"),
  );
  expect(new Set(signatures).size).toBe(signatures.length);
  // C turns up after the opening, but it never needs to retreat during the opening.
  let state = c.board.P;
  const distance = () =>
    visibleDistance(
      c.board,
      state.find((p) => p.id === "C")!,
    );
  for (const [i, m] of c.route.slice(0, 16).entries()) {
    const d = distance();
    state = play(c.board, state, m)!.pieces;
    if (i < 15) expect(distance()).toBeLessThanOrEqual(d);
    else expect(distance()).toBeGreaterThan(d);
  }
});
