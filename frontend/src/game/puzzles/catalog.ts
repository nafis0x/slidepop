import starters from "./starters.json";
import manifest from "./manifest.json";
import { compatible, type Layout } from "./model";
const pools = new Map<number, Layout[]>();
const published: Record<string, string[]> = manifest;
export function pick(L: number, seed: number): Layout {
  const choices =
    pools.get(L) ?? (starters.filter((l) => l.board.L === L) as Layout[]);
  let x = seed ^ Math.imul(L, 0x9e3779b9);
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return choices[((x ^ (x >>> 16)) >>> 0) % choices.length];
}
export async function prefetch(L: number) {
  if (L < 2 || L > 30 || pools.has(L)) return;
  try {
    const response = await fetch("/puzzles/" + L + ".json");
    if (!response.ok) return;
    const data: Layout[] = await response.json();
    if (
      Array.isArray(data) &&
      data.length === published[L].length &&
      data.every((l, i) => compatible(l, L) && published[L][i] === l.id)
    )
      pools.set(L, data);
  } catch {
    /* A verified starter is bundled for every level. */
  }
}
