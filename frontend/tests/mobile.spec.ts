import { expect, test } from "@playwright/test";
import { reference, selectedRoute } from "./reference";
test.use({ hasTouch: true, isMobile: true });
for (const [width, height] of [
  [320, 568],
  [375, 667],
  [360, 740],
  [390, 844],
  [412, 915],
]) {
  test("stable first play " + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("http://127.0.0.1:4173");
    await page.waitForSelector(".surface canvas");
    await page.evaluate(() => document.fonts.ready);
    const frame = page.locator(".frame");
    const before = (await frame.boundingBox())!;
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight),
    ).toBeLessThanOrEqual(height);
    await page.getByText("Skip and play").tap();
    await expect(page.locator(".intro")).toHaveCount(0);
    const after = (await frame.boundingBox())!;
    expect(Math.abs(before.y - after.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(before.width - after.width)).toBeLessThanOrEqual(1);
    expect(after.width).toBeGreaterThanOrEqual(
      Math.min(width - 20, height - 338),
    );
    await expect(
      page.getByRole("button", { name: "Hint" }).locator("svg"),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    expect(
      await page
        .locator(".actions")
        .evaluate((n) => n.getBoundingClientRect().bottom),
    ).toBeLessThanOrEqual(height);
  });
}
test("a cancelled gesture never commits and release paints once", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:4173");
  await page.getByText("Skip and play").click();
  await page.waitForSelector(".surface canvas");
  const m = (await selectedRoute(page))[0];
  const target = page.locator('[data-piece="' + m.id + '"]').first();
  const b = (await target.boundingBox())!;
  const c = await page.context().newCDPSession(page);
  for (const end of ["touchCancel", "touchEnd"]) {
    const x = b.x + b.width / 2,
      y = b.y + b.height / 2;
    const [dx, dy] = (
      { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] } as Record<
        string,
        number[]
      >
    )[m.d];
    await c.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    await c.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: x + dx * 40, y: y + dy * 40 }],
    });
    if (end === "touchCancel") {
      await expect(page.locator(".surface .dragPiece")).toBeVisible();
      await page.evaluate(() => {
        const orig = CanvasRenderingContext2D.prototype.roundRect;
        document.body.dataset.tilePaints = "0";
        CanvasRenderingContext2D.prototype.roundRect = function (...args) {
          document.body.dataset.tilePaints = String(
            Number(document.body.dataset.tilePaints) + 1,
          );
          return orig.apply(this, args);
        };
      });
      for (const distance of [18, 22, 26])
        await c.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [{ x: x + dx * distance, y: y + dy * distance }],
        });
      await page.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          ),
      );
      expect(await page.locator("body").getAttribute("data-tile-paints")).toBe(
        "0",
      );
    }
    if (end === "touchEnd")
      await page.evaluate(() => {
        document.addEventListener(
          "pointerup",
          () => {
            const orig = CanvasRenderingContext2D.prototype.clearRect;
            let count = 0;
            CanvasRenderingContext2D.prototype.clearRect = function (...args) {
              if (args[2] === 716 || args[2] === 816)
                document.body.dataset.paints = String(++count);
              return orig.apply(this, args);
            };
          },
          { capture: true, once: true },
        );
      });
    await c.send("Input.dispatchTouchEvent", {
      type: end as "touchCancel" | "touchEnd",
      touchPoints: [],
    });
    await expect(page.locator(".dragPiece")).toHaveCount(0);
    await expect(page.locator(".stats strong").first()).toHaveText(
      end === "touchEnd" ? "1" : "0",
    );
  }
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  expect(await page.locator("body").getAttribute("data-paints")).toBe("1");
});

import { readdirSync, readFileSync } from "node:fs";
for (const level of [1, 25]) {
  test("waits for the board before play " + level, async ({ page }) => {
    const chunks = "out/_next/static/chunks/";
    const phaser = readdirSync(chunks).find(
      (f) =>
        f.endsWith(".js") &&
        readFileSync(chunks + f, "utf8").includes("phaser.io"),
    );
    expect(phaser).toBeTruthy();
    let resume!: () => void;
    const hold = new Promise<void>((resolve) => {
      resume = resolve;
    });
    if (level === 25) await reference(page, { last: 24, seen: true });
    await page.route("**/" + phaser, async (r) => {
      await hold;
      await r.continue();
    });
    try {
      if (level === 1)
        await page.goto("http://127.0.0.1:4173", {
          waitUntil: "domcontentloaded",
        });
      else await page.reload({ waitUntil: "domcontentloaded" });
      const control =
        level === 1
          ? page.locator("[data-piece]").first()
          : page.getByText("Start timer");
      await expect(control).toBeVisible();
      expect(await control.isDisabled()).toBe(true);
      resume();
      await expect(control).toBeEnabled();
    } finally {
      resume();
    }
  });
}
