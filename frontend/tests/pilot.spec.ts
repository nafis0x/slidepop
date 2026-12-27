import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import type { Move } from "../src/game/engine";
const routes: Record<string, Move[]> = JSON.parse(
  readFileSync("tests/fixtures/pool-routes.json", "utf8"),
);
test("fresh profile plays the assigned campaign with fallback available", async ({
  page,
}) => {
  test.setTimeout(900000);
  await page.route("**/puzzles/3.json", (r) => r.abort());
  await page.goto("http://127.0.0.1:4173");
  await page.getByText("Skip and play").click();
  for (let L = 1; L <= 30; L++) {
    const heading = page.locator("h1");
    await expect(heading).toHaveAttribute(
      "data-layout",
      new RegExp("^" + L + "-v3-"),
      { timeout: 15000 },
    );
    const id = (await heading.getAttribute("data-layout"))!;
    if (L === 3 || L === 4) {
      await expect(
        page.getByText(L === 3 ? /03.*First Moves/i : /04.*Tight Spaces/i),
      ).toBeVisible();
    }
    if (L >= 25) await page.getByText("Start timer").click();
    expect(routes[id], id).toBeTruthy();
    await expect(page.locator("[data-piece]").first()).toBeEnabled();
    await page.evaluate(async (moves) => {
      for (const m of moves) {
        const el = document.querySelector('[data-piece="' + m.id + '"]');
        if (!el) throw Error("Missing " + m.id);
        const key =
          "Arrow" +
          (
            { L: "Left", R: "Right", U: "Up", D: "Down" } as Record<
              string,
              string
            >
          )[m.d];
        el.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key }));
        await Promise.resolve();
      }
    }, routes[id]);
    await expect(page.locator("dialog h2")).toContainText("complete");
    if (L < 30) await page.getByText("Next level").click();
  }
});
