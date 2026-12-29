import type { Piece } from "../../src/game/engine";
import type { Candidate } from "../../src/game/puzzles/verify";

function square(id: string, color: string, x: number, y: number): Piece {
  return {
    id,
    color,
    cells: [
      [x, y],
      [x + 1, y],
      [x, y + 1],
      [x + 1, y + 1],
    ],
  };
}
function steps(id: string, path: string) {
  return Array.from(path, (d) => ({ id, d, n: 1 }));
}

// Hand-authored, practice only. Keep it out of the generated nine-board catalog.
export const warmup: Pick<Candidate, "board" | "route"> & { name: string } = {
  name: "Open the lane",
  board: {
    L: 0,
    title: "Open the lane",
    N: 6,
    walls: [],
    P: [
      { ...square("A", "red", 2, 2), key: true },
      square("B", "blue", 2, 0),
      { ...square("C", "orange", 0, 2), lock: 1 },
      { ...square("D", "mint", 4, 2), ice: 1 },
      square("E", "violet", 0, 4),
      { ...square("F", "gold", 2, 4), ice: 2 },
    ],
    gates: [
      { dir: "U", s: 2, len: 2, color: "red" },
      { dir: "L", s: 2, len: 2, color: "blue" },
      { dir: "R", s: 2, len: 2, color: "orange" },
      { dir: "U", s: 4, len: 2, color: "mint" },
      { dir: "D", s: 2, len: 2, color: "violet" },
      { dir: "D", s: 4, len: 2, color: "gold" },
    ],
  },
  route: [
    ...steps("B", "LL"),
    ...steps("A", "UUU"),
    ...steps("D", "UUU"),
    ...steps("C", "RRRRR"),
    ...steps("B", "DDL"),
    ...steps("F", "RRD"),
    ...steps("E", "RRD"),
  ],
};
