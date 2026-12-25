import { Board, Piece, Move } from "./engine";
function piece(
  id: string,
  color: string,
  x: number,
  y: number,
  opts: Partial<Piece> = {},
): Piece {
  return {
    id,
    color,
    cells: [
      [x, y],
      [x + 1, y],
    ],
    ...opts,
  };
}
const red = (opts: Partial<Piece> = {}) => piece("A", "red", 1, 1, opts);
const key = piece("B", "gold", 0, 2, { key: true });
const blue = piece("C", "blue", 2, 3);
function lesson(title: string, tip: string, P: Piece[], path: string) {
  const board: Board = {
    N: 5,
    L: 0,
    title,
    P,
    walls: [],
    gates: [
      { dir: "R", s: 1, len: 1, color: "red", stripe: !!P[0].stripe },
      { dir: "L", s: 2, len: 1, color: "gold" },
      { dir: "R", s: 3, len: 1, color: "blue" },
      { dir: "L", s: 1, len: 1, color: P[0].stripe ? "red" : "mint" },
    ],
  };
  const moves: Move[] = path
    .split(" ")
    .flatMap(([id, d, n]) =>
      Array.from({ length: Number(n) }, () => ({ id, d, n: 1 })),
    );
  return { board, tip, moves };
}
export const tutorials = [
  lesson(
    "Match the exit",
    "Swipe right three times. Each swipe moves the red block one square.",
    [red()],
    "AR3",
  ),
  lesson(
    "Follow the arrows",
    "White arrows restrict the red piece to horizontal moves.",
    [red({ axis: "H" })],
    "AR3",
  ),
  lesson(
    "Make room",
    "Move gray down first. Leave it behind when red exits.",
    [red(), piece("B", "gray", 3, 1, { rock: true })],
    "BD1 AR3",
  ),
  lesson(
    "Break the ice",
    "Clear gold and blue to thaw the red piece.",
    [red({ ice: 2 }), piece("B", "gold", 0, 2), blue],
    "BL1 CR2 AR3",
  ),
  lesson(
    "Find the key",
    "Send the gold key left, then slide red right.",
    [red({ lock: 1 }), key],
    "BL1 AR3",
  ),
  lesson(
    "Double lock",
    "Both keys must leave before the red block can move.",
    [red({ lock: 2 }), key, { ...blue, key: true }],
    "BL1 CR2 AR3",
  ),
  lesson(
    "Stripes",
    "Only the striped gate on the right accepts this block.",
    [red({ stripe: true })],
    "AR3",
  ),
  lesson(
    "Second skin",
    "Slide red right to reveal mint. Then slide mint left.",
    [red({ inner: "mint" })],
    "AR3 AL4",
  ),
  lesson(
    "Move together",
    "Slide red right. Once it leaves, gold can move on its own.",
    [red({ link: true }), piece("B", "gold", 0, 2, { link: true })],
    "AR3 BL4",
  ),
  lesson(
    "Beat the fuse",
    "Clear red before its fuse expires. Then clear blue.",
    [red({ bomb: 15 }), blue],
    "AR3 CR2",
  ),
];
