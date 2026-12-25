import type { Page } from "@playwright/test";
import starters from "../src/game/puzzles/starters.json";
import { readFileSync } from "node:fs";
import type { Move } from "../src/game/engine";
const paths: Record<string, Move[]> = JSON.parse(
  readFileSync("tests/fixtures/pool-routes.json", "utf8"),
);
export async function selectedRoute(page: Page) {
  return paths[(await page.locator("h1").getAttribute("data-layout"))!];
}
import { empty, type Profile } from "../src/storage/save";
// Stable reference routes for control and migration tests.
export async function reference(page: Page, saved: Partial<Profile> = {}) {
  await page.goto("http://127.0.0.1:4173");
  await page.getByText("Skip and play").waitFor();
  await page.evaluate(
    (p) =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open("slidepop", 1);
        request.onerror = reject;
        request.onsuccess = () => {
          const tx = request.result.transaction("profiles", "readwrite");
          tx.objectStore("profiles").put(p, "local");
          tx.oncomplete = () => {
            request.result.close();
            resolve();
          };
          tx.onabort = reject;
        };
      }),
    {
      ...empty,
      seed: 55,
      ...saved,
      layouts:
        saved.layouts ??
        Object.fromEntries(starters.map((l) => [l.board.L - 1, l])),
    },
  );
  await page.reload();
}
