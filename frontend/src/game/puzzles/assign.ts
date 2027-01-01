import previous from "./previous.json";
import manifest from "./manifest.json";
import type { Profile } from "../../storage/save";
import { compatible, type Layout } from "./model";
import { pick } from "./catalog";
export function prepare(
  p: Profile,
  seed = crypto.getRandomValues(new Uint32Array(1))[0],
): Profile {
  const layouts = { ...p.layouts },
    swipeBest = { ...p.swipeBest };
  let run = p.run;
  const recordIds = { ...p.recordIds };
  for (let i = 0; i < Object.keys(manifest).length; i++) {
    const current = layouts[i];
    // Finish an in-progress starter on its original board. On the next
    // fresh session, move retired starters to the new pool. Level clears
    // stay in best, while a move record belongs only to its own layout.
    const keepPrevious =
      i >= 2 ||
      (run?.level === i &&
        run.layoutId === current?.id &&
        run.moves?.length > 0);
    if (
      current &&
      (!compatible(current, i + 1) ||
        (current.source === "pool" &&
          !(manifest as Record<string, string[]>)[i + 1]?.includes(
            current.id,
          ) &&
          !(
            keepPrevious &&
            (previous as Record<string, string[]>)[i + 1]?.includes(current.id)
          )))
    ) {
      delete layouts[i];
      delete swipeBest[i];
      if (run?.level === i) run = undefined;
    }
    const id = layouts[i]?.id;
    if (id && swipeBest[i] && recordIds[i] === id) recordIds[i] = id;
    else {
      delete recordIds[i];
      delete swipeBest[i];
    }
    if (run?.level === i)
      run = id && run.layoutId === id ? { ...run, layoutId: id } : undefined;
  }
  const campaign = p.seed ?? seed;
  layouts[p.last] ??= pick(p.last + 1, campaign);
  return { ...p, seed: campaign, layouts, swipeBest, recordIds, run };
}
export function proposed(p: Profile, index: number, ready?: Layout) {
  return (
    p.layouts?.[index] ??
    (ready && compatible(ready, index + 1) ? ready : pick(index + 1, p.seed!))
  );
}
