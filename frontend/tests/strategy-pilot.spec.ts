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
    expect(errors).toEqual([]);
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
    await expect(page.locator(".stats")).toContainText("First clear");
  }
  expect(errors).toEqual([]);
});

test("short practice is optional, gives feedback and keeps its own score", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(pathToFileURL("pilot/strategy/index.html").href);
  await page.getByRole("combobox").selectOption({ label: "Warm-up" });
  const stats = page.locator(".stats");
  async function moves(id: string, keys: string) {
    for (const key of keys)
      await page
        .locator('[data-piece="' + id + '"]')
        .first()
        .press(
          "Arrow" +
            (
              { L: "Left", R: "Right", U: "Up", D: "Down" } as Record<
                string,
                string
              >
            )[key],
        );
  }
  await moves("B", "LL");
  await moves("A", "UUU");
  await expect(stats).toContainText("Lock opened");
  await moves("D", "UUU");
  await moves("C", "RRRRR");
  await moves("B", "DDL");
  await moves("F", "RRD");
  await moves("E", "RRD");
  await expect(stats).toContainText("First clear · 22 moves");
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBe(true);
  await page.getByRole("button", { name: "07", exact: true }).click();
  await expect(page.locator("small")).toContainText("Seed");
});

test("replay takeover never awards a best, manual scores survive layout changes", async ({
  page,
}) => {
  test.setTimeout(90000);
  const [entry]: Candidate[] = JSON.parse(
    readFileSync("pilot/strategy/boards.json", "utf8"),
  );
  await page.goto(pathToFileURL("pilot/strategy/index.html").href);
  const stats = page.locator(".stats");
  async function finish(offset = 0) {
    await expect(page.locator("[data-piece]").first()).toBeEnabled();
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
    }, entry.route.slice(offset));
  }
  await page.getByText("Replay", { exact: true }).click();
  await expect(stats.locator("strong").first()).not.toHaveText("0");
  await page.getByText("Pause", { exact: true }).click();
  await page.getByText("Undo", { exact: true }).click();
  await finish(Number(await stats.locator("strong").first().innerText()));
  await expect(stats).toContainText("Replay complete");
  await page.getByText("Restart", { exact: true }).click();
  await finish();
  await expect(stats).toContainText("First clear");
  await page.getByRole("combobox").selectOption("1");
  await page.getByRole("combobox").selectOption("0");
  await finish();
  await expect(stats).toContainText("Best " + entry.route.length);
});
