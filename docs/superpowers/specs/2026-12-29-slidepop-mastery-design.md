# Slidepop • smoother swipes and mastery feedback

29 December 2026 · Campaign and strategy pilot · Proposed design

## What the player will see

Dragging moves the selected piece and linked partners continuously within the same legal one-cell limit. The next swipe never waits for feedback. On a clear, the existing status area briefly names the effect, for example “Lock opened · 3 left” or “Ice 2 → 1”. A nested layer can say “Inner block revealed” without counting a removal. Ordinary clears update progress, for example “3 of 6 cleared”. Use one stable line, no extra particles, modal or motion. Hints, errors and time warnings take precedence.

On a manual solve show “First clear · 28 moves”, “New best · 25 moves · 3 fewer” or “28 moves · Best 25”. Compare only the same layout, before updating its record. Ties are not records. Keep existing move counting and Undo. The campaign uses its saved records. Practice records last only for the open pilot session, keyed by layout. Once automated replay starts, exclude that run from records even after pause or Undo until a fresh start. Distinguish replay completion. No record changes from tutorials, hints alone, failed moves or automatic play.

## Approaches and evidence

The player chose mastery. Short streak challenges could discourage experimentation. Cosmetic collections would need more assets and persistence. [Ryan and colleagues](https://selfdeterminationtheory.org/SDT/documents/2006_RyanRigbyPrzybylski_MandE.pdf) associate competence, autonomy and intuitive controls with enjoyment. [A 3,018-player action RPG experiment](https://www.sciencedirect.com/science/article/pii/S1875952118300879) found moderate and high feedback performed better than either extreme. Transfer to Slidepop is a hypothesis to playtest. Keep the player's choice to replay or advance.

## Performance evidence and boundaries

Existing local static outputs, headless Edge at 390 × 844 CSS pixels. After warm-up, dispatch 120 small synthetic horizontal pointer moves on the first piece, alternating 3 and 6 pixels once per frame, then cancel. Count animation frame intervals above 25 ms. Campaign 55/120, pilot 83/120. Both had a 33.4 ms 95th percentile. With offscreen canvas fill, stroke, text, rounded rectangles and clears suppressed for diagnosis, both had zero intervals above 25 ms. This isolates drawing cost, not real touch latency. Both copied the 1200-square texture 60 times in 60 idle frames. The pilot bundle predates the batched pointer handler.

Cache the stationary board during a gesture and move a transparent layer for the selected group. Keep engine legality, timers, hit targets, keyboard, audio and reduced motion intact. Refresh both builds from shared source. Avoid changing level difficulty or adding currency. Compare the same probe and real swipes after the change. [Browser frame budgets](https://web.dev/articles/rendering-performance) depend on display refresh rate.


## Why the feedback depends on what happened

[Kao and colleagues, CHI 2024](https://nickballou.com/publication/2024-kao-et-al-juicy/) found that making feedback depend on success improved the motives they measured in an action RPG. Amplifying feedback in that experiment reduced them. For Slidepop, use the outcome to choose the message. A key reducing a counter from two to one earns “Lock 2 → 1”. The key that actually opens it earns “Lock opened”. A player who saves three moves should see the difference. Whether those cues feel rewarding in a puzzle game is what the playtest checks.
