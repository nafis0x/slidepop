import type { Board } from "../engine";
// Normalize each orientation by the locations of its gates and pieces.
export function identity(b: Board) {
  const n = b.N - 1;
  return Array.from({ length: 8 }, (_, op) => {
    const point = (x: number, y: number) => {
      if (op & 1) [x, y] = [y, x];
      return [op & 2 ? n - x : x, op & 4 ? n - y : y];
    };
    const idx = (x: number, y: number) => {
      const [u, v] = point(x, y);
      return v * b.N + u;
    };
    const gates = b.gates
      .map((g) => {
        const h = "UD".includes(g.dir);
        const points = Array.from({ length: g.len }, (_, i) =>
          point(
            h ? g.s + i : g.dir === "L" ? -1 : n + 1,
            h ? (g.dir === "U" ? -1 : n + 1) : g.s + i,
          ).join(","),
        ).sort();
        return { key: points.join("|") + !!g.stripe, color: g.color };
      })
      .sort((a, b) => a.key.localeCompare(b.key));
    const colors = new Map<string, number>();
    function color(c?: string) {
      if (!c) return null;
      if (!colors.has(c)) colors.set(c, colors.size);
      return colors.get(c);
    }
    const pieces = b.P.map((p) => ({
      p,
      c: p.cells.map(([x, y]) => idx(x, y)).sort((a, b) => a - b),
    })).sort((a, b) => a.c[0] - b.c[0]);
    return JSON.stringify([
      b.N,
      b.walls.map((v) => idx(v % b.N, Math.floor(v / b.N))).sort(),
      gates.map((g) => [g.key, color(g.color)]),
      pieces.map(({ p, c }) => [
        c,
        color(p.color),
        color(p.inner),
        p.axis && op & 1 ? (p.axis === "H" ? "V" : "H") : p.axis,
        p.rock,
        p.link,
        p.key,
        p.lock,
        p.ice,
        p.stripe,
        p.bomb,
      ]),
    ]);
  }).sort()[0];
}
