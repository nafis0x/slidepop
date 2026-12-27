const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);
import { campaign } from "./campaign.mjs";
import { helperFloor } from "./crossings.mjs";
import seeds from "./crossing-seeds.json";
import levels from "../src/game/levels.json";
import { validate, play } from "../src/game/engine";
import { replayStages } from "../src/game/puzzles/stages";
import { verifySustained } from "../src/game/puzzles/branches";
import type { Candidate } from "../src/game/puzzles/verify";
import { profile } from "../src/game/puzzles/profiles";
import { tracks } from "./tracks";

// Each row stores the base seed and wall cell (-1 for none). Null retains
// the corresponding original track. Previous assignments are kept separately.
const generated = new WeakSet<Candidate>();
function crossing(L: number, seed: number, wall: number) {
  const c = campaign(levels[L - 1], seed, play, wall) as
    (Candidate & { proof: number[][] }) | undefined;
  if (!c) throw Error("Unverified seed " + seed);
  generated.add(c);
  return c;
}
export function collect(L: number, count: number, seed: number) {
  const rows = (seeds as Record<number, (number[] | null)[]>)[L];
  const original = L <= 2 ? tracks(L, count, seed) : [];
  return rows
    .slice(0, count)
    .map((row, i) => (row ? crossing(L, row[0], row[1]) : original[i]));
}
export function verify(c: Candidate) {
  const { board, route, seed } = c,
    L = board.L;
  const entry = (seeds as Record<number, (number[] | null)[]>)[L].find(
    (r) => r?.[0] === seed,
  );
  if (!entry && L <= 2)
    return verifySustained(c, profile(L), {
      maxStates: 500000,
      deadline: Infinity,
    });
  validate(board);
  const original = generated.has(c)
    ? (c as ReturnType<typeof crossing>)
    : crossing(L, seed, entry?.[1] ?? -1);
  if (
    !same(board, original.board) ||
    !same(
      route.map(({ id, d, n }) => ({ id, d, n })),
      original.route,
    )
  )
    throw Error("Crossing mismatch " + seed);
  let margin = board.limit
    ? board.limit * 1000 - route.length * 1450
    : Infinity;
  const report = replayStages(board, route).map(
    ({ id, path, helpers, offset }, i) => {
      const fuse = board.P.find((p) => p.id === id)?.bomb;
      if (fuse)
        margin = Math.min(margin, fuse * 1000 - (offset + path.length) * 1450);
      // Stripping locks/axes and treating the first peel as an exit relaxes
      // the puzzle. A split rectangle remains rigid until its first removal.
      const minimumHelpers = helperFloor(L, i);
      if (
        minimumHelpers &&
        (helpers.length < minimumHelpers ||
          path.length !== original.proof[i][0])
      )
        throw Error("Stage mismatch " + seed);
      return {
        id,
        helpers,
        minimumHelpers,
        payoff: !minimumHelpers,
        swipes: path.length,
        swipeFloor: minimumHelpers ? path.length : 1,
      };
    },
  );
  if (margin <= 0) throw Error("Expired route " + seed);
  return {
    ok: true as const,
    report,
    opening: report[0].swipes,
    margin,
    travel: board.P.map((p) => route.filter((m) => m.id === p.id).length),
  };
}
export function lowerBound(
  row: { required: string[] } | { minimumHelpers: number },
) {
  return "required" in row ? row.required.length : row.minimumHelpers;
}
