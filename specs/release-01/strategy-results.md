# Open crossing preview · Levels 07–09

[Play the updated nine layouts](../../frontend/pilot/strategy/index.html). To regenerate, run `npm run strategy:pilot` from frontend. The preview uses a 6×6 grid without internal walls. Blocks create the obstacles.

| Level | Shortest first exit in A / B / C | Minimum other pieces moved | Winning route lengths |
|---|---|---|---|
| 07 | 7 / 8 / 8 | 2 | 72 / 75 / 74 |
| 08 | 8 / 9 / 10 | 3 | 77 / 71 / 69 |
| 09 | 12 / 12 / 13 | 4 | 68 / 86 / 77 |

The crossing generator searches every legal one-cell translation up to the shortest exit. It separately exhausts smaller sets of helpers, including any exit candidate. On Level 08 each recorded opening uses at least two vertical helper moves. The second exit needs at least two helpers, and exits three through six need at least one at the recorded checkpoints. Other parking choices may change later costs. Full solves demonstrate a win and may have shorter alternatives.

These targets replace the previous pilot rules only in this standalone preview. The previous results below describe retired prototypes.

---
# Strategy preview · Levels 07–09

Open [the standalone preview](../../frontend/pilot/strategy/index.html) locally. From a clean checkout run `npm run audit:strategy` and `npm run strategy:pilot` in frontend first. The preview lives in ignored pilot output and needs no server. It uses the game renderer and controls with in-memory state. Changing layouts discards the practice run. Replay starts the recorded solution from the beginning.

## First play

Start with **08 B**. Play without replay. Watch for a move toward a gate that takes space another block needs. Try 07 A before its longer comparison 07 C. In 09, see whether you can tell where to park the gray obstacle.

## Automated comparison

The current catalog has seven layouts with three or more goals within two translations across the 30 Level 07–09 variants. No pilot layout has three. None has a goal within one translation of alignment. On 08 the orange, gold and pink shapes are all movable and each starts at least five translations from its gate.

| Layout | Seed | Far goals | Within two | Required retreats | Parking conflicts toward a gate | Winning swipes |
|---|---:|---:|---:|---:|---:|---:|
| 07 A | 106 | 6/7 | 0 | 2 | 4 | 145 |
| 07 B | 133 | 6/7 | 0 | 2 | 5 | 143 |
| 07 C | 4348 | 9/10 | 1 | 2 | 7 | 259 |
| 08 A | 590 | 5/7 | 2 | 3 | 5 | 133 |
| 08 B | 262 | 5/7 | 0 | 4 | 5 | 135 |
| 08 C | 111 | 5/7 | 1 | 3 | 6 | 134 |
| 09 A | 484 | 6/8 | 1 | 1 | 5 | 172 |
| 09 B | 288 | 5/7 | 2 | 3 | 5 | 181 |
| 09 C | 550 | 6/8 | 1 | 1 | 5 | 173 |

Retreats count distinct helpers forced to increase their distance before the first exit. The verifier establishes the only possible first exit. It then explores every non-increasing translation of each helper ignoring other pieces. If even that enlarged set cannot reach a compatible position for the exit, a retreat is necessary. Wall-only detours are excluded.

A conflict means a legal move closer immediately obstructs the demonstrated route. Reversing the parking move restores the state and its winning continuation. Count each ordered pair once per stage. These are possible player decisions. Only human play can establish how many feel meaningful. The longest repeated input is a run on the recorded solution, not proof of a forced run. See frontend/pilot/strategy/evidence.json for individual witnesses and boards.json for replay inputs.

The nine routes pass the existing helper bands through four exits. The median recorded swipe counts changed from 194.5 to 145 on 07, 190.5 to 134 on 08 and 164.5 to 173 on 09. These are different samples of solutions, not minimum lengths or measured player performance.

## Hold for review

07 A and B use shorter bend layouts. C tests a crossing through the center but takes 259 recorded swipes, above the previous maximum of 245. Check whether the extra crossing is worth keeping. 09 also needs feedback on repetition given its higher median. No live layouts were replaced. Physical phone observations and approval are pending before expansion.

To repeat the browser check after generation, run `npx playwright test --config playwright.strategy.config.ts --workers=1` from frontend. Screenshots are saved beside the preview.

