import { expect, it } from "vitest";
import { auditBranches } from "../src/game/puzzles/branches";
import old from "./fixtures/thin-ice.json";
it("rejects a template with a free first choice", () => {
  expect(() => auditBranches(old)).toThrow();
});

import { readFileSync } from "node:fs";
import { shiftGate } from "../src/game/puzzles/generate";
import { verifySustained } from "../src/game/puzzles/branches";
import { profile } from "../src/game/puzzles/profiles";
import { type Candidate } from "../src/game/puzzles/verify";
// This counterexample depends on the original track geometry and its
// retained hints. A different campaign starter has different branches.
const item = JSON.parse(
  readFileSync("tests/fixtures/retired-starter.json", "utf8"),
);
const hints: string = JSON.parse(
  readFileSync("public/puzzles/hints-1.json", "utf8"),
)[item.id];
const sample: Candidate = {
  ...item,
  route: hints.match(/../g)!.map(([id, d]) => ({ id, d, n: 1 })),
};
it("rejects an alternate third removal despite a winning reference path", () => {
  expect(auditBranches(sample)[2].required).toHaveLength(1);
  expect(() => auditBranches(shiftGate(sample, 742)!)).toThrow(
    "alternate exit 2",
  );
});
it("never certifies a partial replay", () => {
  expect(
    verifySustained(sample, profile(1), { deadline: Infinity, maxStates: 1 }),
  ).toEqual({ ok: false, reason: "inconclusive" });
});
