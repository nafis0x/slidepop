import { test, expect } from "vitest";
import { marks, iconCenter } from "../src/game/browser/icons";
test("only rule indicators have glyphs", () => {
  expect(Object.keys(marks).sort()).toEqual([
    "bomb",
    "ice",
    "key",
    "link",
    "lock",
  ]);
  for (const path of Object.values(marks)) expect(path).toMatch(/^M/);
});
test("rule markers sit at the center of solid pieces and inside the elbow of an L", () => {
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
