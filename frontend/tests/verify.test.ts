import { it, expect } from "vitest";
import levels from "../src/game/levels.json";
import routes from "./routes.json";
import { verify } from "../src/game/puzzles/verify";
import { profile } from "../src/game/puzzles/profiles";
it("known openings and exhausted proof", () => {
  for (const i of [0, 1]) {
    const c = { board: levels[i], route: routes[i], seed: 1 };
    const verdict = verify(c, profile(i + 1), {
      maxStates: 50000,
      deadline: Infinity,
    });
    expect(verdict.ok && verdict.opening).toBe(7 + i);
    expect(
      verify(c, profile(i + 1), { maxStates: 1, deadline: Infinity }),
    ).toMatchObject({ ok: false, reason: "inconclusive" });
    for (const route of [c.route.slice(1), [{ ...c.route[0], n: 2 }], []])
      expect(
        verify({ ...c, route }, profile(i + 1), {
          maxStates: 10000,
          deadline: Infinity,
        }).ok,
      ).toBe(false);
  }
});

it("requires replay evidence of the later mechanics and a proven opening floor", () => {
  for (let L = 7; L <= 30; L++) {
    const result = verify(
      { board: levels[L - 1], route: routes[L - 1], seed: 1 },
      profile(L),
      { maxStates: 500000, deadline: Infinity },
    );
    expect(result.ok && result.floor).toBe(profile(L).min);
    expect(result.ok && result.events).toContain("thaw");
    if (L >= 25) expect(result.ok && result.events).toContain("rescue");
  }
});
