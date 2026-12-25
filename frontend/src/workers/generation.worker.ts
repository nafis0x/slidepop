import { profile } from "../game/puzzles/profiles";
import { layout } from "../game/puzzles/model";
import { random, shiftGate, vary } from "../game/puzzles/generate";
import { verifySustained as verify } from "../game/puzzles/branches";
import { type Candidate } from "../game/puzzles/verify";
import { identity } from "../game/puzzles/identity";
self.onmessage = async ({ data: { token, target, seed } }) => {
  const deadline = performance.now() + 2000;
  try {
    const response = await fetch("/puzzles/template-" + target + ".json");
    if (!response.ok) throw Error("missing template");
    const t: Candidate = await response.json();
    const rules = profile(target);
    const next = random(seed ^ Math.imul(target, 0x9e3779b9));
    for (
      let attempt = 0;
      attempt < 3 && performance.now() < deadline;
      attempt++
    ) {
      const s = Math.floor(next() * 4294967296);
      const c = attempt === 1 ? shiftGate(t, s) : vary(t, rules, s);
      if (!c || identity(c.board) === identity(t.board)) continue;
      const verdict = verify(c, rules, { maxStates: 20000, deadline });
      if (verdict.ok && performance.now() < deadline) {
        self.postMessage({ token, item: layout(c.board, s, "worker") });
        return;
      }
    }
  } catch {
    /* The caller already has a playable pool board. */
  }
  self.postMessage({ token });
};
