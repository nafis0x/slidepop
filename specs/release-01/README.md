# Release 01 · Implementation plan

**Goal** — A guest opens the production URL, plays a 30-level campaign, closes the browser and continues later on the same device. No sign-in or gameplay server.

**Architecture** — Next.js builds a static React website. A single Phaser 3 scene draws and animates the active board. A pure TypeScript module owns legal moves, clocks and outcomes, shared with the solver, tests and later backend.

**Stack** — Next.js App Router, React, TypeScript, Tailwind CSS, Phaser 3, Web Audio, IndexedDB, Web Workers, Vitest and Playwright. Deploy static output to Vercel.

**Read alongside** [browser scope](../01-browser.md), [shared rules](../game-contract.md), [main source](../../BlockJam-Complete-Game-Analysis-and-Development-Prompt.md), [campaign design](campaign.md) and the [interactive level atlas](level-atlas.html).

**Status** — Planning only. The [standalone prototype](../../index.html) remains the interaction reference. This plan recommends 30 levels within the requested 25–30 range. Names, thresholds, unlock rules, difficulty and timing below are design proposals for testing. Only the draft routes have been checked.

## Decisions and constraints

| Responsibility | Choice and reason |
| --- | --- |
| Page and controls | Use React through Next.js, as in the source. Render the level menu, settings, accessibility controls, progress, instructions and result dialogs in HTML. A static export supports the current frontend-only release. Vite with React would also work, but changing the specified stack brings little benefit here. |
| Play surface | Load Phaser in a browser-only component after mount. Keep pointer tracking and animation in the scene. Publish one snapshot per committed action to React. A timer readout can subscribe separately. Avoid a React update per rendered frame. |
| Rules | The existing HTML uses rectangular bounds and a fixed grid. Reuse its interaction ideas, sound design and palette. Replace the rectangle logic with occupied-cell checks before authoring production puzzles. No DOM, storage or Phaser imports in rules. |
| State | Keep one game session per active attempt. React owns menus. Use a small Zustand store only if multiple UI components need the same snapshots. Never store a second mutable board in React. |
| Content | Ship curated, versioned level JSON and local art, sound and licensed fonts. Generate and solve at build time. Run optional current-position hints off the main thread. No live content or account dependency. |
| Progress | IndexedDB transactions for campaign records and checkpoints. Browser settings share the repository. Keep a memory fallback for blocked storage. |
| Hosting | One static route with a level selector and client-side state. Use a stable production origin. No Vercel Functions, API routes, authentication, remote saves or analytics required. |

Keep V2 accounts, competitive validation, scheduled challenges, administration and the dedicated Random Play option separate from Release 01. Keep app packaging and 10,000-user capacity testing in V3. Preserve an engine and storage boundary that accepts an in-memory session without persistent writes later.

## What a satisfying clear should feel like

The screenshot suggests a compact tray with a stepped outline, large pieces that fit together, a little empty space and unmistakable gates. Use original contours and puzzles. Keep the approved centered composition and soft sounds. A wood surface can be tested as a skin. Keep the Slidepop identity and omit the reference platform's surrounding chrome.

1. **Before moving** — Show one obvious action in the first lesson. Later boards should let the player identify a bottleneck, plan where to park a piece and see a route emerge. Keep the objective and counters readable while dragging.
2. **While moving** — Preserve finger offset, stop flush against a collision and reveal only a compatible gate when aligned. Use a quiet friction sound proportional to motion. Stop it on rest, cancellation or mute. Avoid a tone on every cell.
3. **At the gate** — Tuck the piece through the opening under a mask. Give one soft rising pop on a match. Fade an ice pip or lift a lock where the dependency changes. Let players start their next legal move promptly.
4. **On the last exit** — Save the win immediately, finish the exit, then show the star, a brief confetti burst and the gentle success phrase. Suppress the last ordinary pop. Show moves, relevant personal best, next level and replay. On 30, show campaign completion and level selection. No forced wait for confetti.
5. **On a mistake** — A blocked move spends nothing. Explain a restriction on demand. Offer undo and instant restart. Show which clock expired and give retry or practice without losing a completed level. A failed run never erases a best.

**Layout** — Top bar for level selection, sound and help. Center the level name and short objective above the tray. Place remaining count, moves, undo and restart below it. Reserve fixed space for applicable timers. Constrain board size by available height and width including the rim, gates and safe areas. On short landscape screens collapse the objective into Help before reducing the board. Keep gates reachable inside the viewport. On narrow phones offer a board-focus view for dense levels. Test the actual 9×9 finale on a small phone before accepting its dimensions.

**Readability** — Trace connected cell outlines with rounded inside and outside corners and one continuous highlight per piece. Preserve gaps between neighboring pieces of the same color. Use color plus a recurring symbol for each gate pair. Show large paired arrows for axis restrictions, ice and lock counts, distinct key and link marks, stripes, inner-color previews and bomb seconds. Show both badges on locked bombs. Provide high contrast, reduced motion, muted audio, independent music and vibration controls when supported. No essential cue depends on sound or motion.

## Review focus

| Risk | Expected result | Owning milestone |
| --- | --- | --- |
| An L-shaped piece sweeps through a wall during a long drag | Last legal position wins. Empty cells in its bounding rectangle stay usable. | 1 |
| A linked partner exits on the same action that changes ice | Apply each effect once. Undo restores the complete group. | 2 |
| The final move, a timer and a delayed animation disagree | The engine decides from timestamps. UI cannot award a second result. | 2 |
| A thumb crosses the tray edge or the screen rotates | Keep capture through the edge, cancel an interrupted drag and restore focus. | 3 |
| A stale tab or an updated level overwrites progress | Preserve the best valid completion and invalidate only incompatible checkpoints. | 5 |

## Build sequence

Use a small npm workspace. Paths below are planned files. Keep the prototype available until the release build passes. In each milestone, write the listed regression tests first, confirm that they expose the missing behavior, implement the change and rerun them. Pin compatible versions and commit the lockfile when implementation begins.

### 1. Grid, level format and replay

Files — `packages/engine/src/{level,geometry,moves}.ts`, `packages/engine/test/geometry.test.ts`, `content/levels/01.json`.

- [ ] Define `parseLevel(input: unknown): Level` with runtime validation. Reject malformed masks, disconnected pieces, overlap, unsupported combinations, unreachable gate geometry, missing references and duplicate IDs.
- [ ] Implement `legalSlides(state: State, id: string): Slide[]` and `apply(state: State, move: Slide, elapsedMs: number): Transition`. Use integer logical cells. Return the new state, ordered events and rejection reason. Validate a full straight path including intermediate cells. Keep input clamping separate from authoritative action validation.
- [ ] Test all directions, corners, excluded cells, walls, exact and too-narrow openings, touching versus crossing, illegal jumps and shape holes. After every transition assert disjoint valid occupancy.
- [ ] Replay the one-cell solutions and verify the [minimum distance for every piece](swipe-audit.md) with npm test.

### 2. Mechanics, timing and undo

Files — `packages/engine/src/{effects,clock,session}.ts`, `packages/engine/test/session.test.ts`. Use the [campaign rules](campaign.md) to settle interactions.

- [ ] Implement `start(level: Level, mode: Mode): State`, `advance(state: State, elapsedMs: number): Transition` and `undo(state: State, elapsedMs: number): Transition`. Serialize committed actions for deterministic replay.
- [ ] Include all ten mechanics. Test an ordinary clear beside a key, two-key locks, layer changes, stripe asymmetry, linked partner exit, residual obstacles, locked bombs and multiple independent deadlines.
- [ ] Test one millisecond before, at and after a deadline. Test tab hiding, restart, undo after bomb removal, stale animation callbacks and a duplicated pointer-up. Terminal results must occur once.
- [ ] Run `npx vitest run packages/engine`. Require exact event order, reconstructed state equality and randomized legal-move invariant checks.

### 3. Prove the game feel on three boards

Files — `apps/web/app/{layout,page}.tsx`, `apps/web/src/game/Board.tsx`, `apps/web/src/game/{Scene,input,audio}.ts`, `apps/web/src/ui/Controls.tsx`, `tests/interaction.spec.ts`.

- [ ] Connect Phaser to the engine with `dispatch(move: Slide): void` and `renderTransition(change: Transition): void`. Release the scene, listeners, workers and audio resources on unmount. Test remounting without duplicate input.
- [ ] Build 01, 15 and 30 first. These exercise a new player, linked motion and a dense mix of visible modifiers. Validate legibility on phones before polishing the remaining art.
- [ ] One swipe, mouse flick or arrow press advances one square. Preview at most one legal cell. Use the dominant direction and ignore taps and blocked gestures. Exiting takes a final outward swipe.
- [ ] Add keyboard selection, arrows, cancellation, focus restoration and screen-reader descriptions of positions, gates, restrictions and state changes. Keyboard and pointer actions use the same legal transitions.
- [ ] Run `npx playwright test tests/interaction.spec.ts`. Cover quick flicks, touch cancellation, active rotation, second touches, scroll outside the board, mute, reduced motion, resize, success and retry. Inspect real phones and listen on speakers and headphones.

### 4. Validate the campaign and build the Tutorials section

Files — `content/levels/01.json` through `30.json`, `tests/routes/*.json`, `packages/solver/src/{search,generate}.ts`, `apps/web/src/game/hints.worker.ts`, `scripts/check-levels.ts`.

- [ ] Import the atlas data as described in [campaign design](campaign.md). Check every starting grid against the diagram, replay every step using the production engine and compare each resulting position and counter with the review data. Keep routes out of runtime content.
- [ ] Implement `solve(state: State, limits: Limits): SearchResult` with BFS on small boards and bounded A* or IDA* on larger ones. Hash geometry, layers, modifiers, group membership and relevant time. Replay each returned solution. Exhausted budgets return UNKNOWN or TIMEOUT. Only exhaustive proof can establish deadlock.
- [ ] Implement reproducible `generate(seed: number, settings: Config): Candidate` for future authoring. Validate dependencies, actual solve paths and timings. Never substitute a generated board for a published level ID. A verified authored route proves reachability even if a bounded search times out.
- [ ] Build the [Tutorials section](tutorials.md) in `apps/web/src/ui/Tutorials.tsx` with independent mini-puzzles in `content/tutorials/`. Keep all ten lessons outside the 30 campaign levels. Offer a first-visit shortcut and permanent access from Home and Help.
- [ ] Test demonstration, hands-on completion, instant skip, replay after reload and return to a live puzzle in `tests/tutorials.spec.ts`. Run `npx playwright test tests/tutorials.spec.ts`. Require unchanged campaign progress, undo history and remaining time after a tutorial visit.
- [ ] For hints, verify from the current position, cancel stale searches on movement and explain an unavailable hint without guessing.
- [ ] Define `npm run check:levels` to report 30 unique IDs, 30 winning route replays, zero illegal actions and full mechanic coverage. Run the individual negative tests in the atlas and the human trials below.

### 5. Local progress, settings and recovery

Files — `apps/web/src/save/{repository,indexeddb,migrations}.ts`, `apps/web/src/ui/{Campaign,Settings,Results}.tsx`, `tests/progress.spec.ts`.

- [ ] Implement `load(): Promise<Profile>`, `saveCheckpoint(run: Checkpoint): Promise<void>`, `complete(result: Result): Promise<Profile>` and confirmed reset. Use IndexedDB database `slidepop`, schema version 1. No account or personal details.
- [ ] Store stable level IDs and revisions, completion flags, fewest moves, best successful timed duration, mode, last played ID, tutorial flags and preferences. Keep a checkpoint with attempt ID, level revision, rules version, action history, elapsed time and last write revision. Validate on read. Never save a gesture, animation, wall-clock-only countdown or renderer object.
- [ ] Write after each committed move or undo. Serialize writes. Atomically record completion, remove the checkpoint and unlock the next puzzle. Merge wins as a set and bests by minimum within a level revision and mode. Use transactional revision checks to reject stale writes from another tab. Replaying cannot duplicate rewards or clear a win.
- [ ] Resume compatible untimed sessions by replaying saved actions. Restart interrupted timed attempts from Ready with a clear message. Retain completed IDs across content changes, scope bests by revision and discard only incompatible checkpoints. Never silently erase older saves after rollback.
- [ ] If storage is blocked, full or damaged, keep playing in memory and show “Progress is saved only for this session.” Include a confirmed erase option and explain that clearing browser data or switching devices can remove access.
- [ ] Run `npx playwright test tests/progress.spec.ts` with reload, new tab, duplicate win, denied storage, failed transaction, corrupt checkpoint, migration and production build replacement on the same origin. Require recovery without a lost previous win.

### 6. Static deployment to Vercel

Files — `apps/web/next.config.ts`, root `package.json`, `tests/release.spec.ts`, `docs/release-01.md`.

- [ ] Set `output: 'export'`. Keep browser APIs behind client mount. Bundle static assets locally and avoid request-time features. Run a clean `npm ci`, `npm run typecheck`, `npm test`, `npm run check:levels`, `npm run build` and `npx playwright test` against the export. Verify the generated `apps/web/out/index.html` is the release app.
- [ ] For a workspace-root Vercel project, use the Other preset with install command `npm ci`, build command `npm run build` targeting the web workspace and output directory `apps/web/out`. Confirm the deploy serves the export instead of the prototype in the repository root. Verify asset paths, direct refresh, worker loading and no runtime API dependency.
- [ ] Use a Vercel preview for review. Test a fresh visit, continuing an existing run, all ten mechanics, timer expiry, reset and a mobile clear. Keep release deployment separate from planning.
- [ ] Choose one production hostname before inviting players. Redirect alternatives to it. A preview URL and a production URL have independent browser storage. Verify a same-host upgrade with an existing save, then promote the reviewed release. Record build ID and content revisions. Keep the previous compatible deployment available for rollback.

See [Next.js static export](https://nextjs.org/docs/app/guides/static-exports), [Vercel build configuration](https://vercel.com/docs/builds/configure-a-build), [Vercel environments](https://vercel.com/docs/deployments/environments) and [IndexedDB origin scope](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API).

## Release decision

- [ ] Complete the whole campaign with no backend. No placeholder controls, invalid generated layouts, skipped mechanics or unexplained progress loss.
- [ ] Test Chromium, Firefox and WebKit, plus physical Android Chrome and iPhone Safari. Inspect 320, 360, 390, 768 and 1440 CSS-pixel widths, portrait, landscape and zoom. No clipped gates, hidden timers or inaccessible result buttons.
- [ ] Proposed performance checks on a recorded midrange phone include a target of 60 fps while dragging, p95 input-to-preview under 50 ms, no solver work on the main thread and no rising scene, worker or listener counts after 30 restarts.
- [ ] Run observed sessions with first-time and experienced players. Collect first useful move, completion time, resets, misleading gates, accidental exits, abandoned levels and feedback on sound and satisfaction. Adjust the layouts or clocks and repeat the affected tests. Keep this playtest data outside the shipped app.
- [ ] Preserve the working prototype until the release meets these checks. Deployment and live validation are separate deliverables.

