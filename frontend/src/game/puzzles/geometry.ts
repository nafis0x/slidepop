import { type Board, dirs } from "../engine";
type Slot = {
  x: number;
  y: number;
  cells: number[];
  edges: number[];
  lo: number;
  hi: number;
};
export function geometry(b: Board) {
  const n = b.N;
  const slots = b.P.map((p) => {
    const min = (i: number) => Math.min(...p.cells.map((c) => c[i]));
    const x = min(0),
      y = min(1),
      cells = p.cells.map(([u, v]) => [u - x, v - y]);
    const list: Slot[] = [];
    function add(x: number, y: number) {
      let i = list.findIndex((a) => a.x === x && a.y === y);
      if (i >= 0) return i;
      let lo = 0,
        hi = 0;
      const occ = [];
      for (let [u, v] of cells) {
        u += x;
        v += y;
        const t = v * n + u;
        if (u < 0 || v < 0 || u >= n || v >= n || b.walls.includes(t))
          return -1;
        occ.push(t);
        if (t < 32) lo |= 1 << t;
        else hi |= 1 << t;
      }
      return list.push({ x, y, cells: occ, edges: [], lo, hi }) - 1;
    }
    add(x, y);
    for (const a of list)
      for (const [dx, dy] of Object.values(dirs)) {
        if (p.axis && p.axis !== (dx ? "H" : "V")) continue;
        const k = add(a.x + dx, a.y + dy);
        if (k >= 0) a.edges.push(k);
      }
    return list;
  });
  // Project every legal play onto each pair. Removing all other blocks can
  // only add possibilities. A linked translation is included as a joint edge.
  const pairs = new Map<number, Uint8Array>();
  function pair(i: number, j: number) {
    const key = i * 100 + j;
    if (pairs.has(key)) return pairs.get(key)!;
    const a = slots[i],
      c = slots[j],
      w = c.length;
    const seen = new Uint8Array(a.length * w),
      queue = [0];
    seen[0] = 1;
    function push(u: number, v: number) {
      const k = u * w + v;
      if (seen[k] || a[u].lo & c[v].lo || a[u].hi & c[v].hi) return;
      seen[k] = 1;
      queue.push(k);
    }
    for (const k of queue) {
      const u = Math.floor(k / w),
        v = k % w;
      for (const x of a[u].edges) push(x, v);
      for (const y of c[v].edges) push(u, y);
      if (b.P[i].link && b.P[j].link)
        for (const x of a[u].edges)
          for (const y of c[v].edges)
            if (
              a[x].x - a[u].x === c[y].x - c[v].x &&
              a[x].y - a[u].y === c[y].y - c[v].y
            )
              push(x, y);
    }
    pairs.set(key, seen);
    return seen;
  }
  const all = slots.map((s) => s.map((_, i) => i));
  // Retain every position supported by a position of each other piece.
  // Checking adjacent pairs first propagates occupied space along bends.
  function narrow(ids: number[], input: number[][]) {
    const d = input.slice();
    function trim(i: number, j: number) {
      const r = pair(i, j),
        w = slots[j].length;
      const prev = d[i];
      d[i] = prev.filter((u) => d[j].some((v) => r[u * w + v]));
      return d[i].length !== prev.length;
    }
    let changed = true;
    while (changed) {
      changed = false;
      for (let k = 1; k < ids.length; k++)
        if (trim(ids[k], ids[k - 1])) changed = true;
      for (let k = ids.length - 1; k > 0; k--)
        if (trim(ids[k - 1], ids[k])) changed = true;
      if (ids.some((i) => !d[i].length)) return null;
    }
    return d;
  }
  function pin(ids: number[], bounds: number[][], id: number, t: number) {
    if (!bounds[id].includes(t)) return null;
    const d = bounds.slice();
    d[id] = [t];
    return narrow(ids, d);
  }
  const gates = slots.map((list, i) =>
    list.flatMap((a, t) => {
      const x = a.cells.map((v) => v % n),
        y = a.cells.map((v) => Math.floor(v / n));
      return Object.entries(dirs).flatMap(([dir, [dx, dy]]) => {
        if (b.P[i].axis && b.P[i].axis !== (dx ? "H" : "V")) return [];
        const span = dx ? y : x,
          along = dx ? x : y;
        if (
          dx + dy < 0 ? Math.min(...along) !== 0 : Math.max(...along) !== n - 1
        )
          return [];
        const s = Math.min(...span),
          len = Math.max(...span) - s + 1;
        for (let v = s; v < s + len; v++)
          if (
            b.walls.includes(
              dx
                ? (dx < 0 ? 0 : n - 1) + n * v
                : v + (dy < 0 ? 0 : n * (n - 1)),
            )
          )
            return [];
        return [{ dir, s, len, t }];
      });
    }),
  );
  function distances(i: number, t: number) {
    const q = [t],
      dist = slots[i].map(() => Infinity);
    dist[t] = 0;
    for (const a of q)
      for (const j of slots[i][a].edges)
        if (dist[j] === Infinity) {
          dist[j] = dist[a] + 1;
          q.push(j);
        }
    return dist;
  }
  return { slots, all, gates, narrow, pin, distances };
}
