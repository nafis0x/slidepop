import { readFileSync } from "node:fs";
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const report = read("../specs/release-01/phone-approval.json");
const manifest = read("src/game/puzzles/manifest.json");
const missing = [];
for (let L = 1; L <= 30; L++) {
  const row = report[L],
    pool = manifest[L];
  if (
    !row?.device ||
    !row?.approved ||
    pool?.length !== 10 ||
    JSON.stringify(row.ids) !== JSON.stringify(pool) ||
    !row.observations ||
    (L >= 7 && !row.openingBand) ||
    (L >= 25 && !row.rescueMargins)
  )
    missing.push(L);
}
if (missing.length || ![2, 3, 4].some((L) => report[L]?.verifiedLiveDraw)) {
  console.error(
    "Pending phone calibration or pilot evidence for levels",
    missing.join(", "),
  );
  process.exitCode = 1;
}
