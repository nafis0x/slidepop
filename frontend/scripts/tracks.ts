import bank from "./compact-seeds.json";
import { verifySustained } from "../src/game/puzzles/branches";
import { profile } from "../src/game/puzzles/profiles";
import { geometry } from "../src/game/puzzles/geometry";
import { helperBand } from "../src/game/puzzles/stages";
import {
  play,
  dirs,
  type Board,
  type Move,
  type Piece,
} from "../src/game/engine";
import levels from "../src/game/levels.json";
import { random } from "../src/game/puzzles/generate";
import { orient } from "../src/game/puzzles/orient";
import { identity } from "../src/game/puzzles/identity";
import { type Candidate } from "../src/game/puzzles/verify";
// Pack compact pieces around a recessed center. Before placing each gate,
// exclude all alignments reachable prior to the intended exit stage.
export type Arena = {
  N: number;
  points: number[][];
  walls: number[];
  rank: (x: number, y: number) => number;
  k: number;
};
export function make(L: number, seed: number, arena?: Arena) {
  const rand = random(seed),
    pick = <T>(a: T[]) => a[Math.floor(rand() * a.length)];
  const source: Board = levels[L - 1],
    { title, limit } = source;
  const N = arena?.N ?? (L <= 3 ? pick([6, 7]) : L <= 12 ? pick([7, 8, 8]) : 8),
    walls = [Math.floor((N - 1) / 2), Math.floor((N - 1) / 2) + N];
  for (let y = 2; y < N - 2; y++)
    for (let x = 2; x < N - 2; x++) walls.push(y * N + x);
  if (N >= 7) {
    for (let extras = pick([0, 1, 2, 3]); extras > 0; extras--)
      walls.splice(2 + Math.floor(rand() * (walls.length - 2)), 1);
  }
  if (arena) walls.splice(0, walls.length, ...arena.walls);
  const b: Board = { N, L, title, limit, walls, P: [], gates: [] };
  const z = N - 2,
    points = [[z, 0]];
  for (let y = 2; y <= z; y += 2) points.push([z, y]);
  for (let x = z - 2; x >= 0; x -= 2) points.push([x, z]);
  for (let y = z - 2; y >= 0; y -= 2) points.push([0, y]);
  if (N === 8) points.unshift([4, 0]);
  if (N === 7)
    points.splice(
      0,
      points.length,
      [5, 0],
      [5, 2],
      [5, 4],
      [3, 5],
      [1, 5],
      [0, 3],
      [0, 1],
    );
  if (arena) points.splice(0, points.length, ...arena.points);
  const k =
    arena?.k ??
    (N === 6
      ? pick([6, 7])
      : N === 7
        ? 7
        : L >= 13
          ? pick([8, 9, 10])
          : pick([8, 9, 10]));
  const ids = Array.from({ length: k }, (_, i) => i);
  const rock = source.P.some((p) => p.rock)
    ? L >= 7
      ? pick([k - 1, k - 2, 2])
      : pick([0, k - 1, 1, k - 2])
    : -1;
  const ice = L >= 7 ? 0 : -1,
    lock = L >= 10 ? 1 : -1;
  if (
    new Set([rock, ice, lock].filter((i) => i >= 0)).size !==
    [rock, ice, lock].filter((i) => i >= 0).length
  )
    return;
  for (const i of ids) {
    const [x, y] = points[i];
    const skip = pick([-1, -1, 0, 1, 2, 3]);
    const cells = [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ]
      .filter((_, j) => j !== skip)
      .map(([u, v]) => [x + u, y + v]);
    if ((i === 0 || i === k - 1) && rand() < 0.45)
      cells.splice(0, cells.length, [x, y], [x, y + 1]);
    b.P.push({ id: "ABCDEFGHIJKL"[i], cells, color: "gray" });
  }
  if (b.P.filter((p) => p.cells.length === 3).length < 2) return;
  const geo = geometry(b),
    { slots, gates, narrow, pin, distances, all } = geo;
  const rank =
    arena?.rank ??
    ((x: number, y: number) =>
      x >= z - 1 && y <= 2
        ? x + y
        : x >= z - 1
          ? z + y + z - x
          : y >= z - 1
            ? 3 * z - x + z - y
            : 3 * z + z - y + x);
  const packed = ids.map(() => 0);
  let space = all;
  const reverse = L < 7 && rand() < 0.5;
  for (const i of reverse ? ids.slice().reverse() : ids) {
    const order = space[i]
      .slice()
      .sort(
        (a, b) =>
          (rank(slots[i][a].x, slots[i][a].y) -
            rank(slots[i][b].x, slots[i][b].y)) *
          (reverse ? -1 : 1),
      );
    const choice = order[0];
    const next = pin(ids, space, i, choice);
    if (!next) return;
    space = next;
    packed[i] = choice;
  }
  const linked = source.P.some((p) => p.link),
    count = k - Number(rock >= 0),
    total = count + Number(linked),
    keys = L >= 14 ? 2 : 1;
  const opening =
    L <= 6
      ? [
          [6, 7],
          [8, 9],
          [9, 10],
          [11, 13],
          [12, 14],
          [13, 16],
        ][L - 1]
      : [L < 13 ? 13 : L < 19 ? 14 : 15, 25];
  type Gate = { s: number; len: number; dir: string; t: number };
  type Step = { i: number; g: Gate; path: Move[] };

  let fuel = 80;
  function search(
    active: number[],
    prev: number[][],
    state: number[],
    past: number[][][],
    steps: Step[],
  ): Step[] | undefined {
    if (--fuel < 0) return;
    const s = steps.length;

    if (s === count) return steps;
    const band = helperBand(L, s, total);
    const frozen = (i: number) =>
      (i === ice && s < 3) || (i === lock && s < keys);
    const reach = narrow(
      active,
      all.map((a, i) => (frozen(i) ? [state[i]] : a)),
    );
    if (!reach) return;
    const options = [];
    for (const i of active) {
      if (i === rock || frozen(i)) continue;
      for (const g of gates[i]) {
        if (
          steps.some(
            ({ g: a }) =>
              g.dir === a.dir && g.s < a.s + a.len && a.s < g.s + g.len,
          )
        )
          continue;
        if (past.some((d, j) => helperBand(L, j, total) && d[i].includes(g.t)))
          continue;
        const end = pin(active, reach, i, g.t);
        if (!end) continue;
        const required = active.filter(
          (a) => a !== i && !end[a].some((v) => prev[a].includes(v)),
        );
        const movers = active.filter(
          (a) => a !== i && !end[a].includes(state[a]),
        );
        if (
          band &&
          (required.length < band[0] ||
            movers.length > band[1] ||
            (s < 4 && required.length !== movers.length))
        )
          continue;
        if (!band && movers.length > 1) continue;
        if (
          linked &&
          s === count - 1 &&
          (b.P[i].cells.length < 3 || i === lock || i === ice)
        )
          continue;
        const remaining = [...movers, i];
        let cost = 1;
        remaining.forEach((a) => {
          const d = distances(a, state[a]),
            m = Math.min(...end[a].map((v) => d[v]));
          cost += m;
        });
        if (!s && (cost < opening[0] || cost > opening[1])) continue;
        const next = state.slice(),
          path: Move[] = [];
        let ok = true;
        while (remaining.length) {
          let moved = false;
          for (const [index, a] of remaining.entries()) {
            const list = slots[a];
            const q = [next[a]],
              from = new Map<number, number>();
            from.set(q[0], -1);
            let found = -1;
            for (const v of q) {
              if (end[a].includes(v)) {
                found = v;
                break;
              }
              for (const w of list[v].edges) {
                if (
                  from.has(w) ||
                  active.some(
                    (h) =>
                      h !== a &&
                      (list[w].lo & slots[h][next[h]].lo ||
                        list[w].hi & slots[h][next[h]].hi),
                  )
                )
                  continue;
                from.set(w, v);
                q.push(w);
              }
            }
            if (found < 0) continue;
            const chain: Move[] = [];
            for (let z = found; z !== next[a];) {
              const before = from.get(z)!;
              const d = Object.keys(dirs).find(
                (d) =>
                  dirs[d][0] === list[z].x - list[before].x &&
                  dirs[d][1] === list[z].y - list[before].y,
              )!;
              chain.push({ id: b.P[a].id, d, n: 1 });
              z = before;
            }
            path.push(...chain.reverse());
            next[a] = found;
            remaining.splice(index, 1);
            moved = true;
            break;
          }
          if (!moved) {
            ok = false;
            break;
          }
        }
        if (!ok || (!s && path.length + 1 !== cost)) continue;
        path.push({ id: b.P[i].id, d: g.dir, n: 1 });
        options.push({
          i,
          g,
          path,
          end,
          next,
          score: rand() * 4 - path.length,
        });
      }
    }
    options.sort((a, b) => b.score - a.score);
    for (const { i, g, path, end, next } of options) {
      const ans = search(
        active.filter((x) => x !== i),
        end,
        next,
        [...past, reach.map((a, i) => (frozen(i) ? [] : a))],
        [...steps, { i, g, path }],
      );
      if (ans) return ans;
    }
  }
  const plan = search(
    ids,
    packed.map((v) => [v]),
    packed,
    [],
    [],
  );
  if (!plan) return;
  for (const i of ids)
    b.P[i].cells = slots[i][packed[i]].cells.map((v) => [
      v % N,
      Math.floor(v / N),
    ]);
  if (rock >= 0) b.P[rock].rock = true;
  if (ice >= 0) b.P[ice].ice = 3;
  if (lock >= 0) {
    b.P[lock].lock = keys;
    if (limit) b.P[lock].bomb = source.P.find((p) => p.bomb)!.bomb;
  }
  const colors = [
    "blue",
    "red",
    "mint",
    "gold",
    "violet",
    "pink",
    "orange",
    "indigo",
    "lime",
    "teal",
    "plum",
    "brown",
    "cyan",
  ];
  const paint = () =>
    colors.splice(Math.floor(rand() * Math.min(6, colors.length)), 1)[0];
  const route: Move[] = [];
  for (const [
    j,
    {
      i,
      g: { dir, s, len },
      path,
    },
  ] of plan.entries()) {
    const p = b.P[i];
    p.color = paint();
    if (j < keys && lock >= 0) p.key = true;
    const gate: Board["gates"][number] = { dir, s, len, color: p.color };
    if (j === 1 && source.P.some((p) => p.stripe)) {
      p.stripe = true;
      gate.stripe = true;
    }
    b.gates.push(gate);
    route.push(...path);
  }
  if (source.P.some((p) => p.axis)) {
    const p = b.P.find((p) => {
      const a = route.filter((m) => m.id === p.id);
      return a.length && a.every((m) => !!dirs[m.d][0] === !!dirs[a[0].d][0]);
    });
    if (!p) return;
    p.axis = dirs[route.find((m) => m.id === p.id)!.d][0] ? "H" : "V";
  }
  if (source.P.some((p) => p.inner)) {
    let ok = false;
    for (let j = plan.length - 1 - Number(linked); j >= 1; j--) {
      const { g, i } = plan[j],
        p = b.P[i];

      const other = gates[i].find(
        (h) =>
          h.t === g.t &&
          h.dir !== g.dir &&
          !b.gates.some(
            (a) => h.dir === a.dir && h.s < a.s + a.len && a.s < h.s + h.len,
          ),
      );
      if (!other) continue;
      const { dir, s, len } = other;
      p.inner = paint();
      p.nest = true;
      b.gates.push({ dir, s, len, color: p.inner });
      route.splice(route.indexOf(plan[j].path.at(-1)!) + 1, 0, {
        id: p.id,
        d: dir,
        n: 1,
      });
      ok = true;
      break;
    }
    if (!ok) return;
  }
  if (linked) {
    const { i, g } = plan.at(-1)!,
      p = b.P[i],
      [dx, dy] = dirs[g.dir];
    const projection = ([x, y]: number[]) => dx * x + dy * y;
    const edge = Math.max(...p.cells.map(projection));
    const q: Piece = {
      id: "Z",
      color: paint(),
      link: true,
      cells: p.cells.filter((c) => projection(c) !== edge),
    };
    p.cells = p.cells.filter((c) => projection(c) === edge);
    p.link = true;
    const gate = b.gates[plan.length - 1];

    gate.len = p.cells.length;
    gate.s =
      g.s +
      Math.min(...p.cells.map((c) => c[dx ? 1 : 0])) -
      (dx ? slots[i][packed[i]].y : slots[i][packed[i]].x);
    b.P.push(q);
    let state = b.P;
    for (const m of route) {
      const a = play(b, state, m);
      if (!a) return;
      state = a.pieces;
    }
    const queue = [{ state, path: [] as Move[] }],
      seen = new Set<string>();
    let ok = false;
    finish: for (const a of queue) {
      const piece = a.state.find((p) => p.id === "Z")!;
      const key = piece.cells[0].join();
      if (seen.has(key)) continue;
      seen.add(key);
      for (const d in dirs) {
        const m = { id: "Z", d, n: 1 },
          r = play(b, a.state, m);
        if (r) queue.push({ state: r.pieces, path: [...a.path, m] });
      }
      const s = Math.min(...piece.cells.map((c) => c[dx ? 1 : 0])),
        len = q.cells.length;
      if (
        b.gates.some((h) => h.dir === g.dir && h.s < s + len && s < h.s + h.len)
      )
        continue;
      b.gates.push({ s, len, dir: g.dir, color: q.color });
      const m = { id: "Z", d: g.dir, n: 1 };
      if (play(b, a.state, m)?.exit) {
        route.push(...a.path, m);
        ok = true;
        break finish;
      }
      b.gates.pop();
    }
    if (!ok) return;
  }
  if (new Set(b.gates.map((g) => g.dir)).size < 4) return;
  return { board: b, route, seed };
}
// Try a fourth cell on an elbow. The motion trace rules out collisions
// before we carve a recess or change the width of an outlet.
function sculpt(c: Candidate) {
  const { board: b, route } = c,
    n = b.N;
  const options = b.P.flatMap((p, i) => {
    if (p.cells.length !== 3 || p.link || p.inner) return [];
    const result: { i: number; cell: number[]; priority: number }[] = [];
    for (const [x, y] of p.cells)
      for (const [dx, dy] of Object.values(dirs)) {
        const cell = [x + dx, y + dy],
          cells = [...p.cells, cell];
        const span = [0, 1].map(
          (a) =>
            Math.max(...cells.map((v) => v[a])) -
            Math.min(...cells.map((v) => v[a])),
        );
        if (Math.max(...span) !== 2) continue;
        const straight = cells.some((a) =>
          [0, 1].some((k) => cells.filter((v) => v[k] === a[k]).length === 3),
        );
        const center = cells.some(
          ([u, v]) =>
            cells.filter(([l, r]) => Math.abs(u - l) + Math.abs(v - r) === 1)
              .length === 3,
        );
        result.push({ i, cell, priority: center ? 1 : straight ? 2 : 0 });
      }
    return result;
  }).sort((a, b) => a.priority - b.priority);
  let state = b.P;
  const trace = [state];
  for (const m of route) {
    state = play(b, state, m)!.pieces;
    trace.push(state);
  }
  outer: for (const { i, cell } of options) {
    const p = b.P[i],
      holes = new Set<number>();
    for (const pieces of trace) {
      const a = pieces.find((a) => a.id === p.id);
      if (!a) break;
      const x = cell[0] + a.cells[0][0] - p.cells[0][0],
        y = cell[1] + a.cells[0][1] - p.cells[0][1];
      if (
        x < 0 ||
        x >= n ||
        y < 0 ||
        y >= n ||
        pieces.some((q) => q.cells.some(([u, v]) => x === u && y === v))
      )
        continue outer;
      holes.add(y * n + x);
    }
    const alt = structuredClone(c),
      q = alt.board.P[i];
    q.cells.push(cell);
    alt.board.walls = b.walls.filter((w) => !holes.has(w));
    if (!p.rock) {
      const g = alt.board.gates.find((g) => g.color === p.color)!;
      const axis = dirs[g.dir][0] ? 1 : 0;
      const low = Math.min(...p.cells.map((v) => v[axis]));
      g.s += Math.min(0, cell[axis] - low);
      g.len =
        Math.max(...q.cells.map((v) => v[axis])) -
        Math.min(...q.cells.map((v) => v[axis])) +
        1;
    }
    if (approved(alt)) return alt;
  }
  return c;
}
function approved(c: Candidate) {
  return verifySustained(c, profile(c.board.L), {
    deadline: Infinity,
    maxStates: 500000,
  }).ok;
}
export function tracks(L: number, count: number, seed: number) {
  const seen = new Set<string>(),
    out: Candidate[] = [];
  for (let n = 1; n <= 16000 && out.length < count; n++) {
    const roll =
      (seed === 1142 ? bank[L - 1]?.[n - 1] : undefined) ??
      Math.imul(n + Math.imul(L - 1, 877) + seed - 1142, 33493217) >>> 0;
    const c = make(L, roll);
    if (!c || !approved(c)) continue;
    const t = orient(sculpt(c), roll % 8);
    const signature = identity(t.board),
      moves = decisions(t.route);
    if (seen.has(signature) || seen.has(moves) || !approved(t)) continue;
    seen.add(signature);
    seen.add(moves);
    out.push(recesses(t));
  }
  console.log("Level", L, out.length);
  if (out.length !== count) throw Error("shortage " + L);
  return out;
}

// The first movement on each axis fixes the orientation. Consecutive
// swipes along the same line are one choice regardless of distance.
export function decisions(path: Move[]) {
  const names = new Map<string, string>();
  const turns: string[] = [];
  for (const m of path) {
    if (!names.has(m.d)) {
      const i = names.size;
      names.set(m.d, String(i));
      names.set("DURL"["UDLR".indexOf(m.d)], String(i + 1));
    }
    const turn = m.id + names.get(m.d);
    if (turn !== turns.at(-1)) turns.push(turn);
  }
  return turns.join("/");
}

// Open extra parking space wherever doing so preserves the complete
// certificate. Keep the outside notch so each board has a broken rim.
function recesses(c: Candidate) {
  const n = c.board.N,
    rand = random(c.seed);
  const cells = c.board.walls.filter(
    (v) =>
      Math.min(
        v % n,
        n - 1 - (v % n),
        Math.floor(v / n),
        n - 1 - Math.floor(v / n),
      ) >= 2,
  );
  let best = c;
  while (cells.length) {
    const [w] = cells.splice(Math.floor(rand() * cells.length), 1);
    if ([w - 1, w + 1, w - n, w + n].every((v) => best.board.walls.includes(v)))
      continue;
    const candidate = {
      ...best,
      board: { ...best.board, walls: best.board.walls.filter((a) => a !== w) },
    };
    if (approved(candidate)) best = candidate;
  }
  return best;
}
