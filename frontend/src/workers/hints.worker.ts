import { solve } from "../game/solver";
import { play, type Move } from "../game/engine";
self.onmessage = async (e) => {
  const { level, pieces, layoutId, moves } = e.data;
  try {
    const res = await fetch("/puzzles/hints-" + level.L + ".json", {
      signal: AbortSignal.timeout(800),
    });
    const path = res.ok ? (await res.json())[layoutId] : null;
    const prefix = moves.map((m: Move) => m.id + m.d).join("");
    if (
      typeof path === "string" &&
      path.startsWith(prefix) &&
      path.length > prefix.length
    ) {
      const m = { id: path[prefix.length], d: path[prefix.length + 1], n: 1 };
      if (play(level, pieces, m)) {
        self.postMessage(m);
        return;
      }
    }
  } catch {
    /* Offline or new board. Search the actual state below. */
  }
  self.postMessage(solve(level, pieces)?.[0] ?? null);
};
