# Slidepop competitive research
29 December 2026 · Campaign and strategy pilot · Research only

**Recommendation** Fix the drag rendering first. Then test whether the opening puzzle gives players a satisfying decision soon enough, and whether solving the hardest part leads to a quick finish. Use the existing mastery feedback to make the connection visible. A replay record only matters once the first solve is enjoyable.

## Which games are performing well?

Two direct competitors have comparable recent commercial estimates. Two others show established interest in calmer or mastery-based play. The figures answer different questions.

| Game | Evidence of traction | What to examine |
| --- | --- | --- |
| [Block Out! – Color Sort Puzzle](https://apps.apple.com/us/app/block-out-color-sort-puzzle/id6752672568) · Grand Games | Q3 2026 estimated 28.9M downloads and $20.7M in-app purchase revenue, up 35% in revenue from Q2 | How a move changes the next decision |
| [Color Block Jam](https://play.google.com/store/apps/details?id=com.GybeGames.ColorBlockJam) · Rollic | Q3 2026 estimated 5M downloads and $19.2M in-app purchase revenue, down 4% in revenue from Q2 | How a crowded board turns into a satisfying finish |
| [Maze Escape: Block Puzzle](https://play.google.com/store/apps/details?gl=us&hl=en&id=com.fiogonia.maze) · Fiogonia | 1M+ cumulative Google Play downloads | Whether thoughtful play can sustain an exit puzzle without a countdown |
| [Unblock Me](https://play.google.com/store/apps/details?hl=en-US&id=com.kiragames.unblockmefree) · Kiragames | 50M+ cumulative Google Play downloads | How to offer a second goal to players who enjoy improving a solution |

[AppMagic estimates reported by GameDev Reports, 26 November 2026](https://gamedevreports.substack.com/p/appmagic-top-10-hybrid-casual-puzzles) put Block Out! second and Color Block Jam fifth by in-app purchase revenue in the hybrid casual puzzle ranking for July–September. These are estimates across the App Store and Google Play. They exclude ad revenue. Google Play download thresholds are cumulative and Android-only. None of these figures establishes player satisfaction, retention, or the effect of any particular feature.

## What happens during play?

### 1. Block Out! · Give the player a noticeable change to the board

[Grand Games describes](https://play.google.com/store/apps/details?id=com.grandgames.catblockjam) moving elevators and generators alongside matching doors. An action can alter what becomes available next. In [US store reviews](https://apps.apple.com/us/app/block-out-color-sort-puzzle/id6752672568), some players enjoy exploring different solutions or praise movement, while others report difficulty controlling pieces under tight deadlines. These are individual accounts.

**Slidepop experiment** Use the existing key and ice rules. When a key exits, update the affected lock in place. Show “Lock 2 → 1” on a partial change and “Lock opened” when the piece actually becomes movable. Let the next swipe start immediately. Avoid introducing elevators until players can identify the effects of the obstacles already on screen.

### 2. Color Block Jam · Let the solution change the pace

A [PlayTruffle walkthrough of Level 69](https://playtruffle.com/insights/why-color-block-jam-works-puzzle-game-design-in-three-acts/) describes three phases. Find the first opening, work through smaller obstructions, then release a central bottleneck so the remaining pieces can leave quickly. The playthrough reports that planning time before the first move is free. This is one observed level and build.

[Rollic’s obstacle guide](https://rollic.helpshift.com/hc/en/24-color-block-jam/faq/1234-obstacles-in-color-block-jam/?p=android) ties specific pieces to specific consequences. Its [Canyon Chase](https://rollic.helpshift.com/hc/en/24-color-block-jam/faq/1253-canyon-chase-1764768675/?p=web) streak competition opens at level 66 and [Block Heist](https://rollic.helpshift.com/hc/en/24-color-block-jam/faq/1254-block-heist-1764768607/?p=ios) at level 100. Those thresholds illustrate how much play the core puzzle is expected to support before these particular events appear.

**Slidepop experiment** Give one early board a clear turning point. For example, moving a blocker makes a key reachable, the key opens a short lane, and two pieces are lined up to leave. Use the existing rules. Let players perform the last moves themselves. Compare against an equally sized board with a longer cleanup.

### 3. Maze Escape · Make an untimed board attractive to solve

[Fiogonia](https://play.google.com/store/apps/details?hl=en&id=com.fiogonia.maze) emphasizes same-color exits, patterned arrangements and a timer-free experience. Its install threshold demonstrates reach for that combination. It does not establish the causal value of symmetry or the absence of a timer.

**Slidepop experiment** Keep the pilot calm. Compare two layouts with similar solution lengths, one with a visually legible lane and one more visually crowded. Ask players which block they would move first and why. Preserve shape and symbol cues for players who cannot distinguish colors.

### 4. Unblock Me · Make improvement optional

[Unblock Me](https://play.google.com/store/apps/details?id=com.kiragames.unblockmefree) focuses on freeing one red block. Its Relax and Challenge modes make it an adjacent comparison. [Kiragames’ FAQ](https://www.kiragames.com/faq.html) describes earning hints through three-star results in Challenge and Daily Puzzle modes.

**Slidepop experiment** Keep Next level available after any valid clear. On the same layout, offer “25 moves · 3 fewer than your best of 28”. Show a neutral result on a slower run. Never label a reference route optimal. Keep pilot records local to the session and exclude automated Replay and partial takeovers.

## What the current Slidepop routes reveal

I replayed the stored solutions through the current engine. All 19 ended with zero clearable pieces. The opening campaign pool is selected from the ten Level 1 starters. The pilot uses nine boards across Levels 7–9.

| Reference-route observation | Campaign Level 1 | Strategy pilot |
| --- | ---: | ---: |
| Layouts checked | 10 | 9 |
| Total steps across routes | 743 | 669 |
| Single route length | 64–88 | 68–86 |
| First exit on step | 5–8 | 7–13 |
| Longest gap between successive exits | 21 steps | 16 steps |
| Steps after the penultimate exit | 6–14 | 5–10 |
| Same piece and direction as immediately preceding step | 385 (51.8%) | 234 (35.0%) |
| Longest uninterrupted run of that kind | 5 | 5 |

**Interpretation** The opening campaign routes have more repetition than the strategy pilot routes, despite their earlier position. A player may know exactly what to do and still have to perform several identical gestures. This is a plausible source of perceived sluggishness alongside the [measured canvas cost](2026-12-29-slidepop-mastery-design.md). These are valid reference solutions, not shortest paths or actual player sessions. An exit gap may include useful setup moves. Competitors were researched through public material and were not benchmarked on the same hardware.

**Reproduction** From frontend, join src/game/puzzles/starters.json entries with board.L equal to 1 to tests/fixtures/pool-routes.json by id. For pilot/strategy/boards.json use each entry’s route. Begin with board.P, call play(board, pieces, move) from src/game/engine.ts for each step and replace pieces with the returned pieces. Record 1-based step numbers with an exit. Count a repeat when both id and d equal the previous move within that route. Confirm remaining(pieces) is zero at the end. See src/game/puzzles/catalog.ts for starter selection.

## Recommended experiments in order

1. **Rendering first.** Follow the [existing implementation plan](../plans/2026-12-29-slidepop-mastery.md). Keep the boards identical. Verify frame times and fast consecutive legal swipes on a phone. Do not credit puzzle changes for a rendering improvement.
2. **Reward an actual consequence.** With responsive movement held constant, compare the current counters against a single contextual message for locks, ice and nested layers. Ask what changed without naming the mechanic. Check whether players can act again immediately.
3. **Shorten the work after the insight.** Use a playtest-only Level 1 variant. Target a first exit in 3–5 steps and a final piece already within 2–4 legal steps of its gate. These are test hypotheses, not competitor benchmarks. Keep the same piece count and one-cell movement. Validate solvability and check design constraints before proposing campaign changes. Preserve the pilot’s deliberate opening challenge.
4. **Test replay value.** Compare a plain completion screen with a same-layout personal-best comparison. Keep both Replay and Next easy to find. Observe voluntary replays, advances and exits separately. Choosing Next can also mean the player wants to keep playing.

For a small directional playtest, recruit 6–8 people, alternate which version they see first, and use matched layouts to reduce memorization. Record time to first exit, repeated gestures, accidental moves, time from the player's stated solution to the final clear, and what they say felt satisfying or tedious. Check whether the shorter board still requires a meaningful decision. A small playtest can reveal friction but cannot establish a retention lift.

**Defer** More particles, mandatory streaks, consumable lives, paid retries, and changes to movement or score counting. If repeated swipes remain a complaint after the first three tests, separately evaluate a continuous straight drag with one legal engine step per cell. That would require an explicit control and scoring decision.

