import {
  dirs,
  play,
  validate,
  remaining,
  expired,
  type Board,
  type Piece,
  type Move,
} from "../engine";
import { space, spend, type Budget } from "./space";
import type { ProfileRules } from "./profiles";
import { orient } from "./orient";
import levels from "../levels.json";
export type Candidate = { board: Board; route: Move[]; seed: number };
export type Verdict =
  | { ok: false; reason: string }
  | {
      ok: true;
      opening: number;
      decision: string;
      travel: number[];
      margin: number;
      floor: number;
      events: string[];
    };
const lengths = [
  40, 40, 49, 55, 56, 60, 60, 62, 74, 71, 67, 93, 91, 87, 73, 86, 101, 114, 111,
  117, 152, 102, 166, 131, 135, 142, 168, 134, 149, 129,
];
export function lowerBound(board: Board, p: Piece, budget: Budget) {
  const queue = [
      { piece: { ...p, ice: 0, lock: 0, link: false } as Piece, n: 0 },
    ],
    seen = new Set<string>();
  for (const { piece, n } of queue) {
    const key = piece.color + piece.cells[0].join(",");
    if (seen.has(key)) continue;
    seen.add(key);
    spend(budget);
    for (const d in dirs) {
      const step = play(board, [piece], { id: p.id, d, n: 1 });
      if (!step) continue;
      if (!step.pieces.length) return n + 1;
      queue.push({ piece: step.pieces[0], n: n + 1 });
    }
  }
  return Infinity;
}
function inventory(b: Board) {
  return JSON.stringify([
    b.N,
    b.limit,
    b.L === 4 ? 0 : b.walls.length,
    b.gates.map(({ s, ...gate }) => gate),
    b.P.map(({ cells, ...p }) => {
      const [x, y] = cells[0];
      return [p, cells.map(([a, b]) => [a - x, b - y])];
    }),
  ]);
}
const inventories = new Map<number, Set<string>>();
function validInventory(b: Board) {
  if (!inventories.has(b.L)) {
    const t = { board: levels[b.L - 1], seed: 0, route: [] };
    inventories.set(
      b.L,
      new Set(
        Array.from({ length: 8 }, (_, i) => inventory(orient(t, i).board)),
      ),
    );
  }
  return inventories.get(b.L)!.has(inventory(b));
}
export function verify(c: Candidate, r: ProfileRules, budget: Budget): Verdict {
  const { board: b, route } = c;
  const bad = (reason: string): Verdict => ({ ok: false, reason });
  try {
    validate(b);
    if (b.L === 4 && b.walls.length > 17) return bad("wall budget");
    if (r.L !== b.L || !validInventory(b)) return bad("inventory");
    const reference = lengths[b.L - 1];
    if (Math.abs(route.length - reference) > reference * 0.15)
      return bad("length");
    const counts = b.P.map(() => 0),
      cuts: number[] = [],
      actors = new Set<string>(),
      open: string[] = [],
      positions = new Set<string>();
    const events = new Set<string>();
    let pieces = b.P,
      margin = Infinity,
      rock = false,
      axis = false;
    for (const [k, m] of route.entries()) {
      spend(budget);
      const time = (k + 1) * 1450;
      const p = pieces.find((p) => p.id === m.id);
      if (!p || m.n !== 1) return bad("move");
      const key = JSON.stringify(pieces);
      if (positions.has(key)) return bad("cycle");
      positions.add(key);
      const result = play(b, pieces, m, time);
      if (!result || expired(b, result.pieces, time)) return bad("illegal");
      if (!cuts.length) {
        actors.add(m.id);
        open.push(m.id + m.d);
      }
      if (p.link) events.add("linked");
      if (p.rock) events.add("park");
      if (p.axis) events.add("axis");
      if (p.inner && result.exit === p.id) events.add("peel");
      for (const before of pieces) {
        const after = result.pieces.find((q) => q.id === before.id);
        if (before.ice && after && !after.ice) events.add("thaw");
        if (before.lock && after && !after.lock) events.add("unlock");
        if (before.stripe && !after) events.add("stripe");
        if (before.bomb && !after) events.add("rescue");
      }
      if (p.rock) rock = true;
      if (p.axis) axis = true;
      for (const [i, q] of b.P.entries())
        if (
          q.id === m.id ||
          (p.link && pieces.find((a) => a.id === q.id)?.link)
        )
          counts[i]++;
      if (remaining(result.pieces) < remaining(pieces)) cuts.push(k + 1);
      for (const q of pieces)
        if (q.bomb) margin = Math.min(margin, q.bomb * 1000 - time);
      pieces = result.pieces;
    }
    if (remaining(pieces)) return bad("unfinished");
    if (b.limit)
      margin = Math.min(margin, b.limit * 1000 - route.length * 1450);
    if (
      (!axis && b.P.some((p) => p.axis)) ||
      (!rock && b.P.some((p) => p.rock))
    )
      return bad("mechanic");
    const required = {
      ice: "thaw",
      lock: "unlock",
      inner: "peel",
      stripe: "stripe",
      link: "linked",
      bomb: "rescue",
    };
    for (const [field, event] of Object.entries(required)) {
      if (b.P.some((q) => q[field as keyof Piece]) && !events.has(event))
        return bad("missing " + event);
    }
    let opening = cuts[0];
    if (r.opening) {
      const { search, anchors, ids, tables } = space(b);
      for (const i of ids) {
        if (!b.P[i].rock && tables[i][anchors[i]].dist < r.min)
          return bad("short travel");
        if (search(anchors, budget, [i])) return bad("solo");
        if (r.helpers >= 2)
          for (const j of ids)
            if (j > i && search(anchors, budget, [i, j])) return bad("pair");
      }
      const first = search(anchors, budget, ids);
      if (!first) return bad("blocked");
      opening = first.path.length;
      if (
        opening < r.opening[0] ||
        opening > r.opening[1] ||
        cuts[0] !== opening
      )
        return bad("opening");
      if (r.L === 1 && actors.size !== 2) return bad("helpers");
      let pos = anchors.slice(),
        away = false;
      for (const m of route.slice(0, opening)) {
        const i = b.P.findIndex((p) => p.id === m.id),
          t = tables[i][pos[i]];
        if (t.exit === m.d) pos[i] = -1;
        else {
          pos[i] = t.adj["UDLR".indexOf(m.d)];
          if (tables[i][pos[i]].dist > t.dist) away = true;
        }
      }
      if (r.L <= 4 && ids.some((i) => search(pos, budget, [i])))
        return bad("follow-up");
      if (r.L === 4 && !away) return bad("parking");
      if (r.L === 5) {
        // A piece with no path even on an otherwise empty board proves the rock must move.
        const rock = b.P.find((p) => p.rock)!;
        const frozen = space({
          ...b,
          walls: [...b.walls, ...rock.cells.map(([x, y]) => x + y * b.N)],
        });
        if (
          !ids.some(
            (i) =>
              !b.P[i].rock && frozen.tables[i][anchors[i]].dist === Infinity,
          )
        )
          return bad("optional rock");
      }
      if (
        r.L === 6 &&
        [0, 1, 2].filter(
          (i) =>
            new Set(route.slice(i ? cuts[i - 1] : 0, cuts[i]).map((m) => m.id))
              .size > 1,
        ).length < 2
      )
        return bad("lanes");
    } else {
      for (const p of b.P)
        if (!p.rock && lowerBound(b, p, budget) < r.min)
          return bad("short travel");
    }
    if (counts.some((v, i) => !b.P[i].rock && (v < r.min || v > r.max)))
      return bad("travel");
    return {
      ok: true,
      opening,
      // Exhaustive relaxed BFS never overestimates distance. Each input moves
      // any one piece by at most a cell, including linked pieces.
      floor: r.opening ? opening : r.min,
      events: [...events],
      decision: open.join(" "),
      travel: counts,
      margin,
    };
  } catch (e) {
    return bad(e instanceof Error ? e.message : "invalid");
  }
}
