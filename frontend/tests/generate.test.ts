import { orient } from "../src/game/puzzles/orient";
import { it, expect } from "vitest";
import { identity } from "../src/game/puzzles/identity";
import { generate } from "../src/game/puzzles/generate";
import levels from "../src/game/levels.json";
import routes from "./routes.json";
import { profile } from "../src/game/puzzles/profiles";
it("repeatable attempts and color equivalence", () => {
  const board = levels[0],
    c = { board, route: routes[0], seed: 0 };
  const run = () =>
    generate(c, profile(1), 22, { maxStates: 20000, deadline: Infinity });
  expect(run()).toEqual(run());
  for (let i = 0; i < 8; i++)
    expect(identity(orient(c, i).board)).toEqual(identity(board));
  expect(identity(board)).toBe(
    identity(JSON.parse(JSON.stringify(board).replaceAll("red", "teal"))),
  );
});
