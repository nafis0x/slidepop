import { validate, type Board } from "../engine";
export type Layout = {
  board: Board;
  id: string;
  seed: number;
  version: number;
  source: "pool" | "legacy" | "worker";
};
// Content ID for cache invalidation and record association.
export function layout(
  board: Board,
  seed: number,
  source: Layout["source"],
): Layout {
  let h = 2166136261;
  for (const ch of JSON.stringify(board))
    h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return {
    board,
    id: board.L + "-v3-" + (h >>> 0).toString(36),
    seed,
    version: 3,
    source,
  };
}
export function compatible(l: Layout, L: number) {
  try {
    if (l.source !== "pool" && l.source !== "worker") return false;
    validate(l.board);
    return (
      l.board.L === L &&
      l.version === 3 &&
      layout(l.board, l.seed, l.source).id === l.id
    );
  } catch {
    return false;
  }
}
