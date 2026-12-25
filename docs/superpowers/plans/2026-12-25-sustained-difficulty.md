# Sustained puzzle difficulty implementation plan

> **For agentic workers:** Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task by task. Track work with the checkboxes below.

**Goal** — Require genuine blocking decisions through the third and fourth exits across the 30-level campaign, then reward the player with a short sequence of easy clears.

**Architecture** — A shared stage evaluator measures the easiest available removal from a given position. The offline generator builds and checks a sequence of dependent decisions. The browser uses the same checks within its budget and falls back to a verified board if proof is incomplete.

**Tech stack** — Existing TypeScript engine, Vitest, Playwright, IndexedDB, Web Workers and Next.js static export.

**Spec** — [Current difficulty rules](../../../specs/release-01/puzzle-difficulty-plan.md) take priority over the [previous generator plan](2026-12-24-hybrid-puzzles.md).

## Revision 2 implementation status

All 30 levels have ten generated and replayed layouts each. See the [results](../../../specs/release-01/sustained-results.md) and [method](../../../specs/release-01/puzzle-difficulty-plan.md). The ordered-piece proof supersedes the proposed general search and branch enumeration in tasks 3 and 4. The offline generator lives in scripts/tracks.ts. Browser generation remains an opt-in pilot. Physical device testing and reconstruction of the exact player input history in the Thin Ice screenshot remain open. The archived fixture reproduces a curved solo shortcut on the earlier board.

## Baseline measured on 25 December 2026

A read-only scan used the gameplay engine on all ten bundled boards per level. At the start and immediately after each of the first three full removals on the stored winning replay, it searched all reachable positions of each single unlinked, movable goal piece, including turns and layer changes. Counts show boards on which **at least one piece could exit alone**. A lower number is better.

| Level | First exit | Second exit | Third exit | Fourth exit |
| --- | ---: | ---: | ---: | ---: |
| 01 | 0/10 | 0/10 | 9/10 | 10/10 |
| 02 | 0/10 | 0/10 | 5/10 | 7/10 |
| 03 | 0/10 | 0/10 | 9/10 | 9/10 |
| 04 | 0/10 | 0/10 | 7/10 | 8/10 |
| 07 | 2/10 | 10/10 | 10/10 | 10/10 |
| 15 | 7/10 | 10/10 | 10/10 | 10/10 |
| 30 | 10/10 | 10/10 | 10/10 | 10/10 |
| All layouts | 195/300 | 250/300 | 290/300 | 294/300 |

These are lower bounds on available solo shortcuts. The scan followed one replay to reach each checkpoint, skipped linked movers and ignored time pressure. It did not prove that each alternative can finish the level or distinguish earned advance preparation. The saved openings themselves use only two helpers on 8 of 10 Level 02 boards and 6 of 10 Level 03 boards. Those routes alone disprove a three-helper minimum there.

## Global constraints

- Keep one cell per swipe, exact-width gates, all existing mechanics, optional tutorials and local browser play. Only 01–03 are beginner levels. Read installed Next.js guidance per AGENTS.md before code changes.
- A stage ends when remaining goal pieces decrease. Reset helper accounting after each removal. An exposed inner layer is still in play. Never reward repeated swipes on one helper as extra helpers.
- Use the easiest viable next exit. Count distinct independently moved helpers, excluding the exiting piece. Linked motion is one control choice. Count a movable obstacle only when it is actually needed.
- Keep opening swipe targets 6–7, 8–9, 9–10, 11–13, 12–14 and 13–16 for 01–06. Track minimum helpers independently. Never add unrelated swipes to hit a target.
- Keep existing pools playable during development. Work in separate candidate output until all replacement layouts pass. Incomplete proof means hold for review. No silent target reductions or production deployment.

## Target matrix

The user specified the first three opening bands. The other numbers are proposed feasibility targets. Each cell refers to the minimum number of helpers before the next exit from that checkpoint.

| Levels | First | Second | Third | Fourth |
| --- | ---: | ---: | ---: | ---: |
| 01 | 1–2 | 1–2 | 1 | 1 |
| 02 | 3–4 | 3–4 | 2–3 | 1–2 |
| 03 | 3–4 | 3–4 | 2–3 | 2–3 |
| 04–06 | 3–4 | 3–4 | 3 | 2–3 |
| 07–12 | 4–5 | 3–4 | 3–4 | 2–3 |
| 13–18 | 4–5 | 4–5 | 3–4 | 3 |
| 19–24 | 5–6 | 4–5 | 4 | 3–4 |
| 25–30 | 5–7 | 5–6 | 4–5 | 3–4 |

From exit five, require at least one fresh helper until only the last quarter of the original goal pieces remain, rounded up. On a six-piece board, exits five and six are the payoff. A stage with fewer available controls than required fails feasibility. Count unlocked controls again after each removal.

## Review focus

1. A piece turns twice and escapes independently. Search bends as well as straight lanes.
2. An easy third exit appears only after a different second removal. Test alternate orders.
3. The player prepares a future clear before the preceding removal. Track work across stages without double counting.
4. Ice, links or inner layers inflate apparent difficulty. Count real control choices.
5. An existing browser resumes an obsolete easy board. Check saved layouts against the approved difficulty revision.

## Execution sequence

For every task, run the named test before implementation and confirm the intended failure. Repeat afterward and require a passing result. Keep reproducible failing seeds and replay IDs. Commit each passing task where Git is available.

### 1. Make the baseline repeatable

Files — scripts/audit-stages.ts, tests/stages.test.ts, package.json, specs/release-01/stage-audit.md.

- [x] Add a frozen fixture from the current Level 07 pool with its ID, initial board, winning route and the first curved solo route. Keep old data separate from future regenerated pools.
- [x] Test “stage boundaries” with a peel and a true removal. Assert that only the latter advances the stage. Test the curved solo route with an expected count of zero helpers.
- [x] Register audit:stages and implement replayStages with play and remaining. Store the pre-stage pieces, input offset and removal order. Derive elapsed time at 1,450 ms per swipe. Audit every stage through the last exit.
- [ ] Run npm run audit:stages against the unchanged pools. Reproduce the table using the same scan mode. Separately report linked and timed results. Save one reproducible counterexample per failed stage.

### 2. Encode the curve and check feasibility

Files — app/puzzles/profiles.ts, tests/profiles.test.ts.

- [x] Add helperBand(L: number, removed: number, initial: number) returning a minimum and maximum, or null for the payoff. Keep the matrix in one place and derive the compatibility helpers field from the opening band.
- [x] Check the Level 02 opening, fourth exit and payoff. Run the profile and per-layout tests through every chapter.
- [x] Reject impossible bounds before generating. For example, a Level 02 target piece needing six swipes plus four different helpers cannot finish in nine. Search other feasible openings before declaring a profile infeasible.
- [ ] Run npx vitest run tests/profiles.test.ts. Record conflicts by level, stage, available controls and limiting rule.

### 3. Prove required helpers per exit

Files — app/puzzles/stages.ts, app/puzzles/verify.ts, app/puzzles/space.ts, tests/stages.test.ts.

- [ ] Define measureStage(board: Board, stage: Stage, budget: Budget): StageVerdict. Return proven, rejected or inconclusive with minimum helpers, shortest swipe count, target ID, helper IDs, witness moves and search cost. Never record a cutoff as a minimum.
- [ ] Search using actual engine transitions. Include positions, locks, ice, layers, link groups and moved-control set in each state. For timed stages retain the earliest elapsed time for equivalent states. Use the faster translation search only where engine parity is tested.
- [ ] Explore smaller helper sets first for each possible target. A two-helper shortcut rejects a three-helper opening even if another route uses four. Independently search minimum swipes. Verify a winning continuation for accepted witnesses. Separate dead-end escapes and unresolved continuations from proven shortcuts.
- [ ] Test “target alone around two corners”, “same helper moves three times”, “forced partner”, “neutral obstacle”, “layer peel”, “unlocked key lane”, “expired bomb” and “one-state budget”. Cross-check small boards against exhaustive enumeration. Run npx vitest run tests/stages.test.ts tests/verify.test.ts.

### 4. Check alternate play and sustained engagement

Files — app/puzzles/branches.ts, tests/branches.test.ts, scripts/audit-stages.ts.

- [x] Check all alternate parking positions through exit four using ordered intervals. Reject possible alternate target orders. See the method above.
- [ ] Build a regression where the main route passes but an alternate second removal exposes a free third exit. Require the audit to return that exact counterexample.
- [ ] If early preparation made a later exit free, replay without the preparatory moves. Flag an earned sequence separately when removing that work destroys the opportunity. Hold ambiguous cases for review. Do not give the same action credit for two stages.
- [x] Check every later reference checkpoint until the payoff. Record coverage and unfinished branches. Where exhaustive proof exceeds budget, use smaller constrained templates or leave the layout unapproved. Run npx vitest run tests/branches.test.ts.

### 5. Generate interlocking sequences and pilot them

Files — app/puzzles/pack.ts, app/puzzles/generate.ts, scripts/templates.json, scripts/pools.ts, tests/generate.test.ts.

- [ ] Plan the third and fourth decisions before placing the opening blockers. Reserve a shared pocket that must be reused, then construct the first two gate approaches around it. Record a plausible wrong parking move and recovery.
- [x] Reject potential solo and cheap exits using the same ordered intervals and compare normalized decision sequences as well as layout geometry.
- [ ] Pilot 01, 02, 03, 04, 07, 15 and 30 in that order. Start with one passing candidate each, then three per level. For 07 check the reported purple route around the corner and whether ice changes the order. For 15 check linked motion. For 30 solve untimed first and then verify both deadlines.
- [x] Register pools:stages:pilot in package.json. Run npm run pools:stages:pilot and npx vitest run tests/generate.test.ts. Require a stage report per candidate. Report infeasible targets, timeouts and the closest measured alternatives before broad rollout.

### 6. Apply one approval policy across all 300 boards

Files — scripts/pools.build.ts, scripts/pools.ts, app/generation.worker.ts, app/puzzles/schedule.ts, tests/pools.test.ts, tests/worker.test.ts.

- [x] Extend in waves 01–06, 07–12, 13–18, 19–24 and 25–30. Register pools:stages in package.json and run npm run pools:stages for the full catalog. Require ten distinct passing layouts per number before publishing the staged manifest.
- [x] Require the same approval rules for browser draws. Keep three attempts, 20,000 visited states per attempt and two seconds total. If full proof cannot fit, keep that profile pool-only. Never present a partially checked candidate.
- [x] Run npm test and npm run audit:stages. Require 300 full winning replays, no unresolved mandatory stage proofs, no unapproved shortcuts and no mismatched hints. Export per-stage evidence alongside the atlas. Preserve the previous catalog on failure.

### 7. Migrate saves and verify release readiness

Files — app/puzzles/model.ts, app/puzzles/assign.ts, app/save.ts, tests/assign.spec.ts, tests/pilot.spec.ts, specs/release-01/hybrid-playtest.md.

- [x] Bind approved layouts, hints, scores and checkpoints to the difficulty revision. Replace retired assignments on load. Preserve completed levels, unlocks and matching current records. Test a second tab trying to restore the retired layout.
- [x] Run npm run typecheck, npm run build and npx playwright test tests/assign.spec.ts tests/pilot.spec.ts --workers=1. Verify fresh, returning and offline profiles and an entire campaign.
- [ ] Observe unaided phone play on the easiest and hardest candidates from each level. Record solve time, stalls, hints, resets and what the player decided on exits three and four. Require an observable difficulty increase at 04 and a satisfying finish. Keep release approval separate from automated replay success.

