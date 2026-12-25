import {
  readFileSync as read,
  writeFileSync as save,
  mkdirSync,
} from "node:fs";
for (const d of ["src/game", "public", "tests"]) mkdirSync(d, { recursive: true });
const atlas = read("../specs/release-01/level-atlas.html", "utf8");
const levels = JSON.parse(
  atlas
    .split('id="blueprints" type="application/json">')[1]
    .split("</script>")[0],
);
save("tests/routes.json", JSON.stringify(levels.map((b) => b.seq)));
save(
  "src/game/levels.json",
  JSON.stringify(
    levels.map(({ seq, test, lesson, fill, ...level }) => level),
    null,
    1,
  ),
);
const html = read("../index.html", "utf8");
save(
  "public/fredoka.woff2",
  Buffer.from(html.split("base64,")[1].split(")")[0], "base64"),
);
save("public/Fredoka-license.txt", html.split("<!--").at(-1).split("-->")[0]);
