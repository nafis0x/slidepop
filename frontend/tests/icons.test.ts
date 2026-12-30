import { test, expect } from "vitest";
import { colors } from "../src/game/browser/paint";
import { emblems, marks, iconCenter } from "../src/game/browser/icons";
test("all puzzle colors have distinct vector emblems", () => {
  const values = Object.keys(colors).map((color) => emblems[color]);
  expect(values.every(Boolean)).toBe(true);
  expect(new Set(values).size).toBe(values.length);
  expect(new Set(values.map((name) => marks[name])).size).toBe(values.length);
  for (const name of [...values, "lock", "key", "ice", "link", "bomb"])
    expect(marks[name]).toMatch(/^M/);
});
test("symbols sit at the center of solid pieces and inside the elbow of an L", () => {
  expect(
    iconCenter([
      [1, 1],
      [2, 1],
      [1, 2],
      [2, 2],
    ]),
  ).toEqual([200, 200]);
  expect(
    iconCenter([
      [1, 1],
      [2, 1],
      [2, 2],
    ]),
  ).toEqual([250, 150]);
  expect(
    iconCenter([
      [0, 0],
      [0, 1],
    ]),
  ).toEqual([50, 100]);
});
