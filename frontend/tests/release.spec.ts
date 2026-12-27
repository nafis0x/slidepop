import { reference, selectedRoute } from "./reference";
import { test, expect } from "@playwright/test";

test("resume across reload and tutorial, then win and advance", async ({
  page,
}) => {
  await reference(page);
  await page.getByText("Skip and play").click();
  const el = (id: string) => page.locator("[data-piece=" + id + "]").first();
  const route = await selectedRoute(page);
  await expect(el(route[0].id)).toBeEnabled();
  for (const m of route.slice(0, 2))
    await el(m.id).press(
      "Arrow" +
        (
          { U: "Up", D: "Down", L: "Left", R: "Right" } as Record<
            string,
            string
          >
        )[m.d],
    );
  await expect(page.locator(".stats strong").first()).toHaveText("2");
  await page.reload();
  await expect(page.locator("canvas")).toHaveCount(1);
  await expect(page.locator(".stats strong").first()).toHaveText("2");
  await page.locator("[aria-label=Tutorials]").click();
  await page.getByText("03 · Make room").click();
  await page.getByText("Try now").click();
  await el("B").press("ArrowDown");
  for (let i = 0; i < 3; i++) await el("A").press("ArrowRight");
  await page.locator("dialog").getByText("Back to game").click();
  await expect(page.locator(".stats strong").first()).toHaveText("2");
  for (const m of route.slice(2)) {
    for (let i = 0; i < m.n; i++)
      await el(m.id).press(
        "Arrow" +
          (
            { L: "Left", R: "Right", U: "Up", D: "Down" } as Record<
              string,
              string
            >
          )[m.d],
      );
  }
  const dialog = page.locator("dialog");
  await expect(dialog).toBeVisible();
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await dialog.evaluate(
        (d) =>
          d.scrollWidth === d.clientWidth &&
          getComputedStyle(d).overflowX === "hidden",
      ),
    ).toBe(true);
  }
  await page.getByText("Next level").click();
  await expect(page.locator("h1")).toHaveText("Cross Traffic");
});
