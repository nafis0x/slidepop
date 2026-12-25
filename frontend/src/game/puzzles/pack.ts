import { space, type Budget } from "./space";
import type { Board, Move } from "../engine";
import type { ProfileRules } from "./profiles";
export function pack(
  template: Board,
  r: ProfileRules,
  rand: () => number,
  budget: Budget,
) {
  const { N, L } = template;
  const board = structuredClone(template);
  const sample = (n: number) => Math.floor(rand() * n);
  const shuffle = <T>(a: T[]) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = sample(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const grid = Array.from({ length: N * N }, (_, i) => i);
  if (rand() < 0.7) {
    const ends = new Set<string>();
    for (const g of board.gates) {
      const s = shuffle(grid.slice(0, N - g.len + 1)).find((x) =>
        grid.slice(x, x + g.len).every((t) => !ends.has(g.dir + t)),
      );
      if (s === undefined) return null;
      g.s = s;
      for (let t = s; t < s + g.len; t++) ends.add(g.dir + t);
    }
  }
  if (rand() < 0.8)
    board.walls = shuffle(grid.slice()).slice(0, template.walls.length);
  const { tables, ids, search } = space(board);
  const choices = tables.map((tab, i) =>
    shuffle(
      grid.filter(
        (a) =>
          tab[a].legal &&
          (board.P[i].rock || (tab[a].dist >= r.min && tab[a].dist <= r.max)),
      ),
    ),
  );
  const order = ids
    .slice()
    .sort(
      (a, b) =>
        choices[a].length - choices[b].length ||
        board.P[b].cells.length - board.P[a].cells.length,
    );
  const occ = new Set<number>(),
    start: number[] = [];
  let tries = 0;
  function place(k: number): boolean {
    if (k === order.length) return true;
    if (++tries > 150) return false;
    const i = order[k];
    for (const a of choices[i]) {
      const { cells } = tables[i][a];
      if (cells.some((c) => occ.has(c))) continue;
      start[i] = a;
      cells.forEach((c) => occ.add(c));
      if (place(k + 1)) return true;
      cells.forEach((c) => occ.delete(c));
    }
    return false;
  }
  if (!place(0)) return null;
  for (const i of ids)
    board.P[i].cells = tables[i][start[i]].cells.map((a) => [
      a % N,
      Math.floor(a / N),
    ]);
  if (ids.some((i) => search(start, budget, [i]))) return null;
  if (
    r.helpers >= 2 &&
    ids.some((i) => ids.some((j) => j > i && search(start, budget, [i, j])))
  )
    return null;
  let pos = start;
  const route: Move[] = [],
    used = ids.map(() => 0);
  for (let n = 0; n < ids.length; n++) {
    const sol = search(pos, budget, ids, used, r.max);
    if (!sol) return null;
    if (
      !n &&
      (sol.path.length < r.opening![0] || sol.path.length > r.opening![1])
    )
      return null;
    for (const m of sol.path) used[board.P.findIndex((p) => p.id === m.id)]++;
    route.push(...sol.path);
    pos = sol.next;
    if (!n && L <= 4 && ids.some((i) => search(pos, budget, [i]))) return null;
    if (pos.every((a, i) => a < 0 || board.P[i].rock)) break;
  }
  return { board, route };
}
