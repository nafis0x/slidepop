import { Board, Move, Piece, play, remaining, dirs } from "./engine";
// Bounded depth-first search with early exits first. Exhaustion is inconclusive.
export function solve(l: Board, b: Piece[], limit = 1500) {
  const until = performance.now() + limit,
    seen = new Set<string>();
  function visit(pieces: Piece[], path: Move[]): Move[] | null {
    if (!remaining(pieces)) return path;
    if (path.length > 250 || performance.now() > until || seen.size > 15000)
      return null;
    const key = JSON.stringify(pieces);
    if (seen.has(key)) return null;
    seen.add(key);
    // Search one piece's reachable positions first, including the other half of a link.
    for (const p of pieces) {
      if (p.rock || p.lock || p.ice) continue;
      const pending = [{ state: pieces, moves: [] as Move[] }];
      const positions = new Set<string>();
      for (const { state, moves } of pending) {
        if (performance.now() > until) return null;
        const anchor = state.find((q) => q.id === p.id)!.cells[0].join(",");
        if (positions.has(anchor)) continue;
        positions.add(anchor);
        for (const d in dirs) {
          const m = { id: p.id, d, n: 1 };
          const next = play(l, state, m);
          if (!next) continue;
          if (next.exit) {
            const solution = visit(next.pieces, [...path, ...moves, m]);
            if (solution) return solution;
          } else pending.push({ state: next.pieces, moves: [...moves, m] });
        }
      }
    }
    const choices: { m: Move; next: Piece[]; rank: number }[] = [];
    for (const p of pieces)
      for (const d in dirs) {
        const n = 1;
        const m = { id: p.id, d, n },
          r = play(l, pieces, m);
        if (!r) continue;
        const gate = l.gates.find(
          (g) => g.color === p.color && (!p.stripe || g.stripe),
        );
        const error = (a: Piece) =>
          gate
            ? Math.max(
                ...a.cells.map(([x, y]) => {
                  const v = gate.dir === "L" || gate.dir === "R" ? y : x;
                  return Math.max(0, gate.s - v, v - gate.s - gate.len + 1);
                }),
              )
            : 0;
        choices.push({
          m,
          next: r.pieces,
          rank: r.exit
            ? p.key || p.bomb
              ? 200
              : 100
            : error(p) - error(r.pieces.find((q) => q.id === p.id)!),
        });
      }
    choices.sort((a, b) => b.rank - a.rank);
    for (const c of choices) {
      if (performance.now() > until) return null;
      const found = visit(c.next, [...path, c.m]);
      if (found) return found;
    }
    return null;
  }
  return visit(b, []);
}
