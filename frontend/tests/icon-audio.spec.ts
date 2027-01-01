import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
for (const pilot of [false, true]) {
  test(
    (pilot ? "practice" : "campaign") +
      " has independent music and effects, with descriptive piece labels",
    async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto(
        pilot
          ? pathToFileURL("pilot/strategy/index.html").href
          : "http://127.0.0.1:4173",
      );
      if (!pilot) await page.getByText("Skip and play").click();
      else await page.getByRole("combobox").selectOption({ label: "Warm-up" });
      await expect(page.locator("[data-piece]").first()).toHaveAccessibleName(
        /row \d+.*column \d+/,
      );
      if (pilot)
        await expect(
          page.locator('[data-piece="A"]').first(),
        ).toHaveAccessibleName(/red.*key/i);
      const track = page.locator("audio");
      if (!pilot) await page.getByRole("button", { name: "Settings" }).click();
      const music = page.getByRole("button", { name: "Music", exact: true });
      const effects = page.getByRole("button", {
        name: "Effects",
        exact: true,
      });
      await expect(music).toHaveAttribute("aria-pressed", "false");
      await music.click();
      await expect
        .poll(() =>
          track.evaluate(
            (t: HTMLAudioElement) =>
              t.loop && !t.paused && t.currentTime > 0 && t.duration >= 90,
          ),
        )
        .toBe(true);
      await effects.click();
      await expect(effects).toHaveAttribute("aria-pressed", "false");
      await expect(music).toHaveAttribute("aria-pressed", "true");
      if (pilot)
        await page.getByRole("button", { name: "07", exact: true }).click();
      else {
        await page.reload();
        await page.getByRole("button", { name: "Settings" }).click();
      }
      await expect(music).toHaveAttribute("aria-pressed", "true");
      await expect(effects).toHaveAttribute("aria-pressed", "false");
      await music.click();
      await expect(track).toHaveJSProperty("paused", true);
      expect(
        await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      ).toBe(true);
    },
  );
}
