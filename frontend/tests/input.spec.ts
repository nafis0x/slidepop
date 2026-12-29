import { reference, selectedRoute } from "./reference";
import { test, expect } from "@playwright/test";
test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
test("touch, undo, mouse, reset and worker hints", async ({ page }) => {
  await reference(page);
  await page.getByText("Skip and play").click();
  await page.waitForSelector("canvas");
  const m = (await selectedRoute(page))[0];
  const [dx, dy] = dirs[m.d];
  const el = page.locator("[data-piece=" + m.id + "]").first();
  const b = (await el.boundingBox())!;
  const client = await page.context().newCDPSession(page);
  const x = b.x + b.width / 2,
    y = b.y + b.height / 2;
  for (const [type, n] of [
    ["touchStart", 0],
    ["touchMove", 1],
    ["touchMove", 3],
    ["touchEnd", -1],
  ] as const)
    await client.send("Input.dispatchTouchEvent", {
      type,
      touchPoints:
        n < 0 ? [] : [{ x: x + n * dx * b.width, y: y + n * dy * b.height }],
    });
  await expect(page.locator(".stats strong").first()).toHaveText("1");
  expect((await el.boundingBox())!.y - b.y).toBeCloseTo(dy * b.height, 1);
  expect((await el.boundingBox())!.x - b.x).toBeCloseTo(dx * b.width, 1);
  await page.getByText("Undo").click();
  await expect(el).toBeVisible();
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 3 * dx * b.width, y + 3 * dy * b.height, {
    steps: 3,
  });
  await page.mouse.up();
  expect((await el.boundingBox())!.y - b.y).toBeCloseTo(dy * b.height, 1);
  expect((await el.boundingBox())!.x - b.x).toBeCloseTo(dx * b.width, 1);
  await expect(page.locator(".stats strong").first()).toHaveText("1");
  await page.getByText("Restart").click();
  await expect(el).toBeVisible();
  const boardTop = (await page.locator(".frame").boundingBox())!.y;
  await page.getByText("Hint", { exact: true }).click();
  await expect(page.locator("section p")).toContainText("at row");
  expect((await page.locator(".frame").boundingBox())!.y).toBe(boardTop);
  const dot = page.locator(".hintGuide .swipeDot");
  await expect(page.locator("mark.hintText")).toBeVisible();
  await expect(dot).toHaveCSS("animation-name", "showSwipe");
  await expect(dot).toHaveCSS("animation-iteration-count", "3");
  await expect(page.locator(".stats strong").first()).toHaveText("0");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(dot).toHaveCSS("animation-name", "none");
  await expect(page.locator(".hintGuide svg")).toBeVisible();
  await el.tap();
  await expect(dot).toHaveCount(0);
  await expect(page.locator(".stats strong").first()).toHaveText("0");
});
test("all lessons accessible and can be skipped", async ({ page }) => {
  await page.goto("http://127.0.0.1:4173");
  await page.getByText("Show me how").click();
  await page.getByText("Skip lesson").click();
  await expect(page.locator("h1")).toHaveText("Follow the arrows");
  await page.getByText("Skip all").click();
  await expect(page.locator("h1")).toHaveText("First Steps");
  await page.locator("[aria-label=Tutorials]").click();
  await page.getByText("10 · Beat the fuse").click();
  await page.getByText("Try now").click();
  await expect(page.locator(".time")).toContainText("Fuse");
  await page.getByText("Back to game").click();
  await expect(page.locator("h1")).toHaveText("First Steps");
});

import { dirs } from "../src/game/engine";

for (const [level, title] of ["First Steps", "Cross Traffic"].entries())
  test(
    title + " retires old saves and clears with one cell per swipe",
    async ({ page }) => {
      test.setTimeout(90000);
      await page.goto("http://127.0.0.1:4173");
      await page.getByText("Skip and play").click();
      await page.waitForSelector("canvas");
      await page.evaluate(
        (level) =>
          new Promise<void>((resolve, reject) => {
            const db = indexedDB.open("slidepop", 1);
            db.onerror = reject;
            db.onsuccess = () => {
              const tx = db.result.transaction("profiles", "readwrite");
              tx.objectStore("profiles").put(
                {
                  version: 1,
                  last: level,
                  best: { 0: 35, 1: 37 },
                  swipeBest: { 0: 35, 1: 37 },
                  seen: true,
                  lessons: [],
                  sound: false,
                  quiet: false,
                  run: {
                    level,
                    revision: 3,
                    moves: [{ id: "B", d: "D", n: 1 }],
                  },
                },
                "local",
              );
              tx.oncomplete = () => {
                db.result.close();
                resolve();
              };
              tx.onabort = reject;
            };
          }),
        level,
      );
      await page.reload();
      await expect(page.locator("h1")).toHaveText(title);
      await expect(page.locator(".stats")).not.toContainText("Best");
      await expect(page.locator(".stats strong").first()).toHaveText("0");
      await page.getByText("Hint", { exact: true }).tap();
      await expect(page.locator("mark.hintText")).toBeVisible();
      const client = await page.context().newCDPSession(page);
      const route = await selectedRoute(page);
      for (const [index, m] of route.entries()) {
        const b = (await page
          .locator("[data-piece=" + m.id + "]")
          .first()
          .boundingBox())!;
        const x = b.x + b.width / 2,
          y = b.y + b.height / 2;
        const [dx, dy] = dirs[m.d];
        await client.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ x, y }],
        });
        await client.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [{ x: x + dx * b.width, y: y + dy * b.height }],
        });
        await client.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
        await expect(page.locator(".stats strong").first()).toHaveText(
          String(index + 1),
        );
      }
      await expect(page.locator("dialog h2")).toContainText("complete");
      await expect(page.locator("dialog")).toContainText("First clear");
      await page.getByText("Play again").tap();
      await page.reload();
      await expect(page.locator(".stats")).toContainText(
        `Best ${route.length}`,
      );
    },
  );
