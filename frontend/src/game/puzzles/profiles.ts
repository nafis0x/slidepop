import { helperBand } from "./stages";
export const chapters = [
  {
    first: 1,
    last: 3,
    name: "First Moves",
    help: "Swipe one square at a time. Match the gate’s color and width.",
  },
  {
    first: 4,
    last: 6,
    name: "Tight Spaces",
    help: "Move a blocker aside and keep a pocket free for the next turn.",
  },
  {
    first: 7,
    last: 12,
    name: "Dependencies",
    help: "Look for keys, ice counters and matching stripes.",
  },
  {
    first: 13,
    last: 18,
    name: "Layers & Links",
    help: "Check both destinations before moving linked blocks.",
  },
  {
    first: 19,
    last: 24,
    name: "Combinations",
    help: "Save space for the return trip.",
  },
  {
    first: 25,
    last: 30,
    name: "Finale",
    help: "Clear the marked bomb before its fuse runs out.",
  },
];
const openings = [
  [6, 7],
  [8, 9],
  [9, 10],
  [11, 13],
  [12, 14],
  [13, 16],
];
export function profile(L: number) {
  const chapter = chapters.find((c) => L >= c.first && L <= c.last);
  if (!chapter || !Number.isInteger(L)) throw Error("Invalid level");
  return {
    L,
    chapter,
    version: 3,
    opening: openings[L - 1] as number[] | undefined,
    helpers: helperBand(L, 0, 6)![0],
    min: 5 + Math.round((10 * (L - 1)) / 29),
    max: 8 + Math.round((17 * (L - 1)) / 29),
    calibrated: L <= 6,
  };
}
export type ProfileRules = ReturnType<typeof profile>;
