import { compatible, type Layout } from "./model";
import manifest from "./manifest.json";
let serial = 0;
export function prepareNext(
  L: number,
  seed: number,
  receive: (item: Layout) => void,
  create = () =>
    new Worker(new URL("../../workers/generation.worker.ts", import.meta.url)),
) {
  const target = L + 1;
  if (target < 2 || target > 30) return () => {};
  const token = [++serial, target, seed, 3, 3].join("/");
  let worker: Worker;
  try {
    worker = create();
  } catch {
    return () => {};
  }
  let active = true;
  const stop = () => {
    if (!active) return;
    active = false;
    clearTimeout(timer);
    worker.terminate();
  };
  const timer = setTimeout(stop, 2000);
  worker.onerror = stop;
  worker.onmessage = ({ data }) => {
    if (!active) return;
    stop();
    const item: Layout = data?.item;
    if (
      data?.token === token &&
      item?.source === "worker" &&
      compatible(item, target) &&
      !(manifest as Record<string, string[]>)[target].includes(item.id)
    )
      receive(item);
  };
  try {
    worker.postMessage({ target, seed, token });
  } catch {
    stop();
  }
  return stop;
}
