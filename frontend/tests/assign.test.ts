import { it, expect } from "vitest";
import { empty } from "../src/storage/save";
import { prepare } from "../src/game/puzzles/assign";
import { pick } from "../src/game/puzzles/catalog";
it("migrates legacy checkpoints and retires corrupt layouts independently", () => {
  const a = prepare(
    { ...empty, seen: true, best: { 0: 40 }, swipeBest: { 0: 40 }, last: 1 },
    123,
  );
  expect(a.layouts![0]).toBeUndefined();
  a.layouts![0] = structuredClone(pick(1, 123));
  expect(a.layouts![1].source).toBe("pool");
  a.layouts![0].id = "bad";
  const b = prepare(a, 123);
  expect(b.best[0]).toBe(40);
  expect(b.swipeBest[0]).toBeUndefined();
  expect(b.layouts![1]).toEqual(a.layouts![1]);
  expect(pick(1, 123)).toEqual(pick(1, 123));
  expect(
    new Set(Array.from({ length: 100 }, (_, i) => pick(1, i).id)).size,
  ).toBeGreaterThan(1);
});

it("rejects stale layout scores and checkpoints without losing unlocks", () => {
  const current = prepare(empty, 5);
  const next = prepare({
    ...current,
    run: { level: 0, moves: [], revision: 3, layoutId: "retired" },
    recordIds: { 0: "retired" },
    swipeBest: { 0: 1 },
    best: { 0: 1 },
  });
  expect(next.swipeBest[0]).toBeUndefined();
  expect(next.run).toBeUndefined();
  expect(next.best[0]).toBe(1);
});

import levels from "../src/game/levels.json";
import { layout } from "../src/game/puzzles/model";
for (const i of [0, 1, 2, 3, 4, 5, 6, 29]) {
  it(
    "retires the original layout at level " + (i + 1) + " before resuming",
    () => {
      const old = layout(levels[i], 0, "legacy");
      for (const seeded of [false, true]) {
        const p = prepare({
          ...empty,
          seen: true,
          last: i,
          best: { 0: 40, [i]: 50 },
          swipeBest: { 0: 40, [i]: 50 },
          ...(seeded
            ? {
                seed: 123,
                layouts: { 0: layout(levels[0], 0, "legacy"), [i]: old },
                recordIds: {
                  0: layout(levels[0], 0, "legacy").id,
                  [i]: old.id,
                },
              }
            : {}),
          run: { level: i, revision: 3, layoutId: old.id, moves: [] },
        });
        expect(p.layouts![i].source).toBe("pool");
        expect(p.run).toBeUndefined();
        expect(p.swipeBest).toEqual({});
        expect(p.best[i]).toBe(50);
        const saved = {
          level: i,
          revision: 3,
          layoutId: p.layouts![i].id,
          moves: [],
        };
        expect(prepare({ ...p, run: saved }).run).toEqual(saved);
      }
    },
  );
}

it.each([1, 2])(
  "drops a v%i pool assignment and keeps valid v3 records",
  (version) => {
    const p = prepare(empty, 7);
    const a = p.layouts![0];
    const b = pick(7, 7);
    const old = {
      ...b,
      version,
      id: b.id.replace("-v3-", "-v" + version + "-"),
    };
    const result = prepare({
      ...p,
      last: 6,
      layouts: { 0: a, 6: old },
      best: { 0: 50, 6: 80 },
      swipeBest: { 0: 50, 6: 80 },
      recordIds: { 0: a.id, 6: old.id },
      run: { level: 6, layoutId: old.id, revision: 3, moves: [] },
    });
    expect(result.layouts![6].version).toBe(3);
    expect(result.run).toBeUndefined();
    expect(result.swipeBest).toEqual({ 0: 50 });
    expect(result.best).toEqual({ 0: 50, 6: 80 });
  },
);

import previous from "./fixtures/previous-board.json";
it("retains a verified pre-wall assignment, active run and personal best", () => {
  const result = prepare(
    {
      ...empty,
      last: 3,
      layouts: { 3: previous as import("../src/game/puzzles/model").Layout },
      run: { level: 3, layoutId: previous.id, revision: 3, moves: [] },
      recordIds: { 3: previous.id },
      swipeBest: { 3: 147 },
    },
    11,
  );
  expect(result.layouts![3].id).toBe(previous.id);
  expect(result.run?.layoutId).toBe(previous.id);
  expect(result.swipeBest![3]).toBe(147);
});

import retiredStarter from "./fixtures/retired-starter.json";
it("keeps an active retired starter until a fresh session, preserving unlocks", () => {
  const old = retiredStarter as import("../src/game/puzzles/model").Layout;
  const p = prepare(
    {
      ...empty,
      layouts: { 0: old },
      best: { 0: 77 },
      swipeBest: { 0: 77 },
      recordIds: { 0: old.id },
      run: {
        level: 0,
        layoutId: old.id,
        revision: 3,
        moves: [{ id: old.board.P[0].id, d: "R", n: 1 }],
      },
    },
    33,
  );
  expect(p.run?.layoutId).toBe(old.id);
  expect(p.swipeBest[0]).toBe(77);
  const fresh = prepare({ ...p, run: undefined });
  expect(fresh.layouts![0].id).not.toBe(old.id);
  expect(fresh.best[0]).toBe(77);
  expect(fresh.swipeBest[0]).toBeUndefined();
});
