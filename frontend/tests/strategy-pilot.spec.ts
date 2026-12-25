import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
import type { Candidate } from "../src/game/puzzles/verify";
test("nine isolated phone puzzles play through the original board controls", async ({
  page,
}) => {
  test.setTimeout(180000);
  const list: Candidate[] = JSON.parse(
    readFileSync("pilot/strategy/boards.json", "utf8"),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(pathToFileURL("pilot/strategy/index.html").href);
  for (const [i, c] of list.entries()) {
    await page
      .getByRole("button", { name: "0" + c.board.L, exact: true })
      .click();
    await page.getByRole("combobox").selectOption(String(i % 3));
    await expect(page.locator("small")).toContainText("Seed " + c.seed);
    await expect(page.locator(".surface canvas")).toBeVisible();
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBe(true);
    await page.waitForTimeout(200);
    await page.screenshot({
      path: "pilot/strategy/" + c.board.L + "-" + ((i % 3) + 1) + ".png",
    });
    if (!i) {
      await page.getByText("Replay", { exact: true }).click();
      await expect(page.locator(".stats strong").first()).not.toHaveText("0");
      await page.getByText("Pause").click();
      await page.getByText("Restart").click();
      await expect(page.locator(".stats strong").first()).toHaveText("0");
    }
    await page.evaluate(async (moves) => {
      for (const m of moves) {
        const el = document.querySelector('[data-piece="' + m.id + '"]')!;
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
    }, c.route);
    await expect(page.locator(".stats")).toContainText("Level complete!");
  }
  expect(errors).toEqual([]);
});
