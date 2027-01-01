# Release 01 · Make the player open the route

## Compact crossings for Levels 01-30

All 30 levels use ten offline-verified compact crossings each. The January 1 update replaces the remaining 14 perimeter layouts and revises the six other starter layouts. Levels 03–30 keep their existing puzzles. Levels 07–30 include 237 boards with one fixed obstacle and three unchanged Layout A examples on 07, 08 and 09. A saved starter with moves can finish on its original board with its original hints. When loading without an active run on that board, a retired starter gets a current layout. Clears and unlocks carry over. The displayed move record is specific to its layout.

The [December play study](../../docs/superpowers/specs/2026-12-29-slidepop-competitor-research.md) measured 743 swipes across the ten Level 01 reference routes, with 51.8% repeating the same piece and direction immediately. Keep the original one-cell swipe and require another piece to move before each of the first six reference exits. Shorten the ending instead of easing the opening below five. Preserve the [mastery design](../../docs/superpowers/specs/2026-12-29-slidepop-mastery-design.md) for feedback, retries and records.

| Current reference routes | Total per board | Immediate repeats | Last exit |
| --- | --- | --- | --- |
| 01 | 49–62 | 185/566 (32.7%) | 4 |
| 02 | 65–76 | 241/725 (33.2%) | 3–6 |

These are solution traces, not player timings or guarantees about every possible route. The campaign tests cap immediate repetition at 47% per starter and check the first six stages for required helpers. Recheck perceived effort with players after deployment.

| Level | Shortest first exit in swipes | Minimum other controls guaranteed | Other controls on the shortest example |
| --- | --- | --- | --- |
| 01 | 5 | 1 | 1-2 |
| 02 | 7-9 | 3 | 3-4 |
| 03 | 8-10 | 3 | 3-4 |
| 04 | 9-11 | 3 | 3-4 |
| 05 | 10-12 | 3 | 3-4 |
| 06 | 10-13 | 3 | 3-4 |
| 07 | 7-8 | 2 | 2 |
| 08 | 8-10 | 3 | 3 |
| 09 | 11-13 | 4 | 4 |
| 10-12 | 10-13 | 3 | 3-4 |
| 13-18 | 12-16 | 4 | 4-5 |
| 19-24 | 15-20 | 5 | 5-6 |
| 25-30 | 18-25 | 6 | 6-7 |

The first exit includes the outward swipe. New crossing layouts require cross-direction movement. For Level 08 the example also includes at least two vertical helper swipes. At the positions reached by the winning replay, exit two requires at least two other controls (one on Level 01) and exits three and four each require at least one. Other routes may produce different later positions.

The crossing solver includes fixed walls in both occupancy masks, including exit clearance. The offline search checks shortest paths and tries every subset small enough to violate the helper floor. It rejects inconclusive searches. The search can ignore locks and axis restrictions, count a layer peel as an exit and treat a linked rectangle as a single piece until its front leaves. These relaxations give lower bounds. The game engine must then reproduce the early swipe counts and win the entire board, including timers. See [level results](sustained-results.md) and [proof records](stage-proofs.json). A helper count does not identify individual mandatory pieces.

## Previous plan · Keep exits three and four engaging

**Scope** — Apply the revised rules to all 30 levels, all 300 bundled layouts and any future browser-generated boards. This section supersedes the older difficulty targets below and in the [hybrid design](../../docs/superpowers/specs/2026-12-24-hybrid-puzzles-design.md). Revision 3 has passed the automated stage checks for 300 layouts. Physical phone playtesting remains open. See [results by level](sustained-results.md), [solo audit](stage-audit.md), [baseline](stage-baseline.md), [replay atlas](level-atlas.html) and [proof records](stage-proofs.json).

### What counts as a blocker

Count the fewest distinct other pieces a player must deliberately move before **any** next full removal. A piece moved five times counts once. Exclude the exiting piece. Count a linked group as one independent decision, excluding any movement forced by moving the exiting piece. Include a movable obstacle if it must be repositioned. A thaw, key effect or layer change does not count as another removal.

A board where purple needs four helpers but blue can leave alone has a minimum of zero. Reject it at a stage requiring helpers, even if the recorded solution chooses purple. Test turns and detours as well as straight paths.

### Targets per exit

The requested opening targets are **1–2 for Level 01** and **3–4 for Levels 02 and 03**. Apply the same goals to the second exit where feasible. Later rows and midgame ranges are proposed tuning targets. Keep only 01–03 in First Moves.

| Levels | First exit | Second exit | Third exit | Fourth exit |
| --- | ---: | ---: | ---: | ---: |
| 01 | 1–2 | 1–2 | 1 | 1 |
| 02 | 3–4 | 3–4 | 2–3 | 1–2 |
| 03 | 3–4 | 3–4 | 2–3 | 2–3 |
| 04–06 | 3–4 | 3–4 | 3 | 2–3 |
| 07–12 | 4–5 | 3–4 | 3–4 | 2–3 |
| 13–18 | 4–5 | 4–5 | 3–4 | 3 |
| 19–24 | 5–6 | 4–5 | 4 | 3–4 |
| 25–30 | 5–7 | 5–6 | 4–5 | 3–4 |

Each range refers to the easiest possible next exit from the tested position. Prove the lower bound and demonstrate a winning continuation within the upper bound. Keep the existing first-exit swipe bands as separate goals. Report conflicts rather than silently reducing the helper count. For example, five target-piece swipes and four distinct helpers already require at least nine swipes.

On a board with six goal pieces and no movable rocks, the fourth exit has at most two possible helpers. A seventh goal piece adds one potential helper. Check the actual supply of movable, independently controlled pieces for every variant. If a target is infeasible, retry the layout, then report the constraint for design review.

### Build a sequence of decisions

1. **First exit** — Break every easy path. Give the player a visible pocket and a reason to choose which pieces move into it.
2. **Second exit** — Make the space just freed useful, while a remaining piece still controls the next gate.
3. **Third exit** — Have the second removal expose a crossing. Require the player to move a parked blocker again or find another route through the crossing.
4. **Fourth exit** — Make two pieces compete for the same pocket. A poor parking choice should be recoverable. Avoid forced back-and-forth movement that adds no decision.
5. **Later exits** — Continue checking after every removal. Require at least one meaningful setup per exit until only the final quarter of goal pieces remains, rounded up. Reserve consecutive easy clears for that finish. With six or seven pieces this leaves the final two as the payoff.

### How revision 3 checks alternative play

Boards are 6 to 8 cells across. Gates appear on all four sides. Every shape fits inside a 3 by 3 box. The generator packs compact pieces around a central obstacle, tries extra cells for elbows, T and zigzag pieces, then opens parking recesses where verification still passes. The saved seeds in frontend/scripts/compact-seeds.json reproduce the catalog.

For each piece, the verifier enumerates translations allowed by walls and movement restrictions. It checks pairs with other pieces removed. Every legal play must still be possible with fewer obstacles. During the protected stages a linked pair is one rigid shape. The rear piece cannot exit before its partner. Ice and locks hold a piece at its starting position while active.

The verifier discards positions that lack a compatible placement for a neighboring piece in the generator order. This leaves a conservative set of possible alignments. It rejects a board if another piece might reach a matching gate in a protected stage. Both layers of a nested piece must align at the same position.

A helper is mandatory if none of its possible positions at the previous removal remain possible at the next gate alignment. The game engine replays every winning route at 1,450 ms per input. The first four stages must meet the helper lower bounds exactly and the opening must attain the swipe bound. Later swipe counts are examples of winning routes. Use physical phone playtests to assess repetition, length and timer pressure.

Revision 3 replaces oversized assignments and their layout-specific checkpoints. Existing completion history, settings and unlocks remain in browser storage.

### Verification and rollout checklist

- [ ] Audit the current layouts before changing the generator. Record each stage's starting position, first removable candidates, minimum distinct helpers, minimum swipes, helper IDs, route and one alternative parking choice. Measure minimum swipes separately from minimum helpers.
- [ ] Run the actual one-cell engine from the start and immediately after each full removal. Reset the helper count between exits. Track the board and set of independently moved pieces in the search. For each candidate, exhaust cheaper helper combinations before accepting the minimum. A timeout is inconclusive.
- [ ] Test alternate removal orders and parking choices through at least the fourth exit. Include paths that prepare two exits early. Record both the cost of advance preparation and the fresh work after each removal. Reject cheap bypasses on viable routes. Flag earned consecutive clears for review when substantial work was done in advance. Never count one move twice.
- [ ] For Thin Ice, reproduce the reported 12-move situation. Search whether purple can go left, down and right unaided, what earlier moves opened the lane, and whether another piece offers an easier shortcut. Distinguish a freely available route from one the player had to earn.
- [ ] Pilot 01, 02, 03, 04, 07, 15 and 30. Verify every opening target and inspect the third and fourth exits on a phone without hints. Record any infeasible ranges and proposed changes before broad rollout.
- [x] Apply accepted checks to every bundled and live candidate. Require a complete replay with valid gates, locks, layers, links and timer margins. Keep unverified candidates out of the approved pool. Use verified fallbacks when browser search runs out of time.
- [x] Update the atlas, replay fixtures, profile rules and difficulty report together. Retire obsolete saved layouts by revision, preserving completion and unlocks. Test both fresh and returning profiles across all chapters.

## Previous implementation notes and original brief

The sections below describe earlier work. Their reported results do not prove compliance with the revised targets above.


## Returning players and Level 03

The original One Way board lets the red bar exit with six downward swipes. Legacy layouts for 03 through 06 are retired on load. Existing completion and unlock history stay intact. Only the incompatible board's checkpoint and swipe score expire. Generated assignments remain pinned.

On all ten current Level 03 starts, check every pair of pieces with the gameplay engine. No pair can reach an exit by itself. The earliest full exit takes 9 to 10 swipes. An open lane after the player moves blockers is expected. The opening check applies to the initial state.

## Level 01 playtest build

First Steps teaches a single blocker. No piece can exit alone. The shortest opening takes seven swipes. Slide red down four cells, park the violet square one cell right, then slide red right and down through its gate. After that clear, every remaining piece still needs help. Move the mint L left to create space for the mint square.

The full replay takes 40 swipes. The previous First Steps checkpoint and swipe record expire independently of Cross Traffic. Completion and unlock history carry over.

## Level 02 playtest build

Cross Traffic now has six pieces on a 6×6 board. The shortest first exit takes eight swipes. Search with all 15 possible pairs confirms no piece can leave alone or with just one helper.

1. Lower pink and red one cell each. Lower mint into the space red vacated. Slide the upper violet L right five times including the exit. Parking pink above its start instead leaves the top lane blocked and costs two swipes to correct.
2. No remaining piece can leave alone in this position. Lift mint twice to give pink room to move left and down to its gate. The blue L must also move to make space for red.
3. The [40-swipe replay](level-atlas.html) finishes with four consecutive violet swipes. This is a verified route, with no claim of optimal total length.

Existing unlocks remain available. The old Level 02 checkpoint and swipe record are retired. Next, watch a new player on a phone before changing other boards. Check whether they spot the shared space without a hint and whether the final clear feels earned.

## Original design brief

## What the screenshot shows

The screenshot is eight moves into level 02. The upper purple L has a long, empty lane to its matching gate. Five right swipes look like five moves in the counter, but the player makes just one decision. The blue L also appears to have a straight route. Check the lighter cell below its path against the board mask. If that cell is a wall, the player needs to recognize it as a wall before swiping.

The [previous distance audit](swipe-audit.md) measures how far pieces travel. Its reference solution lets every piece achieve its shortest individual distance. That is useful for checking movement, but it rewards layouts where players can clear one block at a time without rearranging the others. Retire the requirement that every block must achieve its unobstructed minimum in the same solution.

## Level 02 acceptance target

Use **5–10 total one-cell swipes to the earliest possible first exit** as the opening difficulty target. Count every block moved, including the outward swipe through the gate. Keep the previous per-piece travel figures as a separate measure. The target describes the opening puzzle, not the whole level.

Use these checks to review Cross Traffic.

- No colored block can leave the starting board alone, even if it turns corners.
- Every route to the first exit requires moving at least two other pieces. Check every possible first exit, including the easiest alternative.
- The shortest opening takes at least five swipes. At least one opening takes ten or fewer and still allows the entire board to be solved.
- Require a real choice about where to park a blocker. An understandable wrong choice should cost a few extra moves and be recoverable.
- After the first clear, at least one more rearrangement is necessary before the player can finish. Save a short run of easy exits for the payoff.

## Proposed redesign of Cross Traffic

Keep the 6×6 footprint for the first draft. Build around the two highlighted routes. These are placement goals to verify, not a solved layout.

1. **Break the purple lane.** Place the end of the pink bar inside the purple L’s swept path. Leave a visible pocket where the player can park it. Check the L’s entire shape so its empty corner cannot slip around the bar.
2. **Make the pocket useful to two blocks.** Let the mint L occupy part of the space pink needs. Moving mint frees pink, but parking mint in the wrong direction blocks blue’s next turn.
3. **Give blue its own problem.** Offset the blue gate or the blue L by one row. Use the red square to control the space blue needs for alignment. Keep a way to reposition red after purple leaves.
4. **Check the other purple piece.** It shares an exit and may provide a shortcut. Test it and every other clearable piece before accepting the layout.
5. **Keep the board readable.** Use interlocking silhouettes, staggered openings and small shared pockets. Remove unused straight corridors. Leave enough visible space to suggest the first useful move. Avoid decorative clutter, extra timers or arbitrary locks.

An example opening budget is two mint swipes to free the pocket, two pink swipes to park the bar and four purple swipes to exit. That makes eight swipes across three pieces. The actual layout must prove the sequence is legal and that no easier bypass exists.

## How to verify difficulty

| Check | Evidence to record |
| --- | --- |
| Shortest opening | Search all legal one-cell moves in increasing depth until the first exit. Record the minimum and all pieces that can exit at that depth. |
| Required helpers | Freeze every piece except the proposed exiting piece, then allow it one helper at a time. Repeat for every candidate. If any pair can produce an exit, the two-helper requirement fails. |
| Meaningful choices | Record the correct parking spot, one plausible wrong spot, what it blocks and how the player recovers. |
| Midgame shortcuts | Revisit the screenshot’s eight-move situation. Review reachable early states and the board after each removal. Flag long open lanes that appear without deliberate setup. |
| Full solution | Replay a complete winning route with the real engine. Confirm exact gate width, collision checks, undo, restart and hints. Treat a search timeout as inconclusive. |
| Human playtest | Watch a new player without hints. Ask which piece they moved first and why. Look for recognition of the dependency, then a satisfying clear. Separate confusion about the artwork from difficulty solving the puzzle. |

## Rollout after level 02

- **Level 01** — Teach one blocker and one clear parking spot. Keep the existing 5–8 step travel goal where practical.
- **Levels 02–06** — Vary the order of blockers, shared pockets and changes of direction. Use Cross Traffic as the first benchmark.
- **Levels 07–14** — Make thawing, keys and layers open specific routes. Verify players cannot ignore the new mechanic and clear most of the board first.
- **Levels 15–24** — Add competing uses for the same space, linked movement and decisions that matter after the first exit.
- **Levels 25–30** — Preserve the 15–25 step goal for level 30 while testing the planning required between moves. Balance the puzzles without clocks first, then tune deadlines using real play sessions.

For each revision, update the [level atlas](level-atlas.html), campaign notes, replay fixtures and difficulty report together. Keep completion and unlock history. Separate records and checkpoints for changed layouts. Review level 02 on a phone before applying its approach to the remaining boards.

