import { build, solve } from "./crossings.mjs";

// A peeled layer must leave without disturbing the remaining route.
function finishLayer(board, pieces, id, play) {
  const queue = [{ pieces, path: [] }],
    seen = new Set();
  for (const state of queue) {
    const pos = state.pieces.find((p) => p.id === id).cells[0].join();
    if (seen.has(pos)) continue;
    seen.add(pos);
    for (const d of "RLDU") {
      const m = { id, d, n: 1 },
        next = play(board, state.pieces, m);
      if (!next) continue;
      const path = [...state.path, m];
      if (next.exit) return path;
      queue.push({ pieces: next.pieces, path });
    }
  }
}

export function campaign(base, seed, play, wall = -1, finish) {
  const L = base.L,
    board = build(L, seed, finish);
  if (board && wall >= 0) board.walls = [wall];
  const result = board && solve(board);
  if (!result) return;
  if (L >= 7 && L <= 9) return { board, seed, ...result };
  const { P, gates } = board,
    { route, proof } = result;
  board.title = base.title;
  const count = (key) => base.P.filter((p) => p[key]).length;
  let offset = 0;
  const exits = proof.map(([n]) => route[(offset += n) - 1]);
  const piece = (id) => P.find((p) => p.id === id);
  const keys = count("key");
  if (keys) {
    for (const m of exits.slice(0, keys)) piece(m.id).key = true;
    const early = route.slice(0, route.indexOf(exits[keys - 1]) + 1);
    const lock = P.find(
      (p) => !p.ice && !p.rock && !early.some((m) => m.id === p.id),
    );
    if (!lock) return;
    lock.lock = keys;
  }
  if ([3, 4, 5, 11].includes(L)) {
    const axis = (d) => ("RL".includes(d) ? "H" : "V");
    const p = P.find(
      (p) =>
        !p.rock &&
        new Set(route.filter((m) => m.id === p.id).map((m) => axis(m.d)))
          .size === 1,
    );
    if (!p) return;
    p.axis = axis(route.find((m) => m.id === p.id).d);
  }
  // Split a rectangle perpendicular to its exit. Both halves move as one
  // until the front leaves. The rear then follows through the same gate.
  if (L < 7) return { board, seed, route, proof };
  if (count("link")) {
    const m = exits
      .slice(4)
      .reverse()
      .find(({ id, d }) => {
        const p = piece(id),
          axis = "RL".includes(d) ? 0 : 1;
        return (
          new Set(p.cells.map((c) => c[axis])).size >= 2 &&
          p.cells.length ===
            new Set(p.cells.map((c) => c[0])).size *
              new Set(p.cells.map((c) => c[1])).size
        );
      });
    if (!m) return;
    const p = piece(m.id),
      axis = "RL".includes(m.d) ? 0 : 1;
    const edge = ("RD".includes(m.d) ? Math.max : Math.min)(
      ...p.cells.map((c) => c[axis]),
    );
    p.link = true;
    P.push({
      color: p.color,
      link: true,
      id: "Z",
      cells: p.cells.filter((c) => c[axis] !== edge),
    });
    p.cells = p.cells.filter((c) => c[axis] === edge);
    route.splice(route.indexOf(m) + 1, 0, { ...m, id: "Z" });
  }
  if (count("inner")) {
    let done = false;
    for (const m of exits.slice(4).reverse()) {
      const p = piece(m.id);
      if (p.link) continue;
      const k = route.indexOf(m);
      let state = P;
      for (const step of route.slice(0, k))
        state = play(board, state, step).pieces;
      for (const g of gates) {
        if (g.color === p.color) continue;
        const next = play(
          board,
          state.map((q) => (q.id === p.id ? { ...q, inner: g.color } : q)),
          m,
        );
        const path = next && finishLayer(board, next.pieces, p.id, play);
        if (!path) continue;
        p.inner = g.color;
        p.nest = true;
        route.splice(k + 1, 0, ...path);
        done = true;
        break;
      }
      if (done) break;
    }
    if (!done) return;
  }
  if (count("stripe")) {
    const p = P.find(
      (p) => !p.inner && !p.link && !p.key && !p.lock && !p.ice && !p.rock,
    );
    if (!p) return;
    p.stripe = gates.find((g) => g.color === p.color).stripe = true;
  }
  if (base.limit) {
    board.limit = base.limit;
    P.find((p) => p.lock).bomb = base.P.find((p) => p.bomb).bomb;
  }
  return { board, seed, route, proof };
}
