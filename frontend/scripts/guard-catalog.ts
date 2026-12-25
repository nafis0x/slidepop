import {
  readFileSync,
  readdirSync,
  existsSync,
  writeFileSync,
  mkdirSync,
  statSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { expect } from "vitest";
export function guardCatalog() {
  function snapshot() {
    const roots = [
      "public",
      "src/game",
      "tests/fixtures",
      "pilot/public",
      "pilot/specs",
      "pilot/src",
      "pilot/tests",
      "../specs/release-01",
    ];
    const files = roots.flatMap((dir) =>
      existsSync(dir)
        ? readdirSync(dir, { recursive: true, encoding: "utf8" })
            .map((f) => dir + "/" + f)
            .filter((f) => statSync(f).isFile())
        : [],
    );
    return Object.fromEntries(
      files
        .sort()
        .map((f) => [
          f,
          createHash("sha256").update(readFileSync(f)).digest("hex"),
        ]),
    );
  }
  const before = snapshot();
  mkdirSync("pilot/strategy", { recursive: true });
  const file = "pilot/strategy/catalog-before.json";
  if (!existsSync(file))
    writeFileSync(file, JSON.stringify(before, null, 2), { flag: "wx" });
  return () => expect(snapshot()).toEqual(before);
}
