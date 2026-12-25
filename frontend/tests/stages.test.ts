import { it, expect } from "vitest";
import { helperBand, replayStages, solo } from "../src/game/puzzles/stages";
import frozen from "./fixtures/thin-ice.json";
it("counts actual removals and detects solo turns", () => {
  const stages = replayStages(frozen.board, frozen.route);
  expect(stages.length).toBe(8);
  expect(solo(frozen.board, stages[0].pieces)?.replace(":", "")).toBe(
    frozen.solo,
  );
});
it("applies the four exit bands and then payoff", () => {
  expect(helperBand(2, 0, 6)).toEqual([3, 4]);
  expect(helperBand(2, 3, 6)).toEqual([1, 2]);
  expect(helperBand(2, 4, 6)).toBeNull();
  expect(helperBand(30, 2, 8)).toEqual([4, 5]);
});

import { type Board, type Move } from "../src/game/engine";
it("does not count a peeled layer or repeated helper swipes as additional decisions", () => {
  const board: Board = {
    L: 1,
    N: 4,
    title: "layers",
    walls: [],
    gates: [
      { dir: "U", s: 0, len: 1, color: "red" },
      { dir: "D", s: 0, len: 1, color: "gold" },
    ],
    P: [
      { id: "A", color: "red", inner: "gold", cells: [[0, 0]] },
      { id: "B", color: "gray", rock: true, cells: [[0, 2]] },
    ],
  };
  const route: Move[] = ["AU", "BR", "BR", "AD", "AD", "AD", "AD"].map(
    ([id, d]) => ({ id, d, n: 1 }),
  );
  const stages = replayStages(board, route);
  expect(stages).toHaveLength(1);
  expect(stages[0].helpers).toEqual(["B"]);
  expect(stages[0].path).toHaveLength(7);
  board.P[0].bomb = 5;
  expect(() => replayStages(board, route)).toThrow("illegal swipe");
});
