// Vary the presentation only after structural duplicates have been excluded.
import type { Candidate } from "./verify";
import { dirs } from "../engine";
export function orient(c: Candidate, op: number): Candidate {
  const { board: b, route, seed } = structuredClone(c);
  const n = b.N - 1;
  const point = (x: number, y: number) => {
    if (op & 1) [x, y] = [y, x];
    return [op & 2 ? n - x : x, op & 4 ? n - y : y];
  };
  function direction(d: string) {
    const [x, y] = point(0, 0),
      [u, v] = point(dirs[d][0], dirs[d][1]);
    return u > x ? "R" : u < x ? "L" : v > y ? "D" : "U";
  }
  b.walls = b.walls.map((z) => {
    const [x, y] = point(z % b.N, Math.floor(z / b.N));
    return x + y * b.N;
  });
  for (const p of b.P) {
    p.cells = p.cells.map(([x, y]) => point(x, y));
    if (p.axis && op & 1) p.axis = p.axis === "V" ? "H" : "V";
  }
  for (const g of b.gates) {
    g.dir = direction(g.dir);
    if ("UD".includes(g.dir) ? op & 2 : op & 4) g.s = b.N - g.s - g.len;
  }
  return {
    board: b,
    seed,
    route: route.map((m) => ({ ...m, d: direction(m.d) })),
  };
}
