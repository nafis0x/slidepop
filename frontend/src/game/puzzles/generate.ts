import { play, dirs, type Move } from "../engine";
import type { ProfileRules } from "./profiles";
import type { Budget } from "./space";
import { verify, type Candidate } from "./verify";
import { pack } from "./pack";
export function random(seed: number) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
// Walk a solved template backwards through reversible translations only.
export function vary(t: Candidate, r: ProfileRules, seed: number) {
  const rand = random(seed),
    board = structuredClone(t.board);
  const prefix: Move[] = [];
  const seen = new Set([JSON.stringify(board.P)]);
  const depth = 1 + Math.floor(rand() * (r.L <= 6 ? 3 : 7));
  for (let step = 0; step < depth; step++) {
    const choices = [];
    for (const p of board.P)
      for (const d in dirs) {
        const m = { id: p.id, d, n: 1 };
        const next = play(board, board.P, m);
        if (!next || next.exit || seen.has(JSON.stringify(next.pieces)))
          continue;
        const inverse = { ...m, d: "DURL"["UDLR".indexOf(d)] };
        choices.push({ inverse, pieces: next.pieces });
      }
    if (!choices.length) break;
    const pick = choices[Math.floor(rand() * choices.length)];
    board.P = pick.pieces;
    seen.add(JSON.stringify(board.P));
    prefix.unshift(pick.inverse);
  }
  if (!prefix.length) return null;
  return { board, route: [...prefix, ...t.route], seed };
}
export function generate(
  t: Candidate,
  r: ProfileRules,
  seed: number,
  budget: Budget,
): Candidate | null {
  try {
    const c =
      r.L <= 6 ? pack(t.board, r, random(seed), budget) : vary(t, r, seed);
    if (!c) return null;
    const candidate = { ...c, seed };
    return verify(candidate, r, budget).ok ? candidate : null;
  } catch (e) {
    if (e instanceof Error && e.message === "inconclusive") return null;
    throw e;
  }
}
// Shift one gate and re-plan its approaches while all other pieces stay put.
// An altered approach must reach the same removal state before replay continues.
export function shiftGate(t: Candidate, seed: number): Candidate | null {
  const rand = random(seed),
    board = structuredClone(t.board),
    g = board.gates[Math.floor(rand() * board.gates.length)];
  const old = g.s;
  g.s = Math.floor(rand() * (board.N - g.len + 1));
  if (
    g.s === old ||
    board.gates.some(
      (h) =>
        h !== g && h.dir === g.dir && h.s < g.s + g.len && g.s < h.s + h.len,
    )
  )
    return null;
  let pieces = board.P,
    changed = false;
  const route: Move[] = [];
  for (const m of t.route) {
    const p = pieces.find((p) => p.id === m.id)!;
    const next = play(t.board, pieces, m);
    if (!next) return null;
    if (next.exit === p.id && m.d === g.dir && p.color === g.color) {
      if (p.inner || p.link) return null;
      const queue = [{ state: pieces, path: [] as Move[] }],
        seen = new Set<string>();
      let path: Move[] | undefined;
      outer: for (const q of queue) {
        const key = q.state.find((v) => v.id === m.id)!.cells[0].join(",");
        if (seen.has(key)) continue;
        seen.add(key);
        for (const d in dirs) {
          const step = { ...m, d },
            res = play(board, q.state, step);
          if (!res) continue;
          if (res.exit) {
            path = [...q.path, step];
            break outer;
          }
          queue.push({ state: res.pieces, path: [...q.path, step] });
        }
      }
      if (!path) return null;
      route.push(...path);
      changed = true;
    } else route.push(m);
    pieces = next.pieces;
  }
  return changed ? { board, route, seed } : null;
}
// Rebuild each removal in order after moving a wall or changing an initial pocket.
export function reroute(t: Candidate, seed: number): Candidate | null {
  const rand = random(seed),
    board = structuredClone(t.board),
    { N, P, walls } = board;
  const one = <T>(a: T[]) => a[Math.floor(rand() * a.length)];
  const taken = new Set([
    ...walls,
    ...P.flatMap((p) => p.cells.map(([x, y]) => x + N * y)),
  ]);
  const free = Array.from({ length: N * N }, (_, i) => i).filter(
    (i) => !taken.has(i),
  );
  if (!free.length) return null;
  if (walls.length && rand() < 0.55) {
    walls[Math.floor(rand() * walls.length)] = one(free);
  } else {
    const choices = [];
    for (const p of P) {
      if (p.link || p.rock) continue;
      const own = new Set(p.cells.map(([x, y]) => x + N * y));
      for (const [dx, dy] of Object.values(dirs)) {
        const cells = p.cells.map(([x, y]) => [x + dx, y + dy]);
        if (
          cells.every(
            ([x, y]) =>
              x >= 0 &&
              x < N &&
              y >= 0 &&
              y < N &&
              (!taken.has(x + y * N) || own.has(x + y * N)),
          )
        )
          choices.push({ p, cells });
      }
    }
    if (!choices.length) return null;
    const { p, cells } = one(choices);
    p.cells = cells;
  }
  let pieces = P;
  const route: Move[] = [];
  for (let k = 0; k < t.route.length;) {
    const { id } = t.route[k],
      p = pieces.find((p) => p.id === id);
    if (!p) return null;
    let end = k + 1;
    while (t.route[end]?.id === id) end++;
    if (p.link || p.rock || t.route.slice(end).some((m) => m.id === id)) {
      for (const m of t.route.slice(k, end)) {
        const res = play(board, pieces, m);
        if (!res) return null;
        pieces = res.pieces;
        route.push(m);
      }
    } else {
      const queue = [{ state: pieces, path: [] as Move[] }],
        seen = new Set<string>();
      let done = false;
      outer: for (const { state, path } of queue) {
        const piece = state.find((a) => a.id === id)!;
        const key = piece.color + piece.cells[0].join(",");
        if (seen.has(key)) continue;
        seen.add(key);
        for (const d in dirs) {
          const m = { id, d, n: 1 },
            res = play(board, state, m);
          if (!res) continue;
          if (!res.pieces.some((a) => a.id === id)) {
            pieces = res.pieces;
            route.push(...path, m);
            done = true;
            break outer;
          }
          queue.push({ state: res.pieces, path: [...path, m] });
        }
      }
      if (!done) return null;
    }
    k = end;
  }
  return { board, route, seed };
}
