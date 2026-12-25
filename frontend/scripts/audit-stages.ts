import { verify, lowerBound } from "./catalog";
import { readFileSync, writeFileSync } from "node:fs";
import { it } from "vitest";
import { replayStages, solo } from "../src/game/puzzles/stages";
it("audit all stages", () => {
  const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
  const paths = read("tests/fixtures/pool-routes.json");
  const counts = [0, 0, 0, 0];
  const lines = [
    "# Solo escape audit",
    "",
    "Each column shows a solo escape witness for an unlinked piece after the preceding reference removal. A dash means none found by this screen. It ignores clocks and does not certify minimum helpers.",
    "",
    "| Layout | Escape witnesses by stage |",
    "| --- | --- |",
  ];
  for (let L = 1; L <= 30; L++)
    for (const { id, board } of read("public/puzzles/" + L + ".json")) {
      const stages = replayStages(board, paths[id]);
      const witnesses = stages.map((s, i) => {
        const w = solo(board, s.pieces);
        if (w && i < 4) counts[i]++;
        return w ?? "-";
      });
      lines.push("| " + id + " | " + witnesses.join(" / ") + " |");
    }
  lines.splice(
    2,
    0,
    "Layouts with a solo option before exits 1 to 4, respectively — " +
      counts.join(", "),
    "",
  );
  writeFileSync("../specs/release-01/stage-audit.md", lines.join("\n") + "\n");
  summary();
}, 900000);
import { dirs, play, type Board, type Move } from "../src/game/engine";
function parking(b: Board, stage: ReturnType<typeof replayStages>[number]) {
  const { pieces, path } = stage;
  for (const p of pieces)
    for (const d in dirs) {
      if (p.id === stage.id || p.id === path[0].id) continue;
      const step = { id: p.id, d, n: 1 };
      const after = play(b, pieces, step);
      if (!after || after.exit || play(b, after.pieces, path[0])) continue;
      const inverse = { ...step, d: "DURL"["UDLR".indexOf(d)] };
      const back = play(b, after.pieces, inverse);
      if (back && !back.exit && play(b, back.pieces, path[0]))
        return (
          p.id +
          d +
          " blocks " +
          path[0].id +
          path[0].d +
          ". Recover with " +
          inverse.id +
          inverse.d
        );
    }
  return null;
}
function summary() {
  const paths: Record<string, Move[]> = JSON.parse(
    readFileSync("tests/fixtures/pool-routes.json", "utf8"),
  );
  const rows = [
    "# Sustained difficulty across 300 layouts",
    "",
    "Each row covers ten layouts. The first four columns count distinct other controls proven necessary at minimum for the next removal. Swipe counts include the outward step. The full routes demonstrate wins and may have shorter alternatives. Use the two IDs to compare opening extremes on a phone.",
    "",
    "| Level | Exit 1 | Exit 2 | Exit 3 | Exit 4 | First swipes | Winning swipes | Short opening | Long opening |",
    "|---|---|---|---|---|---|---|---|---|",
  ];
  const examples: string[] = [];
  for (let L = 1; L <= 30; L++) {
    const pool: { board: Board; id: string; seed: number }[] = JSON.parse(
      readFileSync("public/puzzles/" + L + ".json", "utf8"),
    );
    const list = pool
      .map((item) => {
        const route = paths[item.id],
          v = verify({ ...item, route });
        if (!v.ok) throw Error(v.reason);
        const proof = v.report;
        if (proof[0].swipeFloor !== proof[0].swipes)
          throw Error("Opening minimum unresolved " + item.id);
        return { item, proof, route };
      })
      .sort(
        (a, b) =>
          a.proof[0].swipes - b.proof[0].swipes ||
          a.route.length - b.route.length,
      );
    const range = (a: number[]) =>
      Math.min(...a) === Math.max(...a)
        ? String(a[0])
        : [Math.min(...a), Math.max(...a)].join("-");
    rows.push(
      "| " +
        [
          L,
          ...[0, 1, 2, 3].map((i) =>
            range(list.map((r) => lowerBound(r.proof[i]))),
          ),
          range(list.map((r) => r.proof[0].swipes)),
          range(list.map((r) => r.route.length)),
          list[0].item.id,
          list.at(-1)!.item.id,
        ].join(" | ") +
        " |",
    );
    search: for (const { item, route } of list) {
      const stages = replayStages(item.board, route);
      for (const j of [2, 3, 1, 0]) {
        const stage = stages[j];
        let pieces = stage.pieces;
        for (const [index, m] of stage.path.entries()) {
          const detour = parking(item.board, { ...stage, pieces, path: [m] });
          if (detour) {
            examples.push(
              "| " +
                [item.id, j + 1, stage.offset + index, detour].join(" | ") +
                " |",
            );
            break search;
          }
          pieces = play(item.board, pieces, m)!.pieces;
        }
      }
    }
  }
  writeFileSync(
    "../specs/release-01/sustained-results.md",
    [
      ...rows,
      "",
      "## Recoverable parking mistakes",
      "",
      "Replay the given number of swipes in the atlas. Each example uses the piece letter followed by U, D, L or R. The side move blocks the next replay input. The reverse move restores access. Other strategies may still win.",
      "",
      "| Layout | Next exit | After swipe | Detour |",
      "|---|---|---|---|",
      ...examples,
      "",
    ].join("\n"),
  );
}
