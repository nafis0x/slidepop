import {
  dirs,
  play,
  remaining,
  type Board,
  type Move,
  type Piece,
} from "../engine";
const targets = [
  [
    [1, 2],
    [1, 2],
    [1, 1],
    [1, 1],
  ],
  [
    [3, 4],
    [3, 4],
    [2, 3],
    [1, 2],
  ],
  [
    [3, 4],
    [3, 4],
    [2, 3],
    [2, 3],
  ],
  [
    [3, 4],
    [3, 4],
    [3, 3],
    [2, 3],
  ],
  [
    [4, 5],
    [3, 4],
    [3, 4],
    [2, 3],
  ],
  [
    [4, 5],
    [4, 5],
    [3, 4],
    [3, 3],
  ],
  [
    [5, 6],
    [4, 5],
    [4, 4],
    [3, 4],
  ],
  [
    [5, 7],
    [5, 6],
    [4, 5],
    [3, 4],
  ],
];
export function helperBand(L: number, removed: number, initial: number) {
  if (removed >= 4)
    return initial - removed <= Math.ceil(initial / 4) ? null : [1, Infinity];
  return targets[[1, 2, 3, 6, 12, 18, 24, 30].findIndex((v) => L <= v)][
    removed
  ];
}
export type Stage = {
  pieces: Piece[];
  offset: number;
  path: Move[];
  id: string;
  helpers: string[];
};
export function replayStages(b: Board, route: Move[]): Stage[] {
  const stages: Stage[] = [];
  let start = b.P,
    pieces = start,
    offset = 0;
  const actors = new Set<string>();
  for (const [k, m] of route.entries()) {
    const before = pieces.find((p) => p.id === m.id);
    const group = (p: Piece) => (p.link ? "linked" : p.id);
    const next = play(b, pieces, m, (k + 1) * 1450);
    if (!before || !next || m.n !== 1) throw Error("illegal swipe " + k);
    actors.add(group(before));
    if (remaining(next.pieces) < remaining(pieces)) {
      const gone = pieces.filter(
        (p) => !next.pieces.some((t) => p.id === t.id),
      );
      if (gone.length !== 1) throw Error("simultaneous clears require review");
      actors.delete(group(gone[0]));
      stages.push({
        pieces: start,
        offset,
        path: route.slice(offset, k + 1),
        id: gone[0].id,
        helpers: [...actors],
      });
      offset = k + 1;
      start = next.pieces;
      actors.clear();
    }
    pieces = next.pieces;
  }
  if (remaining(pieces)) throw Error("unfinished");
  return stages;
}
export function solo(b: Board, pieces: Piece[]) {
  for (const p of pieces) {
    if (p.rock || p.link || p.ice || p.lock) continue;
    const queue = [{ pieces, path: "" }],
      seen = new Set<string>();
    for (const q of queue) {
      const t = q.pieces.find((t) => t.id === p.id)!;
      const key = t.color + t.cells[0].join();
      if (seen.has(key)) continue;
      seen.add(key);
      for (const d in dirs) {
        const z = play(b, q.pieces, { id: p.id, d, n: 1 });
        if (!z) continue;
        if (remaining(z.pieces) < remaining(pieces))
          return p.id + ":" + q.path + d;
        queue.push({ pieces: z.pieces, path: q.path + d });
      }
    }
  }
  return null;
}
