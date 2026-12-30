import { guardCatalog } from "./guard-catalog";
import { it, expect } from "vitest";
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { resolve } from "node:path";
import { build } from "vite";
import { crossings } from "./crossings.mjs";
import { validate } from "../src/game/engine";
import { replayStages } from "../src/game/puzzles/stages";
import { screenLayout } from "../src/game/puzzles/strategy";
import type { Candidate } from "../src/game/puzzles/verify";
it("builds the open crossing preview", async () => {
  const assertUnchanged = guardCatalog();
  const boards = crossings() as (Candidate & {
    name: string;
    proof: number[][];
  })[];
  expect(boards).toHaveLength(9);
  const reports = boards.map(({ board, route, seed, proof }) => {
    validate(board);
    const stages = replayStages(board, route);
    expect(stages.map((s) => [s.path.length, s.helpers.length])).toEqual(proof);
    const opening = stages[0],
      L = board.L;
    expect(opening.helpers.length).toBe(L - 5);
    expect(opening.path.length).toBeGreaterThanOrEqual([7, 8, 11][L - 7]);
    expect(opening.path.length).toBeLessThanOrEqual([8, 10, 13][L - 7]);
    expect(screenLayout(board).near).toBe(0);
    if (L === 8)
      expect(
        opening.path.filter((m) => m.id !== opening.id && "UD".includes(m.d))
          .length,
      ).toBeGreaterThanOrEqual(2);
    return {
      L,
      seed,
      swipes: route.length,
      opening: opening.path.length,
      minimumHelpers: opening.helpers.length,
      stages: proof,
    };
  });
  const root = resolve("pilot/strategy");
  mkdirSync(root, { recursive: true });
  await build({
    configFile: false,
    root: resolve("scripts/preview"),
    define: { __PILOT_BOARDS__: JSON.stringify(boards) },
    publicDir: false,
    base: "./",
    build: {
      outDir: root,
      emptyOutDir: false,
      minify: true,
      rollupOptions: { output: { inlineDynamicImports: true } },
    },
    logLevel: "error",
  });
  copyFileSync("public/fredoka.woff2", root + "/fredoka.woff2");
  copyFileSync("public/Fredoka-license.txt", root + "/Fredoka-license.txt");
  writeFileSync(root + "/boards.json", JSON.stringify(boards));
  writeFileSync(root + "/evidence.json", JSON.stringify(reports, null, 2));

  // Inline the local bundle for a no-server, memory-only playtest.
  const html = readFileSync(root + "/index.html", "utf8");
  const asset = (file: string) => readFileSync(resolve(root, file), "utf8");
  const font = readFileSync("public/fredoka.woff2").toString("base64");
  const page = html
    .replace(
      /<script [^>]*src="([^"]+)"><\/script>/,
      (_, file) =>
        '<script type="module">' +
        asset(file).replace(/<\/script/gi, "<\\/script") +
        "</script>",
    )
    .replace(
      /<link rel="stylesheet" [^>]*href="([^"]+)">/,
      (_, file) =>
        "<style>" +
        asset(file).replace(
          "/fredoka.woff2",
          "data:font/woff2;base64," + font,
        ) +
        "</style>",
    );
  const offline = page
    .replaceAll(
      "/slidepop.mp3",
      "data:audio/mpeg;base64," + readFileSync("public/slidepop.mp3", "base64"),
    )
    .replaceAll(
      "/slidepop-effects.wav",
      "data:audio/wav;base64," +
        readFileSync("public/slidepop-effects.wav", "base64"),
    );
  writeFileSync(root + "/index.html", offline);
  assertUnchanged();
}, 120000);
