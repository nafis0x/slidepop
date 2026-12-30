import { prepare } from "../game/puzzles/assign";
import { compatible, type Layout } from "../game/puzzles/model";
import { Move } from "../game/engine";
export type Profile = {
  seed?: number;
  layouts?: Record<number, Layout>;
  firstStepsRevision?: number;
  crossTrafficRevision?: number;
  last: number;
  best: Record<number, number>;
  swipeBest: Record<number, number>;
  recordIds?: Record<number, string>;
  lessons: number[];
  sound: boolean;
  music?: boolean;
  quiet: boolean;
  seen: boolean;
  run?: { level: number; moves: Move[]; revision: number; layoutId?: string };
  version: 1;
};
export const empty: Profile = {
  firstStepsRevision: 2,
  crossTrafficRevision: 2,
  last: 0,
  best: {},
  swipeBest: {},
  lessons: [],
  sound: true,
  music: false,
  quiet: false,
  seen: false,
  version: 1,
};
// Keep completion history and unlocks when a board changes.
function migrate(p: Profile): Profile {
  const swipeBest = { ...p.swipeBest };
  let run = p.run;
  for (const [index, revision] of [
    p.firstStepsRevision,
    p.crossTrafficRevision,
  ].entries()) {
    if (revision === 2) continue;
    delete swipeBest[index];
    if (run?.level === index) run = undefined;
  }
  return {
    ...p,
    firstStepsRevision: 2,
    crossTrafficRevision: 2,
    swipeBest,
    run,
  };
}
let db: IDBDatabase;
export function load(): Promise<Profile> {
  return new Promise((ok, fail) => {
    const open = indexedDB.open("slidepop", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("profiles");
    open.onerror = fail;
    open.onblocked = fail;
    open.onsuccess = () => {
      db = open.result;
      const tx = db.transaction("profiles", "readwrite");
      const store = tx.objectStore("profiles");
      const req = store.get("local");
      tx.onabort = fail;
      req.onsuccess = () => {
        const p = req.result ?? empty;
        if (
          p.version !== 1 ||
          !Number.isInteger(p.last) ||
          p.last < 0 ||
          p.last >= 30 ||
          !Array.isArray(p.lessons) ||
          typeof p.best !== "object" ||
          !p.best
        )
          return fail();
        const prepared = prepare({ ...empty, ...migrate(p) });
        store.put(prepared, "local");
        tx.oncomplete = () => ok(prepared);
      };
    };
  });
}
// Coalesce checkpoints until IndexedDB has read the previous record.
// The transaction is opened immediately so reload can still commit it.
type Batch = { profile: Profile; done: Promise<void> };
let pending: Batch | undefined;
export function save(p: Profile, reset = false): Promise<void> {
  if (!reset && pending && pending.profile.seed === p.seed) {
    pending.profile = p;
    return pending.done;
  }
  const batch: Batch = { profile: p, done: Promise.resolve() };
  pending = reset ? undefined : batch;
  batch.done = new Promise<void>((ok, fail) => {
    const tx = db.transaction("profiles", "readwrite"),
      store = tx.objectStore("profiles"),
      r = store.get("local");
    tx.oncomplete = () => ok();
    tx.onabort = () => {
      if (pending === batch) pending = undefined;
      fail();
    };
    r.onsuccess = () => {
      if (pending === batch) pending = undefined;
      const p = batch.profile;
      if (reset || !r.result) return void store.put(p, "local");
      const old = migrate(r.result);
      if (old.seed !== p.seed)
        return fail(new Error("Campaign reset in another tab"));
      if (old.layouts?.[p.last]?.id !== p.layouts?.[p.last]?.id)
        return fail(new Error("Board changed in another tab"));
      const best = { ...old.best };
      const recordIds = { ...old.recordIds };
      const swipeBest = { ...old.swipeBest };
      for (const [key, v] of Object.entries(p.swipeBest)) {
        const id = old.layouts?.[+key]?.id;
        if (!id || id !== p.recordIds?.[+key]) continue;
        swipeBest[+key] = Math.min(
          recordIds[+key] === id ? (swipeBest[+key] ?? Infinity) : Infinity,
          v,
        );
        recordIds[+key] = id;
      }
      for (const [key, v] of Object.entries(p.best))
        best[+key] = Math.min(best[+key] ?? Infinity, v);
      store.put(
        {
          ...p,
          layouts: old.layouts,
          recordIds,
          best,
          swipeBest,
          lessons: Array.from(new Set([...p.lessons, ...old.lessons])),
        },
        "local",
      );
    };
  });
  return batch.done;
}
export function assign(
  L: number,
  proposal: Layout,
  campaignSeed: number,
): Promise<Layout> {
  return new Promise((ok, fail) => {
    const tx = db.transaction("profiles", "readwrite");
    const store = tx.objectStore("profiles");
    const req = store.get("local");
    tx.onabort = fail;
    req.onsuccess = () => {
      const p: Profile = req.result;
      if (!p || p.seed !== campaignSeed) {
        tx.abort();
        return;
      }
      const layouts = p.layouts ?? {};
      const current = layouts[L - 1];
      const chosen = current && compatible(current, L) ? current : proposal;
      if (!compatible(chosen, L)) {
        tx.abort();
        return;
      }
      layouts[L - 1] = chosen;
      store.put({ ...p, layouts }, "local");
      tx.oncomplete = () => ok(chosen);
    };
  });
}
