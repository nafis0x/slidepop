import { test, expect } from "@playwright/test";
const url = "http://127.0.0.1:4173";
test("first writer wins across tabs and reload", async ({ page, context }) => {
  const second = await context.newPage();
  await Promise.all([page.goto(url), second.goto(url)]);
  for (const p of [page, second])
    await expect(p.locator("h1")).toHaveAttribute("data-layout", /^1-v3-/);
  const id = await page.locator("h1").getAttribute("data-layout");
  await expect(second.locator("h1")).toHaveAttribute("data-layout", id!);
  await page.getByText("Skip and play").click();
  await page.getByText("Restart").click();
  await page.reload();
  await expect(page.locator("h1")).toHaveAttribute("data-layout", id!);
});
test("storage failure keeps session playable", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "indexedDB", {
      get() {
        throw Error("blocked");
      },
    }),
  );
  await page.goto(url);
  await page.getByText("Skip and play").click();
  const id = await page.locator("h1").getAttribute("data-layout");
  await page.getByText("Restart").click();
  await expect(page.locator("h1")).toHaveAttribute("data-layout", id!);
});
test("competing fallback and full-pool selections converge on level two", async ({
  page,
  context,
}) => {
  await page.goto(url);
  await page.getByText("Skip and play").waitFor();
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open("slidepop", 1);
        req.onsuccess = () => {
          const tx = req.result.transaction("profiles", "readwrite");
          const store = tx.objectStore("profiles");
          const entry = store.get("local");
          entry.onsuccess = () =>
            store.put(
              { ...entry.result, best: { 0: 40 }, seed: 123, seen: true },
              "local",
            );
          tx.oncomplete = () => {
            req.result.close();
            resolve();
          };
          tx.onabort = reject;
        };
      }),
  );
  const second = await context.newPage();
  await second.route("**/puzzles/2.json", (r) => r.abort());
  const fetched = page.waitForResponse((r) =>
    r.url().endsWith("/puzzles/2.json"),
  );
  await Promise.all([page.reload(), second.goto(url), fetched]);
  for (const p of [page, second])
    await p.getByRole("button", { name: "Levels", exact: true }).click();
  await Promise.all(
    [page, second].map((p) =>
      p.getByRole("button", { name: "02", exact: true }).click(),
    ),
  );
  for (const p of [page, second])
    await expect(p.locator("h1")).toHaveAttribute("data-layout", /^2-v3-/);
  expect(await page.locator("h1").getAttribute("data-layout")).toBe(
    await second.locator("h1").getAttribute("data-layout"),
  );
});

import { reference } from "./reference";
import { layout } from "../src/game/puzzles/model";
import levels from "../src/game/levels.json";
import manifest from "../src/game/puzzles/manifest.json";
test("returning Level 3 players get a checked board on refresh", async ({
  page,
}) => {
  await reference(page, {
    seen: true,
    last: 2,
    layouts: { 2: layout(levels[2], 0, "legacy") },
    best: { 0: 40, 1: 40 },
    run: {
      level: 2,
      layoutId: layout(levels[2], 0, "legacy").id,
      revision: 3,
      moves: [{ id: "A", d: "D", n: 1 }],
    },
  });
  await expect(page.locator("h1")).toHaveText("One Way");
  const id = await page.locator("h1").getAttribute("data-layout");
  expect(manifest[3]).toContain(id);
  await expect(page.locator(".stats strong").first()).toHaveText("0");
  await page.reload();
  await expect(page.locator("h1")).toHaveAttribute("data-layout", id!);
});

test("a second tab cannot restore a retired v1 pool assignment on reload", async ({
  page,
  context,
}) => {
  const retired = { ...layout(levels[6], 0, "pool"), version: 1 };
  retired.id = retired.id.replace("-v3-", "-v1-");
  await reference(page, {
    seen: true,
    last: 6,
    best: { 5: 40 },
    layouts: { 6: retired },
    swipeBest: { 6: 23 },
    recordIds: { 6: retired.id },
    run: { level: 6, layoutId: retired.id, revision: 3, moves: [] },
  });
  await expect(page.locator("h1")).toHaveAttribute("data-layout", /^7-v3-/);
  const second = await context.newPage();
  await second.goto(url);
  await expect(second.locator("h1")).toHaveAttribute("data-layout", /^7-v3-/);
  // Simulate an old tab writing its previous snapshot after the first migration.
  await second.evaluate(
    (old) =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open("slidepop", 1);
        request.onerror = reject;
        request.onsuccess = () => {
          const tx = request.result.transaction("profiles", "readwrite");
          const store = tx.objectStore("profiles"),
            entry = store.get("local");
          entry.onsuccess = () =>
            store.put(
              {
                ...entry.result,
                layouts: { 6: old },
                swipeBest: { 6: 23 },
                recordIds: { 6: old.id },
                run: { level: 6, layoutId: old.id, revision: 3, moves: [] },
              },
              "local",
            );
          tx.oncomplete = () => {
            request.result.close();
            resolve();
          };
          tx.onabort = reject;
        };
      }),
    retired,
  );
  await Promise.all([page.reload(), second.reload()]);
  for (const p of [page, second]) {
    await expect(p.locator("h1")).toHaveAttribute("data-layout", /^7-v3-/);
    expect(manifest[7]).toContain(
      await p.locator("h1").getAttribute("data-layout"),
    );
    await expect(p.locator(".stats strong").first()).toHaveText("0");
    await expect(p.locator(".stats")).not.toContainText("Best");
  }
  expect(await page.locator("h1").getAttribute("data-layout")).toEqual(
    await second.locator("h1").getAttribute("data-layout"),
  );
});
