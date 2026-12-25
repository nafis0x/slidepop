# Release 01 — Random layouts and a three-level introduction

**Proposal for review.** Keep 30 numbered levels. Each number teaches the same skill across players, but the starting puzzle can differ. Keep browser-only play, local progress, optional tutorials and one cell per swipe.

## What players experience

- On the first visit, assign a random layout independently for each level. Store the assignment locally. Two people using the same browser profile share a campaign.
- Continue, retry, reload, undo, hints and replay use that exact layout. Opening a tutorial and returning must preserve the campaign. A failed timed attempt restarts the same board.
- A new browser profile or cleared site data starts a fresh draw. Devices do not sync in Release 01. If storage fails, keep the draw stable in memory for the session and explain that it may change on reload.
- Keep a deliberate reroll out of the initial scope. A later practice option could offer another layout without affecting records.

### How often will players match?

Start with **10 distinct layouts per level** (300 total). Expand to 50 per level (1,500 total) after measuring variety and testing difficulty. With independent uniform draws, two profiles have a 10% chance of matching on a given level with 10 layouts, or 2% with 50. Matching on both Levels 1 and 2 drops to 1% or 0.04% respectively.

Those are pairwise odds. A group of 10 can still get repeats. If every player in a batch of 10 or 50 must get a different board, Release 02 can coordinate assignments per level using shuffled batches and a stable player identity. Independent browsers cannot enforce that guarantee.

## Difficulty curve

Only 01–03 belong to First Moves. Split 04–06 into a new chapter, Tight Spaces. Keep the existing mechanic order for 07–30. These are proposed tuning targets. Measure the actual boards before locking the ranges.

| Level | Opening or decision to require | Acceptance target |
| --- | --- | --- |
| 01 First Steps | Find one blocker and park it. | Earliest exit in 6–7 swipes. One helper suffices, solo exit impossible. |
| 02 Cross Traffic | Make two pieces share space. | Earliest exit in 8–9. Every first exit requires at least two helpers. |
| 03 One Way | Read a movement axis and free a crossing. | Earliest exit in 9–10. Require two helpers and an axis constraint that changes the solution. |
| 04 Corner Shop | Park a piece away from its gate to turn a corner. | Earliest exit in 11–13. Require a second setup after the first clear. |
| 05 Parking Space | Move a neutral obstacle, then reuse its pocket. | Earliest exit in 12–14. No winning route that ignores the obstacle. |
| 06 Split Lane | Choose which lane to free and reclaim shared space. | Earliest exit in 13–16. Require two separate rearrangements before the third clear. |
| 07–12 Dependencies | Use thawing, stripes, keys and layers as each appears. | Check each level for shortcuts that bypass its main mechanic. Reward understanding a new rule with a short clear. |
| 13–18 Layers & Links | Reserve space for the next layer or linked partner where present. | Verify that a tempting parking choice forces repositioning. |
| 19–24 Combinations | Resolve competing routes through shared space. | Require multiple dependent decisions across the opening and middle. |
| 25–30 Finale | Plan the rescue before clearing the remaining dependencies. | Prove a legal timed route. Compare bomb clearance margins and human completion times. Preserve Level 30's 15–25 per-piece travel target. |

Count successful one-cell swipes across all pieces, including the outward exit. A helper is a distinct other piece the player must move. Track forced linked motion separately. Count a layer change separately from a full removal. Keep [individual travel](swipe-audit.md) separate from opening difficulty.

## Building equivalent layouts

1. **Audit the baseline.** Keep the tested [01 and 02 openings](puzzle-difficulty-plan.md) as reference variants. Replay 03–30, record the intended decision for each level and replace easy baselines before multiplying them. Set a separate baseline for each number, especially for timed levels.
2. **Generate candidates offline.** Use existing shapes, board sizes, modifiers and gate rules. Change which pieces block each other, gate positions and usable pockets. Generate from recorded seeds for repeatability. Reject duplicates after accounting for rotations, reflections, renamed pieces and palette swaps. Require a different opening dependency or different use of space.
3. **Verify with the game engine.** Check exact gate widths, collisions and modifiers. Replay a complete winning route for each candidate. Search for faster openings and solutions that skip blockers. For large levels, use bounded searches and known winning routes. A timeout proves nothing. Hold unverified candidates out of the pool.
4. **Compare within each number.** Record first exit, required helpers, setup after removal, per-piece distance, full route length and timed margin. Start with a proposed tolerance of 15% around the reference route length using the same search method. Never infer equal difficulty from route length alone. For 07–30, establish opening bands individually after the audit. Compare unaided solve times, restarts and hint use in phone playtests before approval.
5. **Ship checked data.** Store a stable layout ID and revision per board. Keep verification routes in test fixtures and the review atlas. Load only the selected boards as needed. Measure initial download and hint latency before growing the pool. No puzzle generation during a swipe.

## Integration and rollout

- [ ] Replace fixed six-level grouping in the level picker, heading and help with the same six explicit chapter ranges. Check narrow screens and the 03 → 04 transition.
- [ ] Pilot three distinct layouts each for 01–04. Compare the first three learning steps and the difficulty jump at 04 before expanding.
- [ ] Save assigned IDs with the local profile. Resolve the same board for rendering, restart, resume, hints and the win screen. Preserve unlocks by level number. Keep best scores and checkpoints tied to layout ID and revision. Pin existing players to their current compatible boards. If a board is retired, replace only that assignment and invalidate only its incompatible run and score.
- [ ] Test independent profiles with controlled draws, including a legitimate repeat. Check reload, multiple tabs, tutorial return, saved moves, hint legality, reset and timed retry. Verify older profiles and storage failures.
- [ ] Expand in waves through 05–12, 13–24 and 25–30. Run the complete replay suite for every variant. Review every level's easiest and hardest candidates on touch screens. Track coverage in the atlas by level, layout ID, revision and measured difficulty.
- [ ] Release when all 30 levels have 10 approved layouts each, no missing replay proofs and no unresolved save or hint regressions. Reassess the 50-layout target with playtest feedback and measured download costs.
