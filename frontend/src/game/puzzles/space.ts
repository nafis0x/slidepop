import type { Board, Move } from "../engine";
export type Budget = { maxStates: number; deadline: number };
export function spend(b: Budget) {
  if (--b.maxStates < 0 || performance.now() > b.deadline)
    throw Error("inconclusive");
}
// Translation-only search for the six opening boards. An anchor is the
// top left of the bounding box. A negative anchor marks a removed piece.
export function space(board: Board) {
  const { N, P } = board,
    steps = [-N, N, -1, 1],
    walls = new Set(board.walls);
  const ids = P.map((_, i) => i);
  const anchors: number[] = [];
  const tables = P.map((p, i) => {
    const x = Math.min(...p.cells.map((c) => c[0])),
      y = Math.min(...p.cells.map((c) => c[1]));
    anchors.push(x + N * y);
    const offsets = p.cells.map(([a, b]) => [a - x, b - y]);
    const w = 1 + Math.max(...offsets.map((c) => c[0])),
      h = 1 + Math.max(...offsets.map((c) => c[1]));
    const table = Array.from({ length: N * N }, (_, a) => {
      const X = a % N,
        Y = Math.floor(a / N);
      const cells = offsets.map(([u, v]) => a + u + N * v);
      const legal =
        X + w <= N && Y + h <= N && !cells.some((z) => walls.has(z));
      const axis = (j: number) => !p.axis || p.axis === (j < 2 ? "V" : "H");
      const exit = board.gates.find((g) => {
        const j = "UDLR".indexOf(g.dir);
        return (
          legal &&
          axis(j) &&
          !p.rock &&
          g.color === p.color &&
          g.s === (j < 2 ? X : Y) &&
          g.len === (j < 2 ? w : h) &&
          [Y === 0, Y + h === N, X === 0, X + w === N][j]
        );
      });
      return {
        cells,
        legal,
        exit: exit?.dir,
        dist: exit ? 1 : Infinity,
        adj: steps.map((d, j) =>
          axis(j) && !((j === 2 && !X) || (j === 3 && X === N - 1))
            ? a + d
            : -1,
        ),
      };
    });
    const queue = table.filter((t) => t.exit);
    for (const t of queue)
      for (const a of t.adj) {
        const z = table[a];
        if (z?.legal && z.dist > t.dist + 1) {
          z.dist = t.dist + 1;
          queue.push(z);
        }
      }
    return table;
  });
  function search(
    start: number[],
    budget: Budget,
    movers = ids,
    used?: number[],
    max = Infinity,
    cap = Infinity,
  ) {
    const occ = new Uint8Array(N * N);
    const queue = [{ pos: start, prev: -1, move: -1, depth: 0 }];
    const seen = new Set([String.fromCharCode(...start)]);
    for (let k = 0; k < queue.length; k++) {
      spend(budget);
      const { pos, depth } = queue[k];
      if (depth >= cap) break;
      for (const i of ids)
        if (pos[i] >= 0)
          for (const c of tables[i][pos[i]].cells) occ[c] = i + 1;
      for (const i of movers) {
        const a = pos[i];
        if (a < 0) continue;
        const t = tables[i][a];
        if (t.exit) {
          const next = pos.slice();
          next[i] = -1;
          const path: Move[] = [{ id: P[i].id, d: t.exit, n: 1 }];
          for (let j = k; j > 0; j = queue[j].prev) {
            const m = queue[j].move;
            path.push({ id: P[m >> 2].id, d: "UDLR"[m % 4], n: 1 });
          }
          return { path: path.reverse(), next };
        }
        for (let j = 0; j < 4; j++) {
          const z = t.adj[j],
            dest = tables[i][z];
          if (
            !dest?.legal ||
            dest.cells.some((c) => occ[c] && occ[c] !== i + 1)
          )
            continue;
          if (used && !P[i].rock) {
            let count = used[i] + 1;
            for (let r = k; r > 0; r = queue[r].prev)
              if (queue[r].move >> 2 === i) count++;
            if (count + dest.dist > max) continue;
          }
          const next = pos.slice();
          next[i] = z;
          const key = String.fromCharCode(...next);
          if (!seen.has(key)) {
            seen.add(key);
            queue.push({
              pos: next,
              prev: k,
              move: i * 4 + j,
              depth: depth + 1,
            });
          }
        }
      }
      occ.fill(0);
    }
    return null;
  }
  return { anchors, tables, ids, search };
}
