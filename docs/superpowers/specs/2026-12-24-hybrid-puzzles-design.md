# Hybrid puzzle generation for Release 01

24 December 2026 · Design for review · Scope covers all 30 campaign levels

## Player experience

The goal is to give players different puzzles of comparable difficulty without hand-authoring hundreds of boards. The first three levels teach the game. Level 04 begins sustained planning. Preserve static Vercel hosting, local IndexedDB progress, tutorials, exact gate widths and one cell per swipe. Keep chapter names, titles, artwork and mechanics except for the chapter split below. No account, server assignment, live leaderboard, reroll button or endless mode in this project.

A new profile draws Level 01 from a verified starter pool. While the player solves it, a worker tries to prepare Level 02. At each first visit, use the ready verified board or immediately draw from that level's bundled pool. Never wait for search, replace a visible board or change the puzzle on retry. Continue one level ahead through 30. A player returning to Level 01 gets the same board. Different profiles may draw the same layout. Ten equally likely starters give two new profiles a 10% chance of matching. Fifty reduce that to 2%. Offline play cannot guarantee exclusive assignments across players.

## Approaches

- A. Generate pools before publishing. Easy to inspect, fast to load, limited to the shipped collection.
- B. Generate on demand. Greater variety, unpredictable waits and battery use on phones.
- C. Hybrid, selected by the user. Verified pools cover every level. Background generation adds variety when affordable. Both paths use one shared generator and acceptance policy. This costs more testing and requires a reliable fallback.

The following technical choices and numerical thresholds are proposals for review. This design extends [the earlier layout plan](../../../specs/release-01/random-layouts-plan.md) by allowing verified browser generation. Its profile rules apply to both sources.

## How to produce a board

1. Extract a versioned profile per level from the atlas and campaign data. Preserve grid size, available shapes, piece inventory, modifier counts and parameters, wall budget, compatible gate widths, timers and mechanic order. Allow multiple reviewed templates within each profile. Separate level identity from the generated layout.
2. Use a reproducible pseudorandom stream per profile, level, generator version and attempt. Choose a target gate and piece, plan the intended blockers and leave reachable parking spaces. Pack the largest and most restricted pieces first, then fill remaining space. Reject overlaps, impossible gate alignments, sealed pockets and accidental clear lanes. For advanced boards, vary placements along reversible legal moves from a known solution's starting state. Keep the reverse setup and old solution as a candidate route. Never reverse a removal, unlock, thaw or layer change. Check every resulting route forward.
3. Reject cosmetic duplicates by comparing geometry and mechanics under rotations, reflections, renamed pieces and consistent color swaps. Transform axes and gates too. Compare the first-clear piece roles, required blocker relationships and useful parking spaces against accepted variants. Require a changed decision, including in the starter pool. A longer detour or reordered independent moves alone adds no variety.
4. Run the checks below. Record seed, versions, board identity, metrics, accepted route and rejection reason in development reports. Keep retries bounded and count rejections by reason. A shortage of validated layouts blocks pool publication for that profile. Do not loosen checks silently.
5. Build pools ahead of deployment using a repeatable local generation task. Publish checked static board data and a manifest. Keep complete offline replay fixtures and reports outside the browser bundle. Provide one immediately available fallback per level and include all starter choices at startup. Load remaining pool data ahead of use. Existing atlas import must preserve generated artifacts separately. Review bundled variants in the atlas by ID. For browser generation, approve a specific template and profile version after reviewing a reproducible sample on phones, including the easiest and hardest candidates. Each unseen board from that version must still pass all automated checks locally. Limit browser generation to the calibrated variations of that template. A version change requires fresh approval.

## Acceptance and difficulty

Use the existing engine's validate, play, expired and remaining rules in generation and tests. Every winning route must replay from the exact initial state with one legal cell per input, correct removals, all objectives cleared and no expired clock. Use the campaign test cadence of 1.45 seconds per swipe for timed replays. Record remaining fuse and level time. Recheck timed levels on phones. Keep hint search independent. A timeout, memory cap or failed proof means discard the candidate. A winning path proves solvability only.

Measure difficulty as a set of checks. High move counts cannot offset an easy opening.

- For 01–06, use breadth-first search to the first full removal. Include the outward swipe. Search subsets of allowed movers to rule out shortcuts with fewer helpers. A helper is a different piece deliberately moved. Count linked movement once. A layer transition is recorded separately. Check the board after the reference first removal for further setup. For 05, freeze the obstacle and prove the required route is blocked. For 06, inspect the first three removals on the reference route.
- For 07–30, establish each baseline offline before enabling its pool. Record a reference solution, opening depth, mechanic events, meaningful repositioning, helper count, quiet stretches and timed margins. Reject candidates with an easier opening found inside the profile's fixed search horizon. Fully exhaust the defined shallow search or discard. Record deeper properties observed on the route as observations. Avoid claiming global optimality. Where full search is impractical, use constrained templates with local proofs of the intended obstruction and a verified full replay.
- Compare candidate route length to a reviewed baseline from the same search method, initially within 15%. Remove cycles before measuring. Retain the [per-piece travel bands](../../../specs/release-01/swipe-audit.md) as separate checks on relaxed distance and reference travel. Record forced travel separately for links, layers and movable obstacles. Preserve the 15–25 target for Level 30. Calibrate later opening bands and timed margins through playtests before freezing each profile. Do not apply a single linear formula to perceived difficulty.
- Compare easiest and hardest accepted variants with unaided phone playtests. Record completion time, resets, hint requests and where players hesitate. Revise the profile when one variant teaches a different skill or when Level 04 feels like another tutorial. No production analytics required.

## Campaign profiles

Use explicit ranges for the level picker, heading and help text. Replace six-level arithmetic. First Moves covers 01–03, Tight Spaces 04–06, Dependencies 07–12, Layers & Links 13–18, Combinations 19–24 and Finale 25–30. The table describes the decision to test on each verified route. The first six numerical ranges are proposed minimum total swipes to any first exit.

| Level | Grid | Required decision or review check |
| --- | --- | --- |
| 01 First Steps | 6 | 6–7. One helper suffices. No solo exit. Park a blocker and rearrange again after the first clear. |
| 02 Cross Traffic | 6 | 8–9. Require at least two helpers for any first exit and reuse shared space. |
| 03 One Way | 7 | 9–10. Two helpers. Free an axis-restricted crossing. |
| 04 Corner Shop | 7 | 11–13. Two or more helpers. Park away from a gate and arrange another clear afterward. |
| 05 Parking Space | 7 | 12–14. Shift a movable obstacle to free a pocket and reuse it. |
| 06 Split Lane | 7 | 13–16. Reclaim a shared lane with two distinct setups before the third removal. |
| 07 Thin Ice | 7 | Clear a reachable neighbor to thaw a needed piece. |
| 08 Two Below | 8 | Choose an order of clears that frees the frozen lane. |
| 09 Candy Stripe | 8 | Park the obstacle to reach a compatible striped gate. |
| 10 Turn the Key | 8 | Find a key path while its lock blocks the direct approach. |
| 11 Two Systems | 8 | Align an axis-restricted piece around the key route. |
| 12 Second Skin | 8 | Leave room for the inner piece after the outer layer clears. |
| 13 Leave It Be | 8 | Reserve a pocket for the inner piece while moving the obstacle. |
| 14 Double Turn | 8 | Alternate a striped gate approach and a layered return. |
| 15 Together | 8 | Free both linked footprints before the first joint slide. |
| 16 Tandem | 9 | Coordinate linked travel with the key lane. |
| 17 Three Knots | 9 | Move an obstacle and leave room for a linked return. |
| 18 Same Shade | 9 | Distinguish stripe compatibility while sequencing key and thaw events. |
| 19 Long Return | 9 | Reopen a lane for an exposed inner color. |
| 20 Switchback | 9 | Exchange a parking spot between a rock and a linked pair. |
| 21 Delayed Bloom | 9 | Delay a layer change to preserve a useful pocket. |
| 22 Passing Lane | 9 | Clear crossing traffic for a linked traversal. |
| 23 Hold the Center | 10 | Reserve central space for a second layer. |
| 24 Full House | 10 | Combine a linked move, obstacle parking and a layer return. |
| 25 Short Fuse | 10 | Identify a bomb escape before committing to a layer route. |
| 26 Rescue Run | 10 | Park an obstacle to free a linked rescue lane. |
| 27 Gold Rush | 9 | Separate urgent bomb moves from the longer layer route. |
| 28 Two Keys Left | 10 | Sequence key moves and linked clearance around the rescue. |
| 29 Last Link | 10 | Preserve linked space while opening a second layer under time pressure. |
| 30 Grand Finale | 10 | Plan the rescue, links, movable obstacle and layered finish together. |

## Browser, progress and safety

- Use one dedicated generation worker, separate from the hint worker. Begin with a proposed limit of 3 candidates, 2 seconds total wall time and 20,000 visited states per candidate. Stop on the first limit. Cancel on hidden tab, hint, level change, reset or active timed play. For Levels 26–30 use the previous level's pre-timer screen or victory screen for generation. Resume only within the original budget. If the player advances immediately, draw from the verified pool. Never extend the wait or run during a countdown. Avoid retry loops. Disable background generation for profiles that cannot meet measured phone budgets. Never relax validation for a slow device.
- Give the main thread responsibility for selecting and pinning boards. Accept worker results only for the expected profile, level, version and request. Replay the winning route before admission using the same engine in the worker. Ignore stale, late, invalid or crashed responses. Use bundled layouts if workers or storage are unavailable.
- Save a random local campaign seed, level number, source, layout ID, full assigned board snapshot, profile and generator versions, and rules revision. Store one assignment per visited level and at most one pending candidate. Use an atomic IndexedDB transaction so the first assignment wins across tabs. Persist the selected layout before recording moves. When storage fails, retain it for the session and show the existing save warning. No cloud sync.
- Resolve the same snapshot for rendering, undo, hints, restart, replay, tutorial return, completion and untimed resume. Recheck saved moves before replay. Preserve existing timed retry rules. Keep unlocks by level and best scores and runs by exact layout revision. Preserve compatible previously played boards as legacy assignments. Apply existing First Steps and Cross Traffic migrations first. Treat completion, swipe records, a valid checkpoint or a returning profile's last active board as evidence of play. Exclude a fresh default profile. Store the assigned board separately from the single active checkpoint. Unvisited levels get fresh draws. If incompatible, replace only the affected board and its record, retaining unlocks. A full reset discards seed and pending work.
- Test hint legality from initial and intermediate states on untimed levels. Prefer a known continuation on the verified path where available. Retain the bounded solver for deviations. Never move the player automatically or suggest a move from another layout.

## Delivery and acceptance

1. Audit the current 30 boards, routes and save revisions. Keep the tested 01 and 02 benchmarks. Pilot three distinct accepted layouts each for 01–04. Demonstrate fresh draws, the difficulty jump, worker success and forced fallback on a phone before enabling broader live generation. If no profile from 02–04 succeeds within budget, continue generating verified pools offline, investigate worker costs and hold the hybrid rollout until the pilot passes. At least one of 02–04 must generate a new accepted board on a target phone within budget.
2. Grow through 05–12, 13–24 and 25–30. Start with ten generated and verified bundled layouts per number. Consider fifty only if measured repetition and download costs warrant it. Require evidence of successful browser generation per profile before claiming live variety for it. Record profiles that depend on pools.
3. Test deterministic generation, transformed duplicates, corrupt inputs, impossible candidates, deadline boundaries, exhausted budgets, replay legality, one-cell touch, hints, multiple tabs, reload, upgrade, reset, unavailable storage, tutorials and chapter boundaries. Exercise every pool replay and sample fixed browser seeds per profile in continuous tests. Measure generation success, peak memory, input responsiveness and download size against the current static build.
4. Release after every level has verified coverage, timed checks pass, assignments survive reload and the first three levels alone are beginner levels. A worker failure must leave a playable game. Rollback can disable new generation while preserving compatible assigned boards.

Implementation details left to the builder include the random number algorithm, file layout, search optimizations and report formatting. Document calibration results before enabling any profile. No game code is part of this design review.

