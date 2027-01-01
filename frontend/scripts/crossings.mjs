// Dense crossing layouts for the preview and campaign. Only the six-by-six
// single-layer rules with ice, matching stripes and movable rocks apply.
// Each anchor indexes its translated cells in two 32-bit masks.

let seed = 0;
function rand(n) {
  return Math.floor(
    ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296) * n,
  );
}
const dirs = [1, -1, 6, -6],
  letters = "R L D U".split(" "),
  colors = [
    "orange",
    "pink",
    "gold",
    "blue",
    "mint",
    "violet",
    "red",
    "teal",
    "lime",
    "gray",
  ];
export function build(L, num, finish) {
  seed = num;
  let P = [],
    walls = [],
    gates = [],
    taken = new Set(),
    N = 6;
  let shapes = [
    [0, 1, 6, 7],
    [0, 1, 6],
    [1, 6, 7],
    [0, 6, 7],
    [0, 1, 7],
    [0, 1, 2],
    [0, 6, 12],
    [0, 1],
    [0, 6],
    [0, 1, 2, 7],
    [1, 6, 7, 8],
    [0, 1, 7, 8],
  ];
  let groups = [
    [0],
    [9, 10, 11, 0],
    [1, 2, 3, 4],
    [1, 2, 3, 4],
    [1, 2, 3, 4, 5, 6],
    [5, 6, 7, 8],
    [7, 8],
    [7, 8],
    [7, 8],
  ];
  if (L === 1) groups.length = 8;
  const rock = [5, 6, 9, 13, 17, 20, 22, 24, 26, 28, 30].includes(L);
  if (rock) groups.push([7, 8]);
  for (let i = 0; i < groups.length; i++) {
    let g = groups[i],
      shape = shapes[g[rand(g.length)]],
      opts = [];
    for (let a = 0; a < 36; a++)
      if (
        shape.every(
          (v) => (a % 6) + (v % 6) < 6 && a + v < 36 && !taken.has(a + v),
        )
      )
        opts.push(a);
    if (!opts.length) return;
    let a = opts[rand(opts.length)],
      cells = shape.map((v) => [(a + v) % 6, Math.floor((a + v) / 6)]);
    shape.forEach((v) => taken.add(a + v));
    P.push({ id: "ABCDEFGHIJ"[i], color: colors[i], cells });
  }
  if (L >= 7) P[3 + rand(6)].ice = 3;
  if (rock) {
    P[9].rock = true;
    if (L === 9) P[0].stripe = true;
  }
  for (let i = 0; i < Math.min(9, P.length); i++) {
    let p = P[i],
      opts = [];
    for (let j = 0; j < 4; j++) {
      let axis = j < 2 ? 1 : 0,
        dim = (k) => p.cells.map((c) => c[k]),
        len = Math.max(...dim(axis)) - Math.min(...dim(axis)) + 1;
      for (let s = 0; s <= 6 - len; s++) {
        let d =
          Math.abs(Math.min(...dim(axis)) - s) +
          (j % 2 ? Math.min(...dim(1 - axis)) : 5 - Math.max(...dim(1 - axis)));
        if (
          d < (L <= 2 ? 2 : i < 3 ? 4 : 3) ||
          gates.some(
            (h) => h.dir === letters[j] && s < h.s + h.len && s + len > h.s,
          )
        )
          continue;
        opts.push({
          s,
          len,
          dir: letters[j],
          color: p.color,
          ...(p.stripe ? { stripe: true } : {}),
        });
      }
    }
    if (!opts.length) return;
    gates.push(opts[rand(opts.length)]);
  }

  if (finish) {
    const { index, dir, s } = finish,
      p = P[index],
      axis = "RL".includes(dir) ? 1 : 0;
    gates[index] = {
      s,
      len: new Set(p.cells.map((c) => c[axis])).size,
      dir,
      color: p.color,
    };
    const g = gates[index];
    if (
      gates.some(
        (h, i) =>
          i !== index && h.dir === dir && s < h.s + h.len && s + g.len > h.s,
      )
    )
      return;
  }
  if (new Set(gates.map((g) => g.dir)).size < 4) return;
  return {
    N,
    L,
    walls,
    P,
    gates,
    title: ["Crossroads", "Two Below", "Twin Chambers"][L - 7],
  };
}
export function solve(b) {
  const L = b.L,
    [min, max, need] = band(L);
  let wallMask = 0,
    wallHi = 0;
  for (const cell of b.walls) {
    if (cell < 32) wallMask |= 1 << cell;
    else wallHi |= 1 << (cell - 32);
  }
  let start = "",
    F = String.fromCharCode;
  const tables = b.P.map((p, i) => {
    let x = Math.min(...p.cells.map((c) => c[0])),
      y = Math.min(...p.cells.map((c) => c[1]));
    start += F(x + 6 * y);
    const offsets = p.cells.map(([u, v]) => u - x + 6 * (v - y)),
      g = b.gates[i],
      list = [];
    for (let a = 0; a < 36; a++) {
      let u = a % 6,
        v = (a / 6) | 0;
      if (offsets.some((z) => u + (z % 6) >= 6 || a + z >= 36)) continue;
      let mask = 0,
        hi = 0;
      for (const z of offsets) {
        if (z + a >= 32) hi |= 1 << (z + a - 32);
        else mask |= 1 << (z + a);
      }
      list[a] = { mask, hi, edges: [] };
    }
    list[36] = { mask: 0, hi: 0, edges: [] };
    for (let a = 0; a < 36; a++)
      if (list[a])
        for (let j = 0; j < 4; j++) {
          let t = a + dirs[j],
            q = list[t];
          if (q && t !== 36 && (j > 1 || Math.abs((a % 6) - (t % 6)) === 1)) {
            list[a].edges.push({ j, t, ...q });
            continue;
          }
          if (
            !g ||
            g.dir !== letters[j] ||
            g.s !== (j < 2 ? Math.floor(a / 6) : a % 6)
          )
            continue;
          let mask = 0,
            hi = 0;
          for (let z of offsets)
            for (
              let k = a + z + dirs[j];
              k >= 0 &&
              k < 36 &&
              (j >= 2 || Math.floor(k / 6) === Math.floor((a + z) / 6));
              k += dirs[j]
            ) {
              if (k >= 32) hi |= 1 << (k - 32);
              else mask |= 1 << k;
            }
          list[a].edges.push({ j, t: 36, mask, hi });
        }
    return list;
  });
  // Breadth first to any exit. A cutoff rejects the candidate, and null
  // means the entire reachable region for this subset was exhausted.
  function bfs(st, stage, allowed, limit) {
    let seen = new Set([st]),
      Q = [{ s: st, path: "" }];
    for (let k = 0; k < Q.length; k++) {
      if (k >= limit) return false;
      let { s, path } = Q[k],
        mask = wallMask,
        hi = wallHi;
      if (allowed === 1023 && !stage && path.length >= max) return false;
      for (let i = 0; i < s.length; i++) {
        let z = tables[i][s.charCodeAt(i)];
        mask |= z.mask;
        hi |= z.hi;
      }
      for (let i = 0; i < s.length; i++) {
        if (!((allowed >> i) & 1) || (stage < 3 && b.P[i].ice)) continue;
        let z = tables[i][s.charCodeAt(i)];
        for (let e of z.edges) {
          if ((mask ^ z.mask) & e.mask || (hi ^ z.hi) & e.hi) continue;
          let next = s.slice(0, i) + F(e.t) + s.slice(i + 1);
          if (seen.has(next)) continue;
          let step = F(4 * i + e.j);
          if (e.t === 36) return { s: next, path: path + step };
          seen.add(next);
          Q.push({ s: next, path: path + step });
        }
      }
    }
    return null;
  }
  let path = "",
    s = start,
    proof = [];
  for (let stage = 0; stage < b.gates.length; stage++) {
    let r = bfs(s, stage, 1023, stage ? 10000 : 18000);
    if (!r) return;
    let used = new Set([...r.path].map((v) => v.charCodeAt(0) >> 2)).size - 1;
    let floor = helperFloor(L, stage);
    if (
      used < floor ||
      (!stage &&
        (r.path.length < min || used > need + Number(L <= 6 || L >= 10)))
    )
      return;
    if (!stage) {
      let d = r.path.charCodeAt(r.path.length - 1) & 3,
        goal = r.path.charCodeAt(r.path.length - 1) >> 2;
      if (
        L === 8 &&
        [...r.path].filter(
          (v) => v.charCodeAt(0) >> 2 !== goal && v.charCodeAt(0) & 2,
        ).length < 2
      )
        return;
      if (
        ![...r.path].some(
          (v) =>
            v.charCodeAt(0) >> 2 !== goal && (v.charCodeAt(0) & 2) !== (d & 2),
        )
      )
        return;
    }
    // Any cheaper exit would use at most floor controls including the
    // exiting piece. Every smaller set is contained in a tested subset.
    if (floor)
      for (let set = 1; set < 1 << s.length; set++) {
        if (
          b.P.some(
            (p, i) =>
              (set >> i) & 1 &&
              (s.charCodeAt(i) === 36 || (stage < 3 && p.ice)),
          )
        )
          continue;
        if (set.toString(2).split("1").length !== floor + 1) continue;
        if (bfs(s, stage, set, 5000) !== null) return;
      }
    path += r.path;
    s = r.s;
    proof.push([r.path.length, used]);
  }
  return {
    route: [...path].map((v) => ({
      id: b.P[v.charCodeAt(0) >> 2].id,
      d: letters[v.charCodeAt(0) & 3],
      n: 1,
    })),
    proof,
  };
}

export function crossings() {
  const result = [];
  for (const L of [7, 8, 9]) {
    const ids = [
      [544, 45, 357],
      [1034, 515, 428],
      [462, 796, 240],
    ][L - 7];
    for (const n of ids) {
      const seed = (n * 174331) >>> 0,
        board = build(L, seed),
        solution = board && solve(board);
      if (!board || !solution) throw Error("Invalid crossing " + seed);
      result.push({ board, seed, name: board.title, ...solution });
    }
  }
  return result;
}

export function band(L) {
  if (L <= 6)
    return [
      [5, 5, 1],
      [7, 9, 3],
      [8, 10, 3],
      [9, 11, 3],
      [10, 12, 3],
      [10, 13, 3],
    ][L - 1];
  return L < 10
    ? [
        [7, 8, 2],
        [8, 10, 3],
        [11, 13, 4],
      ][L - 7]
    : L <= 12
      ? [10, 13, 3]
      : L <= 18
        ? [12, 16, 4]
        : L <= 24
          ? [15, 20, 5]
          : [18, 25, 6];
}

export function helperFloor(L, stage) {
  if (L === 1) return stage < 6 ? 1 : 0;
  if (L === 2) return [3, 3, 2, 1, 1, 1][stage] ?? 0;
  if (L <= 6) return [3, 3, L === 3 ? 2 : 3, 2, 1, 1][stage] ?? 0;
  return stage === 0
    ? band(L)[2]
    : stage === 1
      ? 2
      : stage < (L < 10 ? 6 : 4)
        ? 1
        : 0;
}
