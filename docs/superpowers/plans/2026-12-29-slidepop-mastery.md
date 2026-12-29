# Slidepop responsiveness and mastery implementation plan

> For agentic workers, use executing-plans for the steps below.

**Goal** Make the board follow the player smoothly and make the results of good moves legible in both versions.

**Architecture** Share drag rendering and pure feedback logic. Each game owns its record lifetime. Keep the engine, puzzles, single-cell rule, saved schema and Phaser 3 renderer intact.

**Tech stack** TypeScript, React, Phaser Canvas, Next.js static export, Vite pilot, Vitest, Playwright.

**Spec** [Evidence and design](../specs/2026-12-29-slidepop-mastery-design.md) and Puzz specs/01-browser.md.

## Global constraints

Work from D:\Puzz\frontend. Read AGENTS.md and the installed Next.js static export guide. Run each new check against the existing implementation first. Keep the pilot offline and memory-only. Do not edit generated HTML by hand. Keep existing quiet and reduced-motion behavior.

## Review focus

- A released pointer before the next frame must still commit exactly once.
- A resize or lost pointer capture must leave no floating piece.
- Two linked pieces may leave on the same move. Nested layers may reveal without clearing.
- A saved score for another layout must never produce a false personal best.
- Pause, manual takeover or Undo after a replay must never qualify the attempt for a record.

## 1. Restore build parity

- [ ] Extend tests/strategy-pilot.spec.ts to capture page errors before opening the file and check the first drag followed by Restart. Rebuild with npm run strategy:pilot and demonstrate the missing onReady callback in scripts/preview/main.tsx against the current BoardView contract.
- [ ] Supply a stable readiness callback in the pilot. Disable manual play and Replay until ready. Use the existing nine-board test to verify all layouts still load, play and restart.

## 2. Reduce drawing work before adding feedback

- [ ] In tests/input.spec.ts count 1200-wide canvas roundRect calls after the first movement during a sustained legal drag. Expect zero repeated tile paints during further movement. Assert exactly one legal step on rapid release. Test blocked movement, linked partners, cancellation, resize, blur and lost capture. Verify no stale overlay after Undo, restart or level switch.
- [ ] In src/game/browser/BoardView.tsx use the existing paint.ts ghost path to paint the selected group once on a transparent layer. Paint the board without that group once. Translate the layer by preview displacement times 100 / (level.N + 1.16) percent. Keep the existing legal bounds, pointer capture, threshold and final release calculation. Never wait on sound or completion feedback.
- [ ] On cancellation restore the full board and remove the layer. On commit refresh from authoritative pieces. Test theme, font readiness, resize and keyboard play. Profile idle copies separately. If needed, render Phaser on demand with tested wake and teardown behavior.
- [ ] Compare the same small-drag probe described in the design in three runs per build. Proposed target at 60 Hz is at most 6 of 120 intervals above 25 ms per median run. Check visible movement with actual touch as well. A frozen preview would also score well on timing alone.

## 3. Make progress visible

- [ ] Add tests/mastery.test.ts for a pure describeExit(before: Piece[], after: Piece[], total: number) returning a short string. Cover ordinary removal, two simultaneous exits, lock opened, ice reduced or thawed, links released, nested reveal, rocks and no change. Add describeResult(moves: number, previous?: number) cases for first, improved, tied and slower solves.
- [ ] Implement both helpers in src/game/mastery.ts. Use stable piece IDs, actual before/after counters and remaining(), never a guessed path or just the first exit. Prioritize a completed unlock or thaw over a counter decrement. Use one short message until the next action, in the existing status space. No extra canvas draws.
- [ ] Extend tests/campaign.spec.ts with same-layout replay, changed layout, undo, reload and lesson isolation. In src/app/page.tsx snapshot the matching swipeBest before updating the profile. Keep the original completion heading, controls and accessible progress counts. Clear stale messages on undo, restart and navigation.
- [ ] In tests/strategy-pilot.spec.ts cover manual completion, layout switching, replay, pause with manual takeover and undo. In scripts/preview/main.tsx store best moves above the keyed Game, keyed by board and seed. Only fresh manual attempts are eligible. Show replay completion separately. Check 390 px and narrow layouts with no board movement or clipped actions.

## 4. Verify the builds and the player experience

- [ ] Run npm test, npm run build and npm run strategy:pilot. With CHROMIUM_PATH pointing at installed Edge, run npx playwright test --workers=1 and npx playwright test --config=playwright.strategy.config.ts --workers=1. Check generated output dates and Git diff. Keep the puzzle catalog identical.
- [ ] Compare old and new versions on the same phone, alternating order across players. Include one starter and one dense pilot puzzle with comparable layouts. Try fast consecutive swipes and slow direction changes. Record missed inputs, visible pauses and whether players can say what changed after a key exit. Ask “What did you improve?” and “Would you like another try or the next board?” without prompting a preferred answer.
- [ ] Record frame intervals separately from those responses. Keep the feedback only if players understand the effect and recognize personal progress without a loss in responsiveness. No tracking service required.

