import { it, expect } from "vitest";
import levels from "../src/game/levels.json";
import routes from "./routes.json";
import { play, validate, remaining, dirs, type Piece } from "../src/game/engine";
levels.forEach((l, i) =>
  it("campaign " + l.L, () => {
    validate(l);
    let b: import("../src/game/engine").Piece[] = l.P,
      t = 0;
    for (const m of routes[i]) {
      t += 1200 + 250 * m.n;
      const r = play(l, b, m, t);
      expect(r?.exit).toBe("exit" in m ? m.exit : undefined);
      expect(r).toBeTruthy();
      b = r!.pieces;
    }
    expect(remaining(b)).toBe(0);
  }),
);
it("blocks wall tunneling and rejects wrong gates", () => {
  const l = levels[0];
  expect(play(l, l.P, { id: "B", d: "U", n: 1 }, 0)).toBeNull();
  expect(play(l, l.P, { id: "B", d: "R", n: 1 }, 0)).toBeNull();
});
import { tutorials } from "../src/game/tutorials";
import { expired } from "../src/game/engine";
import { solve } from "../src/game/solver";

// Relax the other blocks, locks and ice. Any real solution must still cover
// this distance, including changes of direction, layer transitions and exits.
function lowerBound(l: import("../src/game/engine").Board, p: Piece) {
  const start: Piece = { ...p, lock: 0, ice: 0, link: false };
  const queue = [{ piece: start, distance: 0 }];
  const seen = new Set<string>();
  for (const { piece, distance } of queue) {
    const key = piece.color + piece.cells[0].join(",");
    if (seen.has(key)) continue;
    seen.add(key);
    for (const d in dirs) {
      const next = play(l, [piece], { id: p.id, d, n: 1 });
      if (!next) continue;
      if (next.pieces.length === 0) return distance + 1;
      queue.push({ piece: next.pieces[0], distance: distance + 1 });
    }
  }
  return Infinity;
}

levels.forEach((l, i) =>
  it("minimum swipes for every block on " + l.L, () => {
    const min = 5 + Math.round((10 * i) / 29),
      max = 8 + Math.round((17 * i) / 29);
    const counts: Record<string, number> = {};
    let b: Piece[] = l.P;
    for (const m of routes[i]) {
      expect(m.n).toBe(1);
      const active = b.find((p) => p.id === m.id)!;
      for (const p of b)
        if (p === active || (active.link && p.link))
          counts[p.id] = (counts[p.id] ?? 0) + 1;
      b = play(l, b, m)!.pieces;
    }
    for (const p of l.P as Piece[]) {
      if (p.rock) continue;
      const distance = lowerBound(l, p);
      if (l.L <= 2) {
        expect(counts[p.id]).toBeGreaterThanOrEqual(distance);
        expect(counts[p.id]).toBeLessThanOrEqual(max);
      } else expect(distance, p.id).toBe(counts[p.id]);
      expect(distance, p.id).toBeGreaterThanOrEqual(min);
      expect(distance, p.id).toBeLessThanOrEqual(max);
    }
  }),
);

it("requires exact gate width even for irregular pieces", () => {
  const piece = {
    id: "A",
    color: "red",
    cells: [
      [1, 0],
      [1, 1],
      [2, 1],
    ],
  };
  const gate = { color: "red", s: 1, len: 3, dir: "U" };
  const l = { ...levels[0], P: [piece], gates: [gate] };
  const m = { id: "A", d: "U", n: 1 };
  expect(play(l, l.P, m)).toBeNull();
  gate.len = 2;
  expect(play(l, l.P, m)?.exit).toBe("A");
  expect(
    play(l, [piece, { id: "B", cells: [[2, 0]], color: "blue" }], m),
  ).toBeNull();
  gate.len = 1;
  expect(play(l, l.P, m)).toBeNull();
});
it("forces setup and avoids a run of pre-aligned pieces", () => {
  for (const l of levels) {
    for (const p of l.P)
      for (const d in dirs)
        expect(play(l, l.P, { id: p.id, d, n: 1 })?.exit).toBeUndefined();
  }
});

it("applies the deadline before removal and keeps the main clock", () => {
  const l: import("../src/game/engine").Board = levels[24];
  const bomb = l.P.find((p) => p.bomb)!;
  const deadline = bomb.bomb! * 1000;
  let b: Piece[] = l.P;
  for (const m of routes[24]) {
    if ("exit" in m && m.exit === bomb.id) {
      expect(play(l, b, m, deadline)).toBeNull();
      const after = play(l, b, m, deadline - 1)!.pieces;
      expect(expired(l, after, deadline)).toBe("");
      expect(expired(l, after, l.limit! * 1000)).toBe("Time’s up");
      return;
    }
    b = play(l, b, m)!.pieces;
  }
  throw Error("missing bomb exit");
});

it("rejects an overlap and a disconnected shape", () => {
  const l = structuredClone(levels[0]);
  l.P[0].cells = l.P[1].cells;
  expect(() => validate(l)).toThrow();
  l.P[0].cells = [
    [0, 4],
    [4, 4],
  ];
  expect(() => validate(l)).toThrow();
});

it("verifies a generated hint route from the current position", () => {
  const l = levels[0];
  let pieces = play(l, l.P, routes[0][0])!.pieces;
  const moves = solve(l, pieces);
  expect(moves).toBeTruthy();
  for (const m of moves!) pieces = play(l, pieces, m)!.pieces;
  expect(remaining(pieces)).toBe(0);
});
for (const t of tutorials)
  it(t.board.title, () => {
    let b = t.board.P;
    for (const m of t.moves) b = play(t.board, b, m)!.pieces;
    expect(remaining(b)).toBe(0);
  });

import third from "../public/puzzles/3.json";
const openings = [
  { board: levels[0], min: 7, max: 7 },
  { board: levels[1], min: 8, max: 8 },
  ...third.map(({ board }) => ({ board, min: 9, max: 10 })),
];
for (const [index, { board, min, max }] of openings.entries()) {
  it(
    board.title + " board " + index + " requires setup before the first exit",
    () => {
      function firstExit(start: Piece[], allowed: string[]) {
        const queue = [{ pieces: start, depth: 0 }];
        const encode = (state: Piece[]) =>
          state
            .map((p) =>
              String.fromCharCode(p.cells[0][0] + board.N * p.cells[0][1]),
            )
            .join("");
        const seen = new Set([encode(start)]);
        for (const { pieces, depth } of queue) {
          for (const { id } of pieces) {
            if (!allowed.includes(id)) continue;
            for (const d in dirs) {
              const next = play(board, pieces, { id, d, n: 1 });
              if (next?.exit) return depth + 1;
              if (next) {
                const key = encode(next.pieces);
                if (!seen.has(key)) {
                  seen.add(key);
                  queue.push({ pieces: next.pieces, depth: depth + 1 });
                }
              }
            }
          }
        }
        return Infinity;
      }
      const ids = board.P.map((p) => p.id);
      if (index === 0) {
        for (const id of ids)
          expect(firstExit(board.P, [id]), id).toBe(Infinity);
      } else
        for (const [i, id] of ids.entries())
          for (const other of ids.slice(i + 1))
            expect(firstExit(board.P, [id, other]), id + other).toBe(Infinity);
      if (board.L === 3) {
        for (const [i, a] of ids.entries())
          for (const [j, b] of ids.entries())
            if (i < j)
              for (const c of ids.slice(j + 1))
                expect(firstExit(board.P, [a, b, c])).toBe(Infinity);
        return;
      }
      const opening = firstExit(board.P, ids);
      expect(opening).toBeGreaterThanOrEqual(min);
      expect(opening).toBeLessThanOrEqual(max);

      let pieces: Piece[] = board.P;
      for (const move of routes[index].slice(0, opening))
        pieces = play(board, pieces, move)!.pieces;
      expect(pieces).toHaveLength(5);
      for (const p of pieces) expect(firstExit(pieces, [p.id])).toBe(Infinity);
      expect(solve(board, board.P)).toBeTruthy();
    },
    60000,
  );
}
