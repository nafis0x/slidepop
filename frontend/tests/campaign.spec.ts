import { reference } from "./reference";
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import type { Move } from "../src/game/engine";
const pooled: Record<string, Move[]> = JSON.parse(
  readFileSync("tests/fixtures/pool-routes.json", "utf8"),
);
import routes from "./routes.json";
import levels from "../src/game/levels.json";
import { dirs } from "../src/game/engine";
test("complete the campaign by dragging from level one to thirty", async ({
  page,
}) => {
  test.setTimeout(1200000);
  await reference(page);
  await page.getByText("Skip and play").click();
  await page.waitForSelector("canvas");
  for (const [i, steps] of routes.entries()) {
    const l = levels[i];
    await expect(page.locator("h1")).toHaveText(l.title);
    if ("limit" in l) await page.getByText("Start timer").click();
    const id = await page.locator("h1").getAttribute("data-layout");
    for (const m of (id && pooled[id]) || steps) {
      const q = page.locator("[data-piece=" + m.id + "]").first();
      const box = await q.boundingBox();
      if (!box) throw Error("Missing " + m.id + " at level " + l.L);
      const [dx, dy] = dirs[m.d];
      const x = box.x + box.width / 2,
        y = box.y + box.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(
        x + dx * box.width * m.n,
        y + dy * box.height * m.n,
      );
      await page.mouse.up();
    }
    await expect(page.locator("dialog h2")).toContainText("complete");
    if (i < 29) await page.getByText("Next level").click();
  }
});
