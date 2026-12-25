import { it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import manifest from "../src/game/puzzles/manifest.json";
it("pilot worker produces verified novel assignments for 02 through 04", async () => {
  const postMessage = vi.fn();
  const scope = { postMessage, onmessage: async (_e: unknown) => {} };
  vi.stubGlobal("self", scope);
  // The scheduler test checks real deadline logic separately from seed reproducibility.
  vi.stubGlobal("performance", { now: () => 1 });
  vi.stubGlobal("fetch", async (path: string) => ({
    ok: true,
    json: async () => JSON.parse(readFileSync("public" + path, "utf8")),
  }));
  try {
    await import("../src/workers/generation.worker");
    for (const target of [2, 3, 4] as const) {
      await scope.onmessage({
        data: { target, token: "test", seed: [0, 0, 3, 24, 11][target] },
      });
      const item = postMessage.mock.calls.at(-1)?.[0].item;
      expect(item?.board.L, "target " + target).toBe(target);
      expect(manifest[target]).not.toContain(item.id);
    }
  } finally {
    vi.unstubAllGlobals();
  }
});
