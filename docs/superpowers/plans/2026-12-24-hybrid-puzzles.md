# Hybrid Puzzle Generation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give each local campaign varied, verified boards at all 30 levels, with only Levels 01–03 beginner-friendly.

**Architecture:** A shared TypeScript generator and verifier produce static pools and bounded browser candidates. The browser pins the first verified choice per level in IndexedDB. New puzzles never block entry or replace an active game.

**Tech Stack:** Next.js static export on Vercel, React, TypeScript, Web Workers, IndexedDB, Vitest and Playwright.

**Spec:** [Approved hybrid design and 30 profile rows](../specs/2026-12-24-hybrid-puzzles-design.md)

## Global constraints

- Read the installed Next.js static export and worker-related guidance before implementation per AGENTS.md. Preserve the existing engine, tutorials, artwork, timed retry behavior and exact-width gates. One swipe moves one cell.
- No backend, forced rerolls, cross-browser uniqueness promise or generation while a timer runs. A search cutoff is inconclusive. Never serve an unverified candidate.
- Board.L uses 1–30. Only page and existing profile indices use 0–29. Use Board, Piece and Move from app/engine.ts throughout.
- Baseline before edits with `npm.cmd test` (previously 78 tests), `npm.cmd run typecheck` and `npm.cmd run build`. Record bundle sizes. Use the installed browser via CHROMIUM_PATH if required.
- Each task below has a red and green check. Run the named command before and after implementing. Confirm failure for the named behavior and then zero failures. Save a scoped commit after each green task if Git is available. This workspace currently has no Git repository.

## Review focus

1. A layer peels without removing a piece. Keep searching for the first full removal (T2).
2. A worker returns after reset or a quick level switch. Keep the new profile untouched (T7).
3. Two tabs first enter the same level together. Both must show the same assignment (T5).
4. An upgrade changes a board that has a checkpoint. Keep unrelated records and unlocks (T5).
5. A player immediately starts a timed level. Stop generation and use an available board without delaying the clock (T7).

## File boundaries

Keep legacy boards and routes as immutable inputs. Place generation logic in app/puzzles, isolated from React and browser storage. Use scripts for offline publication, app/save.ts for transactions and app/page.tsx for selection. Keep offline solution data under tests and reports under specs/release-01. Each task lists the files it owns.

### Task 1 — Profile rules and the beginner boundary

**Files:** Create app/puzzles/profiles.ts and tests/profiles.test.ts. Modify app/page.tsx, package.json and specs/release-01/campaign.md.

**Interfaces:** `profile(L: number): ProfileRules` returns level, chapter, help, version, opening band, minimum helpers, decision check and calibration status. `chapters` holds inclusive ranges and display names. Use the approved table for every decision check.

- [ ] Write “three beginner levels” with `expect(chapters.map(c => [c.first,c.last])).toEqual([[1,3],[4,6],[7,12],[13,18],[19,24],[25,30]])`. Assert 30 unique entries. Use tests/release.spec.ts for the picker and heading checks in T6. Verify 03 uses First Moves and 04 uses Tight Spaces in both heading and picker.
- [ ] Run `npx.cmd vitest run tests/profiles.test.ts` and confirm missing rules.
- [ ] Define opening bands 6–7, 8–9, 9–10, 11–13, 12–14 and 13–16 for 01–06. Use the current audit formula for inclusive relaxed-distance and reference travel bands, excluding rocks. Set minimum helper counts 1, 2, 2 and 2 for 01–04. Require one-helper feasibility on 01. For 05–06 require the specific obstacle and lane checks in T2. Mark 07–30 uncalibrated until T9.
- [ ] Replace both index divisions and the picker’s six-item slices with range lookup. Keep titles and help appropriate to each group. Update campaign notes. Expand npm test to run all tests/*.test.ts through Vitest without collecting Playwright specs.
- [ ] Run `npm.cmd test` and verify both profile and existing engine suites pass.

### Task 2 — Shared route and difficulty verifier

**Files:** Create app/puzzles/verify.ts and tests/verify.test.ts. Refactor tests/engine.test.ts to share lowerBound and firstExit without losing regression assertions.

**Interfaces:** Consume T1 rules. Define `Candidate = {board: Board, route: Move[], seed: number}`, `Budget = {maxStates: number, deadline: number}`. Export `verify(c: Candidate, rules: ProfileRules, budget: Budget): Verdict`. Verdict carries either verified metrics or a rejection reason including incomplete search.

- [ ] Write “known openings” with `expect(openings).toEqual([7,8])` on the existing 01 and 02 fixtures. Test solo and pair shortcuts, illegal moves, non-unit swipes, malformed gates, incomplete routes, a layer peel, a linked removal, a bomb exactly at expiry and a one-state budget. Assert the last yields `inconclusive`.
- [ ] Run `npx.cmd vitest run tests/verify.test.ts` and confirm missing verifier.
- [ ] Validate template inventory and geometry. Replay via play at 1,450 ms per swipe, check expired and remaining, and record fuse and level margins. Count full removals by remaining before and after. Strip repeated-state cycles before measuring. Include lock, ice, link and layer state in state keys.
- [ ] Search breadth-first for earliest removal on 01–06. Exhaust smaller mover subsets to rule out shortcuts. For 01–02 reject a solo next exit after the reference opening. Check axis use on 03 and a move away from goal plus another setup on 04. On 05 exhaust the frozen-obstacle search for a win. On 06 check two distinct lane rearrangements before removal three. Reject interrupted proofs.
- [ ] Enforce the swipe audit bands and the initial ±15% route tolerance against reviewed baselines. For 07–30 require a calibrated search horizon, exhaust the forbidden shallow depths and check the profile’s mechanic events against the replay. Distinguish route observations from proven minima.
- [ ] Run `npm.cmd test` and confirm the old 30 routes still replay. New profile compliance is a separate assertion from legacy solvability.

### Task 3 — Deterministic candidate generation

**Files:** Create app/puzzles/generate.ts, app/puzzles/identity.ts and tests/generate.test.ts.

**Interfaces:** Consume T1–2. Export `generate(template: Candidate, rules: ProfileRules, seed: number, budget: Budget): Candidate | null` for one attempt and `identity(b: Board): string` for canonical geometry.

- [ ] Write “repeatable attempts” using a fixed seed and ample budget. Assert identical candidate data, unchanged input, and `expect(identity(rotated)).toBe(identity(original))`. Include reflections, color swaps, renamed pieces, transformed axes, shifted gates and differing stripe permissions.
- [ ] Run `npx.cmd vitest run tests/generate.test.ts` and confirm missing generator.
- [ ] Use a seeded integer stream per campaign seed, level, version and attempt. Plan a gate, blockers and parking pocket. Pack constrained shapes first with bounded backtracking. Find a route with bounded search, rejecting missing solutions. For advanced boards support reversible pre-moves with inverse route followed by the known solution. Reject changes to modifier state or removals during setup.
- [ ] Canonicalize all eight square symmetries with normalized colors and IDs. Identify decision differences by blocker roles and usable parking cells in normalized coordinates. Reject equivalent solutions with only independent moves reordered. Admit only T2 passes.
- [ ] Run `npm.cmd test` and confirm a fixed seed corpus yields distinct accepted boards and reproducible rejection reasons.

### Task 4 — Automatic pilot pools and review atlas

**Files:** Create scripts/pools.ts, app/puzzles/catalog.ts, tests/pools.test.ts and a Vitest generation config in vitest.pools.config.ts. Modify package.json and specs/release-01/level-atlas.html. Generate app/puzzles/starters.json, public/puzzles/{L}.json, tests/fixtures/pool-routes.json and specs/release-01/pool-report.md.

**Interfaces:** Consume T1–3. `buildPools(levels: number[], count: number, seed: number): void` runs offline through a separate Vitest task. `pick(L: number, seed: number): Layout` synchronously selects from verified available data. Layout carries board, ID, source, versions and seed.

- [ ] Write “pilot coverage” with `expect(counts).toEqual([3,3,3,3])`. Assert all 12 routes replay, IDs are distinct, no decision duplicates occur within a level, and 03 and 04 have disjoint opening bands.
- [ ] Run `npx.cmd vitest run tests/pools.test.ts` and confirm missing output.
- [ ] Add `npm.cmd run pools:pilot` for 01–04 and `npm.cmd run pools:release` for 01–30. Use deterministic attempt order and a finite attempt cap. Stage files, fail on shortages and preserve prior good output. Keep scripts/import.mjs independent of generated data.
- [ ] Bundle every Level 01 choice and one verified fallback per other level. Prefetch additional pools. Reject corrupt or mismatched versions. Keep unconverted levels on legacy boards during the pilot. Add atlas selection by ID with replay and report seed, metrics, acceptance rates and rejection counts.
- [ ] Run the pilot command twice. Compare output IDs and routes, then run `npm.cmd test`. Inspect all 12 atlas replays before enabling the pilot.

### Task 5 — Stable assignments and save migration

**Files:** Modify app/save.ts. Create app/puzzles/assign.ts, tests/assign.test.ts and tests/assign.spec.ts.

**Interfaces:** Consume T4 Layout. Export `assign(L: number, proposed: Layout, campaignSeed: number): Promise<Layout>`. Store campaign seed, assigned snapshots keyed by level, rules revision and at most one pending selection. Keep existing unlocks independent of layout-specific scores and checkpoints.

- [ ] Write “first writer wins” using two Playwright tabs sharing a profile with distinct proposed IDs. Assert `expect(tabB.id).toBe(tabA.id)` after reload. Test fresh profiles, old revision flags, a corrupt snapshot, a retired layout and unavailable storage.
- [ ] Run `npx.cmd vitest run tests/assign.test.ts` and confirm migration assertions fail.
- [ ] Apply existing 01/02 migrations before pinning legacy boards for completed levels, saved scores, valid checkpoints and the last active returning level. Skip a fresh default profile. Retire only incompatible snapshots, runs and scores. Check moves against the pinned board before resume.
- [ ] Read and pin the first assignment in one IndexedDB readwrite transaction. Merge without overwriting newer assignments. Reject stale campaign seeds after reset. Keep a session map and the existing warning on storage failure.
- [ ] Run `npm.cmd test` for migration. Run the two-tab integration test with T6 once selection is wired.

### Task 6 — Campaign selection, hints and replay

**Files:** Modify app/page.tsx, app/hints.worker.ts, tests/input.spec.ts, tests/release.spec.ts and tests/campaign.spec.ts.

**Interfaces:** Consume T4 pick and T5 assign. Define `openLevel(index: number): Promise<void>` in page.tsx for load, selection and advancement. Send the resolved board and current pieces to hints with a request identity.

- [ ] Write “same assignment through reload, retry and tutorial” asserting `expect(after.id).toBe(before.id)` and restored move count. Test controlled fresh seeds, including a legitimate repeat. Assert each displayed hint is legal in the current state.
- [ ] Build and run `npx.cmd playwright test tests/assign.spec.ts tests/input.spec.ts tests/release.spec.ts --workers=1`. Confirm selection still uses legacy levels before wiring.
- [ ] Resolve once before enabling input. Use the pinned snapshot for rendering, moves, undo, resume, restart, hints, win and timed retry. Guard stale async opens. Prefer available verified continuations on matching paths and retain the bounded solver for deviations. Ignore hint responses after a move or board change.
- [ ] Update deterministic browser fixtures to seed exact assignments and choose matching routes by ID. Keep legacy migration fixtures separate. Verify chapter headings, help and picker at 03 → 04 and 04 → 05.
- [ ] Run `npm.cmd run build` and repeat the three Playwright suites. Expect passing touch, save, chapter and tutorial checks.

### Task 7 — Bounded background generation

**Files:** Create app/generation.worker.ts, app/puzzles/schedule.ts and tests/schedule.test.ts. Modify app/page.tsx, app/puzzles/catalog.ts and tests/input.spec.ts.

**Interfaces:** Consume T1–6. `prepareNext(L: number, campaignSeed: number): () => void` targets the next unassigned level immediately following L. Return cancellation. Tag requests with seed, target, profile version, generator version and request ID.

- [ ] Write “late candidate cannot replace assignment” and “deadline fallback”. With fake time assert `expect(attempts).toBeLessThanOrEqual(3)`, zero accepted stale replies and no work after 2,000 ms. Test crashes, unavailable workers, hint interruption, hidden tab, reset, quick advancement, active countdown and Level 30.
- [ ] Run `npx.cmd vitest run tests/schedule.test.ts` and confirm absent scheduler.
- [ ] Add a build-time NEXT_PUBLIC_LIVE_PUZZLES flag, disabled until pilot approval except on the pilot test build. Start one dedicated worker only for calibrated templates. Lazy-load only the approved template and its necessary reference route for reversible attempts. Keep complete offline fixture collections out of client bundles. Verify every new candidate inside the worker. Cap at 20,000 visited states per attempt across search phases, three attempts and 2 seconds total. Terminate on the first exhausted overall limit.
- [ ] Cancel for every tested interruption. Allow pre-timer and victory windows for targets 26–30 within the original budget. Keep one verified pending result. On first visit atomically pin it or draw a fallback. Discard malformed or stale messages. Keep pinned layouts when disabling the worker.
- [ ] Run `npm.cmd test`, rebuild and run `npx.cmd playwright test tests/input.spec.ts --workers=1`. Demonstrate accepted generation, forced fallback and immediate timed start without waiting for search.

### Task 8 — Pilot decision on a phone

**Files:** Create specs/release-01/hybrid-playtest.md and tests/pilot.spec.ts. Update app/puzzles/profiles.ts and specs/release-01/pool-report.md.

**Interfaces:** Consume T4 IDs and T7 outcomes. Record layout ID, source, device, opening depth, helpers, completion time, hints, resets, generation duration, peak memory and input responsiveness.

- [ ] Write “pilot evidence” asserting `expect(approvedLiveLevels.some(L => L >= 2 && L <= 4)).toBe(true)`. Run `npx.cmd playwright test tests/pilot.spec.ts` and confirm missing evidence before approval.
- [ ] Compare the easiest and hardest pilot layouts on a real phone. Observe unaided play at the 03 → 04 transition. Record perceived difficulty separately from the move counts. Compare input responsiveness and download size to the baseline. Record phone results separately from browser emulation.
- [ ] Require a new verified worker candidate for at least one of 02–04 on the target phone within budget. Force a timeout and verify instant fallback. If the pilot fails, continue offline pools, keep live rollout disabled and investigate measured costs.
- [ ] Enable only reviewed profile and template versions. Rebuild and repeat the pilot test. Require both recorded phone evidence and passing browser checks.

### Task 9 — Calibrate and expand through 30

**Files:** Modify app/puzzles/profiles.ts, scripts/pools.ts, tests/pools.test.ts, specs/release-01/swipe-audit.md, specs/release-01/campaign.md and T4 outputs. Record playtests in T8's report.

**Interfaces:** Consume T1–8. Store per-level reference length, forbidden opening depths, permitted mechanic sequences, timed margin bounds, template version and live eligibility.

- [ ] Add “release coverage” asserting `expect(counts).toEqual(Array(30).fill(10))` in the release validation command. Run `npm.cmd run pools:release` against pilot settings and confirm it refuses uncalibrated profiles.
- [ ] Expand 01–04 to ten variants. Validate 05–12 with mandatory obstacle, two lane setups, thaw, stripe, key, axis and layer checks from the approved rows. Record passing replay IDs for each decision.
- [ ] Validate 13–24 with linked footprints, return paths, obstacle parking and shared space as specified per row. Reject a template if a shortcut bypasses its intended decision.
- [ ] Validate 25–30 with the original clocks and fuses. Check expiry immediately before, at and after deadlines. Playtest the smallest rescue margins. Keep Level 30 per-piece travel at 15–25.
- [ ] For each wave compare reference and generated openings, set explicit numeric bounds from measured playtests, then rerun verification. Require fixed-seed samples per profile and every offline replay. Run the same phone comparison for the easiest and hardest variants of each new profile. Publish live eligibility only with measured success. Pool-only profiles remain playable.
- [ ] Run `npm.cmd run pools:release` and require 300 verified layouts, ten per level, with reproducible IDs. Report fallback-only levels and unresolved failures. Defer expansion to 50 per level until repetition and download measurements justify it.

### Task 10 — Release regression and rollback

**Files:** Modify tests/campaign.spec.ts, tests/release.spec.ts and README.md. Use NEXT_PUBLIC_LIVE_PUZZLES from T7 as the scheduler enable flag and T9 manifest.

**Interfaces:** Consume the published catalog, verified fixture routes and pinned snapshots.

- [ ] Write “disable generation mid-campaign” asserting `expect(reloaded.id).toBe(pinned.id)` and that a fresh next level resolves from the pool. Run `npx.cmd playwright test tests/release.spec.ts` to expose missing rollback coverage.
- [ ] Document how to disable new worker requests and publish the previous compatible catalog. Test a missing pool file and unavailable worker together. Preserve current boards, unlock history and compatible scores.
- [ ] Run `npm.cmd test`, `npm.cmd run typecheck` and `npm.cmd run build`. Require zero failures and a successful static export.
- [ ] Run `npx.cmd playwright test --workers=1` against the export. Verify all 30 levels via a seeded campaign, all fallback paths, cold start, reload and timed retries. Compare release measurements to baseline before recommending publication. Deployment is outside this plan.


