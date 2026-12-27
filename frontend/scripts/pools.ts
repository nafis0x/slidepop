import { verify, lowerBound, collect } from "./catalog";
import previous from "../src/game/puzzles/previous.json";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import type { Move } from "../src/game/engine";
import { layout, type Layout } from "../src/game/puzzles/model";
import { play, remaining } from "../src/game/engine";
export function buildPools(numbers: number[], count: number, seed: number) {
  const proofs: Record<string, unknown> = {};
  const staged: Record<string, string> = {},
    starters: Layout[] = [],
    paths: Record<string, Move[]> = {},
    atlas: Record<number, unknown[]> = {},
    manifest: Record<number, string[]> = {};
  const report = [
    "# Generated pool audit",
    "",
    "Automated candidate checks only. Phone calibration is pending. An opening is exact when its lower bound matches the winning route. See stage-proofs.json. Helper counts are certified lower bounds at reference checkpoints. A payoff has no helper requirement.",
    "",
    "| ID | Seed | First clear | Swipes | Required helpers before each exit (p = payoff) | Inputs per control | Timer margin (ms) |",
    "|---|---|---|---|---|---|---|",
  ];
  for (const L of numbers) {
    const candidates = collect(L, count, seed);
    if (candidates.length !== count) throw Error("Pool shortage on " + L);
    const pool: Layout[] = [],
      variants: unknown[] = [];
    for (const c of candidates) {
      const verdict = verify(c);
      if (!verdict.ok) throw Error(verdict.reason);
      const item = layout(c.board, c.seed, "pool");
      if (paths[item.id]) throw Error("Duplicate ID");
      pool.push(item);
      let pieces = c.board.P;
      const seq = c.route.map(({ id, d, n }) => {
        const next = play(c.board, pieces, { id, d, n })!;
        const color = pieces.find((p) => p.id === next.exit)?.color;
        const layer = next.exit && remaining(next.pieces) === remaining(pieces);
        pieces = next.pieces;
        return { id, d, n, color, exit: next.exit, layer: layer || undefined };
      });
      paths[item.id] = seq;
      proofs[item.id] = verdict.report;
      const counts = verdict.report
        .map((r) => (r.payoff ? "p" : lowerBound(r)))
        .join(", ");
      variants.push({
        ...c.board,
        seq,
        lesson: item.id,
        test: "Replay " + seq.length + " swipes. Required helpers " + counts,
        fill: Math.round(
          (c.board.P.flatMap((p) => p.cells).length * 100) /
            (c.board.N ** 2 - c.board.walls.length),
        ),
      });
      report.push(
        "| " +
          [
            item.id,
            c.seed,
            verdict.opening,
            seq.length,
            counts,
            verdict.travel.join(", "),
            Number.isFinite(verdict.margin) ? verdict.margin : "—",
          ].join(" | ") +
          " |",
      );
    }
    const compact = (path: Move[]) => path.map((m) => m.id + m.d).join("");
    if (L < 25)
      staged["public/puzzles/hints-" + L + ".json"] = JSON.stringify(
        Object.fromEntries([
          ...Object.entries(
            JSON.parse(
              readFileSync("public/puzzles/hints-" + L + ".json", "utf8"),
            ),
          ).filter(([id]) =>
            (previous as Record<string, string[]>)[L].includes(id),
          ),
          ...pool.map((p) => [p.id, compact(paths[p.id])]),
        ]),
      );
    atlas[L] = variants;
    manifest[L] = pool.map((p) => p.id);
    starters.push(...(L === 1 ? pool : pool.slice(0, 1)));
    // The optional worker requires its own verified track template.
    if (L === 2)
      staged["public/puzzles/template-" + L + ".json"] = JSON.stringify(
        candidates[2],
      );
    staged["public/puzzles/" + L + ".json"] = JSON.stringify(pool);
  }
  const pilot = numbers.length < 30 || process.env.STAGE_CATALOG === "1";
  const reports = pilot ? "pilot/" : "../";
  const prefix = pilot ? "pilot/" : "";
  mkdirSync(prefix + "public/puzzles", { recursive: true });
  for (const [file, body] of Object.entries(staged))
    writeFileSync(prefix + file, body);
  mkdirSync(prefix + "src/game/puzzles", { recursive: true });
  mkdirSync(prefix + "tests/fixtures", { recursive: true });
  mkdirSync(reports + "specs/release-01", { recursive: true });
  writeFileSync(
    reports + "specs/release-01/stage-proofs.json",
    JSON.stringify(proofs, null, 2),
  );
  writeFileSync(
    prefix + "src/game/puzzles/starters.json",
    JSON.stringify(starters),
  );
  writeFileSync(
    prefix + "src/game/puzzles/manifest.json",
    JSON.stringify(manifest),
  );
  writeFileSync(
    prefix + "tests/fixtures/pool-routes.json",
    JSON.stringify(paths),
  );
  writeFileSync(
    reports + "specs/release-01/pool-report.md",
    report.join("\n") + "\n",
  );
  writeFileSync(
    reports + "specs/release-01/variants.js",
    "window.variants=" + JSON.stringify(atlas),
  );
}
