import { expect, test } from "vitest";
import { describeExit, describeResult } from "../src/game/mastery";
const a = { id: "a", color: "red", cells: [[0, 0]] },
  b = { ...a, id: "b" };
test("clears count actual pieces, including paired exits and excluding rocks", () => {
  expect(describeExit([a, b], [b], 2)).toBe("1 of 2 cleared");
  expect(
    describeExit(
      [a, b, { ...a, id: "c", rock: true }],
      [{ ...a, id: "c", rock: true }],
      3,
    ),
  ).toBe("3 of 3 cleared");
  expect(describeExit([a, b], [a, b], 2)).toBe("");
  expect(
    describeExit([{ ...a, inner: "blue" }], [{ ...a, color: "blue" }], 2),
  ).toBe("Inner block revealed");
});
test("exits tell the player what changed", () => {
  for (const [from, to, expected] of [
    [{ lock: 2 }, { lock: 1 }, "Lock 2 → 1"],
    [{ lock: 1 }, { lock: 0 }, "Lock opened"],
    [{ ice: 2 }, { ice: 1 }, "Ice 2 → 1"],
    [{ ice: 1 }, { ice: 0 }, "Block thawed"],
    [{ link: true }, {}, "Link released"],
  ] as const) {
    expect(describeExit([a, { ...b, ...from }], [{ ...b, ...to }], 2)).toBe(
      expected,
    );
  }
});
test("only improvements beat the old score", () => {
  expect(describeResult(28)).toBe("First clear · 28 moves");
  expect(describeResult(25, 28)).toBe("New best · 25 moves · 3 fewer");
  expect(describeResult(28, 28)).toBe("28 moves · Best 28");
  expect(describeResult(29, 28)).toBe("29 moves · Best 28");
});
