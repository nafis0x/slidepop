export type Piece = {
  id: string;
  color: string;
  cells: number[][];
  lock?: number;
  key?: boolean;
  ice?: number;
  link?: boolean;
  inner?: string;
  nest?: boolean;
  axis?: string;
  rock?: boolean;
  bomb?: number;
  stripe?: boolean;
};
export type Board = {
  N: number;
  L: number;
  P: Piece[];
  walls: number[];
  title: string;
  limit?: number;
  gates: {
    s: number;
    len: number;
    dir: string;
    color: string;
    stripe?: boolean;
  }[];
};
export type Move = { id: string; d: string; n: number };
export const dirs: Record<string, number[]> = {
  U: [0, -1],
  D: [0, 1],
  L: [-1, 0],
  R: [1, 0],
};
export const remaining = (b: Piece[]) => b.filter((p) => !p.rock).length;
export function fits(p: Piece, gate: Board["gates"][number]) {
  const axis = dirs[gate.dir][0] ? 1 : 0;
  const span = p.cells.map((cell) => cell[axis]);
  return Math.max(...span) - Math.min(...span) + 1 === gate.len;
}
export function expired(l: Board, b: Piece[], ms: number) {
  return l.limit && ms >= l.limit * 1000
    ? "Time’s up"
    : b.some((p) => p.bomb && ms >= p.bomb * 1000)
      ? "Fuse expired"
      : "";
}
export function validate(l: Board) {
  const check = (ok: unknown) => {
    if (!ok) throw Error("Invalid board " + l.L);
  };
  const { N, walls, P } = l;
  check(Number.isInteger(N) && N >= 2 && N <= 20 && remaining(P));
  check(walls.every((v) => Number.isInteger(v) && v >= 0 && v < N * N));
  const used = new Set(walls);
  check(new Set(P.map((p) => p.id)).size === P.length);
  for (const g of l.gates)
    check(
      g.dir in dirs &&
        Number.isInteger(g.s) &&
        Number.isInteger(g.len) &&
        g.s >= 0 &&
        g.len > 0 &&
        g.s + g.len <= N,
    );
  for (const p of P) {
    check(p.cells.length && (!p.axis || ["H", "V"].includes(p.axis)));
    for (const [x, y] of p.cells) {
      check(
        Number.isInteger(x) &&
          Number.isInteger(y) &&
          x >= 0 &&
          x < N &&
          y >= 0 &&
          y < N &&
          !used.has(y * N + x),
      );
      used.add(y * N + x);
    }
    const connected = new Set([p.cells[0]]);
    for (const [x, y] of connected)
      for (const c of p.cells)
        if (Math.abs(c[0] - x) + Math.abs(c[1] - y) === 1) connected.add(c);
    check(connected.size === p.cells.length);
    if (!p.rock)
      for (const color of [p.color, p.inner].filter(Boolean))
        check(
          l.gates.some(
            (g) => g.color === color && fits(p, g) && (!p.stripe || g.stripe),
          ),
        );
  }
  check(P.filter((p) => p.link).length !== 1);
}
// An outward step consumes the layer. The inner shape stays at its last legal position.
export function play(l: Board, b: Piece[], m: Move, ms = 0) {
  const p = b.find((q) => q.id === m.id);
  if (
    !p ||
    !Object.hasOwn(dirs, m.d) ||
    !Number.isInteger(m.n) ||
    m.n < 1 ||
    m.n > l.N ||
    expired(l, b, ms)
  )
    return null;
  const [dx, dy] = dirs[m.d],
    team = p.link ? b.filter((t) => t.link) : [p];
  if (
    team.some((t) => t.ice || t.lock || (t.axis && (dx ? "H" : "V") !== t.axis))
  )
    return null;
  const taken = new Set(l.walls);
  for (const t of b)
    if (!team.includes(t)) for (const [x, y] of t.cells) taken.add(y * l.N + x);
  const gone: Piece[] = [];
  for (let step = 1; step <= m.n; step++)
    for (const t of team) {
      let outside = false;
      for (const [a, c] of t.cells) {
        const x = a + dx * step,
          y = c + dy * step;
        if (x < 0 || y < 0 || x >= l.N || y >= l.N) outside = true;
        else if (taken.has(y * l.N + x)) return null;
      }
      if (outside) {
        if (
          step !== m.n ||
          t.rock ||
          !l.gates.some(
            (g) =>
              g.dir === m.d &&
              g.color === t.color &&
              fits(t, g) &&
              (!t.stripe || g.stripe) &&
              t.cells.every(
                ([x, y]) => (dx ? y : x) >= g.s && (dx ? y : x) < g.s + g.len,
              ),
          )
        )
          return null;
        // A recessed edge of an irregular piece may cross a blocker after its tip exits.
        for (const [a, c] of t.cells) {
          for (
            let x = a + dx * step, y = c + dy * step;
            x >= 0 && y >= 0 && x < l.N && y < l.N;
            x += dx, y += dy
          ) {
            if (taken.has(y * l.N + x)) return null;
          }
        }
        gone.push(t);
      }
    }
  const cleared = gone.filter((t) => !t.inner),
    keys = cleared.filter((t) => t.key).length;
  const pieces = b
    .filter((t) => !cleared.includes(t))
    .map((t) => {
      const q = { ...t };
      if (team.includes(t)) {
        const peel = gone.includes(t),
          n = m.n - Number(peel);
        q.cells = t.cells.map(([x, y]) => [x + dx * n, y + dy * n]);
        if (peel) {
          q.color = t.inner!;
          delete q.inner;
          delete q.nest;
        }
        if (gone.length) delete q.link;
      }
      if (t.ice) q.ice = Math.max(0, t.ice - cleared.length);
      if (t.lock) q.lock = Math.max(0, t.lock - keys);
      return q;
    });
  return { pieces, exit: gone[0]?.id };
}
export function legal(l: Board, b: Piece[], id: string, d: string) {
  let n = 0;
  for (;;) {
    const r = play(l, b, { id, d, n: n + 1 });
    if (!r) return { n, exit: false };
    n++;
    if (r.exit) return { n, exit: true };
  }
}
