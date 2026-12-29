import { expect, test } from "vitest";
import { warmup } from "../scripts/preview/warmup";
import { play, remaining, validate } from "../src/game/engine";

test("practice has a short opening, real unlock and fast last two exits", () => {
  const { board, route } = warmup;
  validate(board);
  let pieces = board.P;
  const exits: number[] = [];
  expect(remaining(pieces)).toBe(6);
  for (const [i, m] of route.entries()) {
    expect(m.n).toBe(1);
    const next = play(board, pieces, m)!;
    pieces = next.pieces;
    if (next.exit) {
      exits.push(i + 1);
      if (exits.length === 1) expect(pieces.some((p) => p.lock)).toBe(false);
    }
  }
  expect(exits[0]).toBe(5);
  expect(exits.slice(-2)).toEqual([route.length - 3, route.length]);
  expect(remaining(pieces)).toBe(0);
});
