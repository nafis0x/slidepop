# Strategic puzzle progression implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Track progress with checkboxes.

**Goal** — Give players reasons to choose where to park pieces, when to give up progress and which route to open, starting with Levels 07–09.

**Architecture** — Evaluate the geometry, then test specific choices with the one-cell engine. Generate offline into a separate preview. Keep the current catalog playable until the pilot demonstrates better decisions without excessive swiping.

**Tech stack** — Existing TypeScript engine, Next.js static export, Vitest and Playwright.

**Spec** — [Release 01 difficulty rules](../../../specs/release-01/puzzle-difficulty-plan.md) and [current results](../../../specs/release-01/sustained-results.md). All file paths below are relative to frontend/ unless explicitly marked. Run commands there.

## Pilot status

[Results and review instructions](../../../specs/release-01/strategy-results.md). The preview is ready for playtesting. The checklist below records the original plan. The retreat proof uses a relaxed reachability check. Parking conflicts are observable alternatives awaiting player evaluation. Tasks 4 and 5 remain gated on feedback.

## Global constraints

- Freeze Levels 01–06 byte for byte, including IDs, hints, routes, starters and live generation templates. Keep all 30 live levels unchanged during the pilot.
- Preserve 6×6 to 8×8 grids, pieces within 3×3, exact-width gates on all four sides, one-cell swipes, existing mechanics, tutorials, audio and visual styling. Keep the final quarter as the payoff.
- Preserve helper bands, full winning replays, valid timers and the current opening limits. The pilot requires 4–5, 3–4, 3–4 and 2–3 helpers at successive exits and 13–25 opening swipes. Keep the existing proof against shortcuts.
- No new switches, backend, scoring system or production deployment in this change. Read AGENTS.md and the installed Next.js guides before implementation.

## Baseline and design targets

The highlighted Level 08 pieces appear close even when other pieces block them. Measure visible distance as the fewest grid translations to align the whole shape with its matching gate, ignoring walls and pieces. Exclude the outward swipe. Add the distance to the edge and the sideways offset needed to align the footprint. Count each goal once, using its outer color. Exclude rocks. Report ice and lock status separately.

| Current ten layouts per level | More than one goal within one translation | At least 60% far | Pass both initial screens | Recorded winning swipes |
|---|---:|---:|---:|---:|
| 07 | 1 | 10 | 9 | 150–245 |
| 08 | 1 | 7 | 6 | 136–254 |
| 09 | 1 | 8 | 8 | 149–193 |

A far goal needs at least half the board width in translations, rounded up. Already 23 of 30 boards pass both screens. Add a separate check for clusters within **two** translations. Reject three or more such goals in the pilot, including the pattern in the screenshot. Report distances by piece. The screenshot alone does not identify a saved layout ID.

| Proposed tuning targets | Far goals | Maximum within one | Contested spaces | Forced retreats | Meaningful decisions |
|---|---:|---:|---:|---:|---:|
| 07–12 | 60% | 1 | 2 | 1 | 3 |
| 13–18 | 70% | 1 | 3 | 2 | 5 |
| 19–24 | 75% | 0 | 4 | 3 | 7 |
| 25–30 | 80% | 0 | 4 | 4 | 9 |

Treat these as experiments. Promote only thresholds supported by solvable examples and phone observations. Log conflicts by seed and rule. Never pad a route to meet a target.

## Review focus

1. A nearby frozen piece looks nearly solved even though it cannot move.
2. Two paths overlap visually but never compete for the same space.
3. A reference route retreats while an alternative avoids it.
4. A long chain of forced swipes inflates the decision count.
5. A partial catalog update resets unaffected saves or leaves stale hints.

## Task 1 — Reproduce the problem

Files — create src/game/puzzles/strategy.ts, scripts/audit-strategy.ts and tests/strategy.test.ts. Update package.json and vitest.audit.config.mts.

- [ ] Write failing tests for alignment on each edge, rotated elbows, an ice block, a rock and a seven-goal layout with three nearby matches. Verify the screenshot pattern fails even when no piece can exit alone.
- [ ] Implement visibleDistance(board, piece) and screenLayout(board). Return per-piece distances, near counts, far fraction and reasons. Test boundaries at one and two translations.
- [ ] Run npx vitest run tests/strategy.test.ts and npm run audit:strategy. Reproduce the table, add the two-translation counts and retain the nearest matching Level 08 layout as a regression fixture. Save a baseline of IDs and file hashes before generation.

## Task 2 — Verify decisions

Files — extend src/game/puzzles/strategy.ts, scripts/audit-strategy.ts and tests/strategy.test.ts. Reuse game/engine.ts, puzzles/stages.ts and puzzles/branches.ts under src/.

- [ ] Test an incidental crossing, an optional detour, repeated swipes on one helper and a bad parking move that can be recovered. Run the tests before implementing the checks.
- [ ] Implement analyzeChoices(candidate, budget). Store the starting state, move offset, alternative inputs, consequence and a winning continuation for each claimed decision. Include layer, ice, lock, links and remaining time in search state. Deduplicate equivalent states.
- [ ] Count a contested space only when parking one piece there blocks a needed approach and the engine confirms a different parking choice keeps it open. Count connected cells in the same pocket once.
- [ ] Check a forced retreat by searching for a winning continuation with distance-increasing moves for the nominated piece forbidden. Require a winning witness with the retreat and exhaustive failure without it. Count distinct pieces once. Record a cutoff as unknown. Distinguish a wall-forced detour from making room for another piece.
- [ ] Count a decision when two legal choices produce materially different access to a gate, key or shared pocket. Require two continuations showing the difference and a recovery for a poor choice. Collapse repeated translations, immediate reversals and equivalent move orders. Report demonstrated decisions as a lower bound.
- [ ] Keep existing certification for mandatory helpers. If allowing multiple removal orders later, prove every viable successor through exit four before relaxing the single-target check. The pilot can offer different parking choices for the same next exit.

## Task 3 — Build a separate playable pilot

Files — create scripts/strategy-pilot.ts, tests/strategy-pilot.test.ts and tests/strategy-pilot.spec.ts. Update scripts/tracks.ts, scripts/pools.ts, scripts/pools.build.ts and package.json.

- [ ] Test that pilot writes stay under pilot/strategy/ and leave existing production files and the older pilot intact. Use an explicit output path. The existing pools:stages:pilot samples different levels.
- [ ] Implement three distinct layout families. Vary wall placement and usable space before placing gates. Reject rotated, reflected, recolored and equivalent decision sequences. Retain reproducible seeds.
- [ ] **07 — Crossroads.** Two routes share a central pocket. A player must move a nearer block aside and use the pocket again after the second clear. Ice thawing should visibly open a route.
- [ ] **08 — Two Below.** Separate the orange, yellow and pink starts from their gates. Use a narrow passage between two chambers. Test that moving one piece closer too soon occupies the passage. Provide a recoverable alternative and a fresh choice after exit two.
- [ ] **09 — Twin chambers.** Exchange pieces between sides using a movable obstacle and a striped destination. Parking the obstacle in the obvious spot should complicate the next route. Keep another spot available.
- [ ] Run npm run strategy:pilot for one board per level, then three each. Export a local preview using the existing game renderer and controls with isolated test storage. Show the seed and offer reset and replay. Verify all nine routes and screenshots at phone width with Playwright.

## Task 4 — Decide whether to expand

Files — update repository specs/release-01/hybrid-playtest.md and add specs/release-01/strategy-results.md.

- [ ] Compare each prototype with a current board from the same level using unaided phone play. Alternate which version is played first. Record solve time, swipes, forced runs, hints, resets, parking mistakes and what players decided before exits three and four.
- [ ] Prefer boards where players can explain a discovery and recover from a mistake. Flag increased median swipe counts or longer forced runs. Compare equivalent solver routes and actual player runs separately. Reject changes that only add work.
- [ ] Review all nine previews with the user before replacing any live layout. If the pilot fails, keep the original campaign and revise the responsible generator rule.

## Task 5 — Roll out approved changes

Files — scripts/pools.ts, scripts/compact-seeds.json, src/game/puzzles/assign.ts, tests/pools.test.ts, tests/assign.test.ts and tests/pilot.spec.ts. Regenerate associated assets, reports and atlas together.

- [ ] Expand in waves of 07–12, 13–18, 19–24 and 25–30. Add open centers, island obstacles, compact spirals and traffic jams. Use existing keys, layers, links and rescue clocks. Evaluate new switches separately.
- [ ] Generate ten verified layouts for each changed level. Recheck all 240 changed layouts, then merge with the 60 frozen layouts. Compare frozen file hashes and IDs. Avoid a global layout version bump. Preserve matching saves, unlocks and best scores. Retire only replaced assignments and their incompatible records.
- [ ] Run npm test, npm run typecheck, npm run audit:stages, npm run audit:strategy and npm run build. Run npx playwright test tests/assign.spec.ts tests/input.spec.ts tests/release.spec.ts tests/pilot.spec.ts --workers=1 against the fresh export.
- [ ] Require 300 winning routes, correct hints, no unresolved mandatory checks, working offline fallback and full browser completion. Archive the prior catalog as one rollback set. Keep deployment separate.
