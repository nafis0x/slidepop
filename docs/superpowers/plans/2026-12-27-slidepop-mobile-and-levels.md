# Slidepop mobile play and level refinement implementation plan

**Goal** — Make the opening six levels teach useful moves, add fixed obstacles to the later puzzles, and make first launch and swiping feel stable on phones.

**Status** — Proposal only, 27 December 2026. No implementation or publication authorized by this plan. Use the executing-plans workflow if implementation is requested. Complete the small pilots before expanding the catalog.

**Architecture** — Keep the existing Next.js static frontend, React screen, Phaser canvas, Web Audio, one-cell engine, offline generators and IndexedDB. Change layout data and validation for the puzzles. Keep presentation and performance changes independent of level generation.

**Scope** — The seven playtest comments are the brief. Use the current campaign in `frontend/public/puzzles`, the approved Layout A fixture and the existing [difficulty plan](../../../specs/release-01/puzzle-difficulty-plan.md) as baselines. Paths below are relative to `frontend/` unless indicated. All proposed measurements are acceptance targets, not claims about devices we have not tested.

## Evidence before changes

Checked the 300 local pool entries against the exported puzzle files. All matched. Inspected the game source and replayed recorded moves with the game engine. Browser checks used the existing local export in fresh touch-enabled Chromium contexts at 2× device scale. No production URL or physical handset was tested.

| Level | Existing first exit, swipes | Other controls required for first exit | Recorded full route, swipes | Fixed wall cells |
| --- | --- | --- | --- | --- |
| 01 | 6–7 | 1–2 | 65–109 | 4–7 |
| 02 | 8–9 | 3–4 | 76–123 | 4–8 |
| 03 | 10 | 4 | 96–133 | 4–6 |
| 04 | 11–13 | 3–4 | 136–262 | 7–13 |
| 05 | 12–14 | 3–4 | 108–216 | 5–13 |
| 06 | 13–16 | 3–4 | 108–199 | 6–14 |
| 07 | 7–8 | 2 | 56–80 | 0 |

The jump in effort before 07 is real in the recorded solutions. On 03–06, 38–51% of recorded swipes returned a surviving piece to an anchor it had visited after an earlier move. On 07–09 the range was 3–17%. This counts a repeat of the same moved piece ID and first-cell coordinate, divided by all swipes. A deliberate return can be good play. These are reference routes, not proven shortest full solutions or human difficulty scores.

All 240 layouts on 07–30 use open 6×6 grids. Ninety already contain a movable gray rock. No layout has a fixed wall. A one-wall trial excluded occupied cells and gate mouths and replayed the unchanged solution including exit clearance. Only 16 layouts had a valid placement and none had an interior placement. This tests route reuse only. A different solution may still work on the same board.

| Viewport in CSS px | Frame width before → after Skip and play | Frame top before → after |
| --- | --- | --- |
| 320×568 | 270 → 270 | 202 → 184 |
| 375×667 | 284 → 329 | 244 → 204 |
| 360×740 | 331 → 331 | 257 → 236 |
| 390×844 | 359 → 359 | 295 → 274 |
| 412×915 | 379 → 379 | 321 → 300 |

Viewport scale stayed at 1. Dismissing the inline intro changes both the space above the board and the CSS size calculation. The measured jump happened at dismissal. A separate movement before interaction remains unconfirmed. At 320×568 the intro document was 569 px tall.

On one 390×844 touch trace, five pointer moves produced five board paints. Release produced three more board paints in about 4 ms and one recorded move. This demonstrates redundant work, not a physical-device latency measurement. Navigation buttons measured 40×42 with 21 px glyphs. Hint had no glyph. Icon appeal and the desired sound level are player feedback.

A single 48 kHz offline Web Audio render measured approximate peak dBFS of −41 drag, −31 slide, −37 stop, −29 match and −25 victory. Noise samples vary. These measurements show digital headroom, not perceived loudness through a phone speaker.

## Global constraints and review focus

- Preserve one swipe per square, direction thresholds, full-width color and symbol matching, collision rules, exits, all existing level mechanics, timer values, hints, undo, restart and tutorial behavior.
- Keep 30 levels with ten verified layouts each, current assignment behavior, all existing screens, labels, action order, art style, wood frame and palette. Only 01–03 are beginner levels.
- No new currencies, menus, ads, scoring, vibration, analytics, backend, mobile wrapper, deployment changes, Git operations or changes to the standalone preview.
- Check five overlooked cases explicitly below. They are slow first load, cancelled input, blocked exit clearance, overlapping sound effects and an existing saved run on a replaced layout.
- Keep the change sets independently reviewable. Do not ship a catalog that invalidates active runs or existing records silently.

## 1. Stabilize first launch and enlarge the mobile board

**Files** — `src/app/style.css`, `src/app/page.tsx`, `tests/release.spec.ts`. Keep the same DOM controls and board coordinate system.

- [ ] Add a fresh-profile browser test first. Record the frame rectangle, canvas, visual viewport scale, document width and action bounds each animation frame from first board appearance through font readiness, canvas readiness and Skip. Reproduce the 375 px width change and 390 px vertical shift. Repeat with delayed font, puzzle data and Phaser, returning profile, tutorial return and timer start.
- [ ] Use a single available-space calculation per mobile viewport. Give the introductory controls a stable place in the existing top information region. Keep the board center and size independent of the intro's presence. Reserve the actual text and toolbar heights. Avoid a permanent blank band, hiding content, scaling the page or disabling pinch zoom.
- [ ] Fit the square to the smaller of usable width and height. Aim for 8–10 px side clearance including safe areas, around 370–374 px on a 390 px phone and 340–344 px on a 360 px phone when height permits. At 375×667 first try to retain at least the existing 329 px playing size in both states by tightening vertical gaps. On short screens prioritize complete controls and legibility. Keep desktop sizing intact.
- [ ] Verify the five measured sizes plus landscape, large text, browser chrome changes, timer, hints, two-line instructions, storage warning and reduced motion. At a fixed viewport, ordinary first launch and intro dismissal must change board width and top by at most 1 CSS px. No automatic scroll, clipped gates or horizontal overflow. On real resizes allow one intentional refit and cancel any active gesture.

## 2. Make swipes responsive without changing movement

**Files** — `src/game/browser/BoardView.tsx`, `src/game/browser/paint.ts`, `tests/input.spec.ts`. Inspect `src/app/page.tsx` for the authoritative move callback. Keep `src/game/engine.ts` unchanged.

- [ ] Capture baseline and after traces for at least 30 gestures per device on 03, 08 and a dense timed layout. Log pointer event, preview paint, displayed frame, release and committed board separately using test-only instrumentation. Include cold first touch, fast repeats, reversing direction and dragging into a wall.
- [ ] Separate move calculation from preview drawing in track and release. Read geometry once per gesture. Cache legal travel per direction for the active piece and unchanged board. Coalesce preview work to the latest pointer position once per animation frame. On release evaluate the final coordinates synchronously even if a preview is pending.
- [ ] Cancel pending frames on release, cancellation, blur, resize, disabled state, board replacement and unmount. On a valid release paint the committed state without drawing the old board between states. Restore a cancelled or blocked preview once. Keep the existing successful-exit animation, sound cues and one move callback.
- [ ] Profile again. Only if paint remains expensive, cache the static board and gates per layout and canvas size. Keep movable pieces, hints and overlays live. Avoid lowering resolution or changing renderer without evidence.
- [ ] Verify one legal long swipe still advances exactly one cell, a tap or blocked move advances zero, and an immediate release cannot lose a move. Exercise multi-touch, linked shapes, layers, frozen pieces, key unlocks, timer expiry, keyboard and Undo. Target one preview paint per frame and one committed board paint per normal release. Aim for p95 input-to-visible-response under 50 ms on a representative 60 Hz phone and report any misses.

## 3. Raise soft effects slightly

**Files** — `src/game/browser/audio.ts`, `tests/release.spec.ts`. Retain the sound toggle and current sound design.

- [ ] Reproduce the five isolated effects with the same offline sample rate. Measure peaks across several noise runs plus rapid swipes, a match followed by victory and a muted session.
- [ ] Start with +3 dB for motion effects and +2 dB for match and victory, as listening candidates. Keep low-pass filtering, gentle attacks, distinct successful exit, completion sound and current rate limits. No new music or volume UI.
- [ ] Compare at equal device volume on a phone speaker and headphones. Require clear feedback without harshness, no clipped combined peaks, no duplicate cue on release, persistent mute, and correct first sound after audio resumes. If the first touch stalls, profile buffer creation separately before moving work.

## 4. Improve icon emphasis without redesigning controls

**Files** — `src/app/page.tsx` icon paths and buttons, `src/app/style.css`, `tests/release.spec.ts`.

- [ ] Capture the existing toolbar, bottom controls and disabled states at 320, 375 and 390 px. Check accessible names, order and focus behavior.
- [ ] Redraw the existing grid, tutorial book, speaker, muted speaker, settings, undo and restart using a consistent rounded silhouette. Add a small lightbulb alongside Hint. Try 23–24 px optical size, clearer negative space, restrained colored fills and existing button depth. Preserve distinct muted and disabled states. Leave gate symbols, puzzle markings, logo, navigation and text unchanged.
- [ ] Aim for 44×44 px hit areas where space allows. Ensure targets do not overlap, no button wraps or shifts the board, and keyboard focus stays visible. Compare the actual phone view before finalizing.
- [ ] Use existing CSS and Web Animations for optional 80–120 ms press feedback on the icon only. Respect both reduced-motion settings. No initial scale animation, input delay or new animation library. Reconsider a dependency only if a measured need remains.

## 5. Rebalance 01–06 with priority on 03–06

**Files** — `scripts/tracks.ts`, `scripts/compact-seeds.json`, `scripts/catalog.ts`, `src/game/puzzles/stages.ts`, `src/game/puzzles/branches.ts`, `tests/pools.test.ts`, `tests/branches.test.ts`. Inspect existing profile limits before changing a generator target. Keep production and optional worker validation consistent.

- [ ] Add a per-layout report for opening cost, distinct helpers, first four removals, full replay length, repeated anchors and the longest consecutive run by one piece. Separate necessary parking moves from backtracking in a poor reference route. Try a shorter valid route before discarding a good layout.
- [ ] Pilot one revised layout each on 03, 04, 05 and 06, then compare them side by side with 02 and 07. Review 01 and 02 too, retaining strong variants. The following are proposed playtest targets.

| Level | First swipes | Other blocks | Intended decision |
| --- | --- | --- | --- |
| 01 | 5–8 | 1–2 | Move a clear blocker and read the matching gate. |
| 02 | 7–9 | 3–4 | Choose where to park a helper without closing a crossing. |
| 03 | 8–10 | 3–4 | Use the existing axis restriction for a short sideways clearance. |
| 04 | 9–11 | 3–4 | Choose which crossing to clear first. Keep a useful empty pocket. |
| 05 | 10–12 | 3–4 | Park the movable rock once to free a second route. |
| 06 | 10–13 | 3–4 | Coordinate the rock and two intersecting paths before the ice lesson. |

- [ ] Favor compact connected pockets over long perimeter corridors. Aim for under 25% repeated anchors in 03–06 as a review signal, not a reason to remove useful returns. Flag full recorded routes above 120 swipes for manual review. Preserve existing later helper floors unless a separate change is approved.
- [ ] Respect the approved 07 opening of 7–8 swipes and two helpers. Its first ice challenge is a change of mechanic. Compare perceived difficulty across 06→07 in testing rather than claiming that first-exit cost always rises. If the transition still feels backward, shorten 06 first.
- [ ] After pilot review, screen all 60 layouts and replace only variants that need it. Verify exact first exits against every possible target, then validate exits two through four at reference checkpoints and replay each complete solution.

## 6. Add fixed obstacles to 07–30 through board data

**Files** — `scripts/crossings.mjs`, `scripts/campaign.mjs`, `scripts/catalog.ts`, `scripts/crossing-seeds.json`, `tests/pools.test.ts`, `scripts/audit-stages.ts`. Use existing `board.walls` and the wood cutout rendering in `src/game/browser/paint.ts`. No new object type.

- [ ] Test the offline solver against the actual engine with a wall in a movement path, a blocked recessed exit, a narrow opening, a linked pair and a valid detour. The fast solver currently assumes an empty grid. Include wall bits in both occupancy masks for every search, subset check and exit sweep. Never allow the solver to reject a legal path solely because a helper was frozen in an earlier stage.
- [ ] Exclude starting shapes, gates and gate mouths. Reject disconnected play areas, trapped pieces and perimeter-only loops. A useful obstacle should affect a plausible move or parking choice. A decorative corner that never matters does not count.
- [ ] Pilot 08 first, then 07, 09, 15, 24 and 30. Try one off-center fixed cell on 07–12, one or two on 13–24 and one or two on 25–30 only if they improve decisions. Keep 6×6 grids, compact shapes, current rocks and special mechanics. Avoid adding difficulty through extra travel alone.
- [ ] First try the original pieces and gates with a new route. Next try limited repositioning. Generate replacement candidates only when required. Preserve the approved Layout A examples for 07–09 exactly as controls. Trial obstacles on their other variants first. If every variant must contain a wall, review replacements for the three protected examples before changing the fixture.
- [ ] Keep 07 at 7–8 swipes and 2 helpers, 08 at 8–10 and 3, 09 at 11–13 and 4. Retain 10–12 at 10–13 and 3–4, 13–18 at 12–16 and 4–5, 19–24 at 15–20 and 5–6, 25–30 at 18–25 and 6–7. Require at least two helpers on the second exit and one each on the third and fourth at the verified checkpoints. Retain stronger existing floors where applicable.
- [ ] Recheck all 240 later layouts with the engine and preserve timer margins, key order, ice, axis restrictions, linked movement, stripes, layers and bomb rules. Report wall coverage and any exceptions by level. Reject unsolved or inconclusive candidates. Never silently relax a rule to fill the pool.

## 7. Verify and contain the release

- [ ] Run candidate generation in isolated output before replacing any published data. Review the old and proposed boards side by side. Keep unaffected IDs, pools, reference layouts and tutorial assets identical.
- [ ] Verify save compatibility first in `tests/assign.test.ts` and `tests/assign.spec.ts`. Current `src/game/puzzles/assign.ts` drops a retired layout's run and score. Prefer retaining previously assigned, verified boards and their hints for existing saves. Never replay old moves on new geometry or transfer a best score to a different puzzle. If compatibility requires a storage or migration change, stop catalog publication and scope that decision separately.
- [ ] Regenerate only the accepted catalog and matching manifest, starters, hint paths, templates, route fixtures, proof records, reports and atlas together. Verify 300 unique layout IDs, ten per level, correct hints, all winning routes and no solo escapes at the first four reference checkpoints. Compare untouched entries to the baseline.
- [ ] In `frontend` run `npm run typecheck`, `npm test`, `npm run audit:stages`, `npm run build` and `npx playwright test --workers=1` against the fresh export. Keep report writes in the candidate workspace until accepted.
- [ ] Test an iPhone in Safari and a mid-range Android phone in Chrome, including a cold launch, quick repeated swipes, audio, rotation, tutorial return and a timed win. Compare desktop screenshots and keyboard play. Record results separately from emulation.
- [ ] Keep the mobile and catalog changes independently reversible. Save the previous matched catalog as a unit. No changes to Git, deployment, authentication, backend, unrelated app screens or licensing as part of this review.
