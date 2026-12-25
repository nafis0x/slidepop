import type { Arena } from "./tracks";
import { random } from "../src/game/puzzles/generate";
export function arena(L: number, seed: number): Arena {
  const rand = random(seed * 874321);
  if (L === 7 && seed === 4348) {
    // Compare the short junction with a longer crossing through the center.
    const points = [
      [0, 0],
      [2, 0],
      [4, 0],
      [6, 0],
      [6, 3],
      [4, 3],
      [2, 3],
      [0, 3],
      [0, 6],
      [2, 6],
    ];
    const walls = [16, 17, 18, 19, 20, 21, 42, 43, 44, 45, 46, 47].filter(
      () => rand() > 0.11,
    );
    return {
      N: 8,
      points,
      walls,
      rank: (x, y) => (y < 2 ? x + y : y < 5 ? 6 + y + 6 - x : 15 + y - 3 + x),
      k: 10,
    };
  }
  const N = L === 9 ? 8 : 7;
  const points = [
    [0, 0],
    [2, 0],
    [5, 0],
    [5, 2],
    [5, 5],
    [3, 5],
    [1, 5],
  ];
  const walls =
    L === 7
      ? [14, 15, 16, 17, 18, 30, 31, 32]
      : L === 8
        ? [14, 15, 16, 17, 18, 28, 29, 30, 31, 32]
        : [
            16, 17, 18, 19, 20, 21, 26, 27, 28, 29, 34, 35, 36, 37, 42, 43, 44,
            45,
          ];
  if (L === 9)
    points.splice(
      0,
      points.length,
      [0, 0],
      [2, 0],
      [4, 0],
      [6, 0],
      [6, 2],
      [6, 4],
      [6, 6],
      [4, 6],
      [2, 6],
      [0, 6],
    );

  for (let i = 0; i < seed % (L === 7 ? 7 : 5); i++)
    walls.splice(Math.floor(rand() * walls.length), 1);
  const rank =
    L === 9
      ? (x: number, y: number) =>
          y < 2 ? x + y : y < 5 ? 6 + y + 6 - x : 18 - x + y - 6
      : (x: number, y: number) =>
          y < 2 ? x + y : y < 4 ? 5 + y + 5 - x : 15 - x + y - 5;
  return { N, points, walls, rank, k: L === 9 ? 8 + (seed % 3) : 7 };
}
