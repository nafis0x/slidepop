import { it, expect } from "vitest";
import { chapters, profile } from "../src/game/puzzles/profiles";
it("three beginner levels", () => {
  expect(chapters.map((c) => [c.first, c.last])).toEqual([
    [1, 3],
    [4, 6],
    [7, 12],
    [13, 18],
    [19, 24],
    [25, 30],
  ]);
  expect(Array.from({ length: 30 }, (_, i) => profile(i + 1).L)).toEqual(
    Array.from({ length: 30 }, (_, i) => i + 1),
  );
  expect(profile(3).opening).toEqual([9, 10]);
  expect(profile(4).opening).toEqual([11, 13]);
});
