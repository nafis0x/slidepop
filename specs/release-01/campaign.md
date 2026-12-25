# Release 01 · Campaign and rules

[Implementation plan](README.md) · [Open the interactive atlas](level-atlas.html) · [Shared mechanics](../game-contract.md)

The atlas is a standalone planning document. Open it in a browser, select any level and scrub the solution slider. Letters identify pieces for review. Repeated letters belong to one connected shape. The production artwork will use color, symbols, contours and modifier badges.

## Progression

Use six chapters. Only the first three levels are beginner puzzles. Level 01 is available on first visit. Winning a campaign puzzle unlocks the next one. The player can revisit completed levels. Continue resumes the active untimed puzzle or opens the next available one. Practice allows experimentation on unlocked levels without changing records. The atlas allows unrestricted review of all 30.

| Chapter | Levels | Design intent |
| --- | --- | --- |
| First Moves | 01–03 | Learn alignment, helpers and axis restrictions. |
| Tight Spaces | 04–06 | Plan parking and reuse shared lanes. |
| Dependencies | 07–12 | Teach ice, stripes, keys and a second layer. Distinguish a partial clear from a removal. |
| Layers and links | 13–18 | Alternate route planning with restrictions. Introduce links on a board without locks or a timer. |
| Combinations | 19–24 | Use shared space, deliberate parking and keys in different lanes. Give the player quiet time to plan. |
| Finale | 25–30 | Start by locating the bomb and planning its route. Later, unlocking and clearing a lane become part of the rescue. Finish with all ten mechanics. |

The board can be dense without requiring pixel-perfect dragging. Put empty cells where the player can actually use them. Reward a clever setup with several rapid clears. Test whether the player can explain what they opened up. Increase logical depth before tightening clocks.

## Level-by-level design

The moves column counts individual swipes on one checked route. See [per-block measurements](swipe-audit.md). It sets neither a score target nor a move cap. Fill is occupied cells divided by playable cells, including movable obstacles. Playtest difficulty independently of board size.

| Level | Grid | Fill | Moves | Intended route and payoff |
| --- | --- | --- | --- | --- |
| 01 · First Steps | 6×6 | 56% | 40 | Slide red down four cells. Move violet right to open the red gate. Route counts A 8, B 6, C 6, D 6, E 8, F 6. |
| 02 · Cross Traffic | 6×6 | 58% | 40 | Lower pink and red, then mint. The upper violet L exits on swipe 8. Route counts A 5, B 6, C 7, D 7, E 9, F 6. |
| 03 · One Way | 7×7 | 50% | 44 | Start with A down. Minimum swipes by piece · A 6, B 6, C 6, D 6, E 6, F 7, G 7. |
| 04 · Corner Shop | 7×7 | 78% | 51 | Start with A up. Minimum swipes by piece · A 6, B 6, C 7, D 7, E 6, F 10, G 9. |
| 05 · Parking Space | 7×7 | 60% | 48 | Start with X right. Minimum swipes by piece · A 6, B 6, C 6, D 6, E 7, F 7, G 9. |
| 06 · Split Lane | 7×7 | 60% | 54 | Start with X down. Minimum swipes by piece · A 8, B 7, C 7, D 7, E 8, F 8, G 8. |
| 07 · Thin Ice | 7×7 | 62% | 60 | Start with A left. Minimum swipes by piece · A 7, B 7, C 7, D 7, E 9, F 8, G 8, H 7. |
| 08 · Two Below | 8×8 | 52% | 62 | Start with A left. Minimum swipes by piece · A 7, B 7, C 7, D 8, E 9, F 8, G 7, H 9. |
| 09 · Candy Stripe | 8×8 | 55% | 74 | Start with X left. Minimum swipes by piece · A 8, B 8, C 9, D 9, E 11, F 8, G 12, H 8. |
| 10 · Turn the Key | 8×8 | 53% | 71 | Start with A left. Minimum swipes by piece · A 8, B 9, C 9, D 8, E 9, F 11, G 8, H 9. |
| 11 · Two Systems | 8×8 | 55% | 67 | Start with A left. Minimum swipes by piece · A 8, B 8, C 8, D 9, E 8, F 8, G 9, H 9. |
| 12 · Second Skin | 8×8 | 57% | 93 | Start with A up. Minimum swipes by piece · A 9, B 9, C 9, D 11, E 10, F 9, G 11, H 11, I 14. |
| 13 · Leave It Be | 8×8 | 55% | 91 | Start with X down. Minimum swipes by piece · A 9, B 10, C 12, D 9, E 9, F 9, G 10, H 10, I 12. |
| 14 · Double Turn | 8×8 | 53% | 87 | Start with A right. Minimum swipes by piece · A 9, B 10, C 9, D 9, E 9, F 9, G 10, H 11, I 11. |
| 15 · Together | 8×8 | 47% | 73 | Start with A down. Minimum swipes by piece · A 10, B 10, C 10, D 11, E 10, F 11, G 10, H 11. |
| 16 · Tandem | 9×9 | 47% | 86 | Start with A right. Minimum swipes by piece · A 10, B 10, C 10, D 10, E 10, F 12, G 12, H 11, I 12. |
| 17 · Three Knots | 9×9 | 48% | 101 | Start with X right. Minimum swipes by piece · A 11, B 11, C 12, D 12, E 11, F 12, G 16, H 14, I 15. |
| 18 · Same Shade | 9×9 | 50% | 114 | Start with A down. Minimum swipes by piece · A 11, B 11, C 13, D 12, E 12, F 13, G 17, H 13, I 12. |
| 19 · Long Return | 9×9 | 46% | 111 | Start with A left. Minimum swipes by piece · A 11, B 11, C 13, D 11, E 11, F 12, G 11, H 12, I 19. |
| 20 · Switchback | 9×9 | 42% | 117 | Start with X down. Minimum swipes by piece · A 12, B 12, C 12, D 12, E 14, F 12, G 15, H 14, I 12, J 13. |
| 21 · Delayed Bloom | 9×9 | 48% | 152 | Start with A left. Minimum swipes by piece · A 13, B 14, C 12, D 12, E 14, F 14, G 16, H 20, I 17, J 20. |
| 22 · Passing Lane | 9×9 | 38% | 102 | Start with X down. Minimum swipes by piece · A 12, B 12, C 12, D 13, E 13, F 13, G 12, H 13, I 14. |
| 23 · Hold the Center | 10×10 | 46% | 166 | Start with A right. Minimum swipes by piece · A 13, B 13, C 16, D 16, E 19, F 15, G 20, H 20, I 13, J 21. |
| 24 · Full House | 10×10 | 41% | 131 | Start with X left. Minimum swipes by piece · A 13, B 14, C 13, D 16, E 13, F 15, G 13, H 18, I 14, J 15. |
| 25 · Short Fuse | 10×10 | 43% | 135 | Start with A right. Minimum swipes by piece · A 13, B 13, C 13, D 14, E 13, F 13, G 13, H 14, I 13, J 16. |
| 26 · Rescue Run | 10×10 | 39% | 142 | Start with X right. Minimum swipes by piece · A 18, B 15, C 14, D 14, E 14, F 16, G 14, H 19, I 14, J 17. |
| 27 · Gold Rush | 9×9 | 42% | 168 | Start with A right. Minimum swipes by piece · A 14, B 14, C 16, D 15, E 17, F 16, G 17, H 15, I 21, J 23. |
| 28 · Two Keys Left | 10×10 | 37% | 134 | Start with X up. Minimum swipes by piece · A 15, B 14, C 14, D 15, E 14, F 14, G 15, H 15, I 16, J 17. |
| 29 · Last Link | 10×10 | 39% | 149 | Start with A down. Minimum swipes by piece · A 16, B 15, C 17, D 16, E 15, F 16, G 15, H 20, I 18, J 19. |
| 30 · Grand Finale | 10×10 | 28% | 129 | Start with X right. Minimum swipes by piece · A 15, B 15, C 17, D 18, E 22, F 25, G 15, H 16. |

## Proposed rules for production replay

These resolve open items for the draft campaign. They are specific design choices for Slidepop.

- Each swipe, mouse flick or arrow press moves one cell. An outward step counts once. Linked partners each travel one cell on the same action. A change of direction needs another move. A tap, cancellation, zero displacement or illegal instruction costs nothing. No rotation, pushing or diagonal travel.
- Each shape is the union of its occupied cells. Validate every intermediate position. A gate must exactly match the complete perpendicular projection of the shape along the path. A block aligned at the edge remains until the player moves outward. The first legal outward step commits the whole exit. The renderer then masks the full departure through that gate.
- Validate the moving group against the old state as a unit. Ignore old cells vacated by its members. For a linked exit, advance the surviving member by the full committed displacement, remove the exiting member and release the link. If multiple members qualify together, resolve all legal exits as one batch in stable ID order. One illegal crossing stops the batch.
- A striped gate admits a matching plain or striped piece. A plain gate rejects stripes. Gray obstacles move, block others and never leave. Their presence cannot prevent victory once all colored pieces leave.
- For this campaign a nested piece keeps the same shape at its last legal anchor when peeled. Change its active color. A peel cannot decrement ice, release keys or reduce the remaining count. Show the upcoming color before the move.
- Each complete removal reduces each eligible frozen counter by one. Every key removal also decrements each global lock by one. Clamp at zero. A locked bomb counts down from attempt start. Unlocking changes only mobility. A bomb is safe only upon full removal.
- Apply one transaction per move. Check the clock first, validate movement, commit positions, resolve layers and removals, cancel removed bombs, apply counters, release links, evaluate victory, then notify the UI and save. One sound per successful action. Ignore callbacks from superseded attempts.
- Undo restores the prior geometry, modifiers, layers and links without adding time. If it restores a bomb, evaluate its original deadline immediately. Count the number of remaining committed actions in the current solution. Track undo use separately. Restart creates a fresh attempt. A temporarily blocked gate is never automatic failure.
- Use a monotonic clock and an explicit Ready action before timed attempts. At an equal timestamp, expiration wins. Time continues through ordinary help and backgrounding during a timed run. Entering [Tutorials](tutorials.md) explicitly suspends the unranked campaign board and both clocks until the player resumes. On visibility return, evaluate running deadlines before accepting input. A closed timed attempt returns to Ready on reload. Never grant a clear from a stored terminal animation.
- Proposed untimed practice on all unlocked boards disables both bomb failure and the main timer and labels this clearly. Campaign clears on 25–30 require active clocks. Keep practice records separate. Provide a replayable bomb lesson before starting 25.

## Timing candidates

| Level | Bomb | Fuse | Main | Defused on action | Reference duration |
| --- | --- | --- | --- | --- | --- |
| 25 | H | 296s | 435s | 106 | 195.75s |
| 26 | G | 296s | 456s | 106 | 205.90s |
| 27 | H | 343s | 534s | 124 | 243.60s |
| 28 | G | 286s | 432s | 102 | 194.30s |
| 29 | F | 267s | 477s | 95 | 216.05s |
| 30 | D | 192s | 417s | 66 | 187.05s |

The reference clock assumes 1.2 seconds per decision plus 0.25 seconds per cell, including the outward step. This synthetic check only verifies that the example route fits the proposed deadlines at that pace. It cannot measure a person's thinking or touch speed. Test on real devices before setting any launch values. If players understand the route but lose during careful dragging, extend the clock. If they cannot identify the next dependency, improve the layout or tutorial first.

## Data contract for the atlas

The self-contained HTML embeds one JSON array in the script element with ID `blueprints`. Read its text as JSON during import. Keep the checker's implementation independent of the production engine. The atlas contains the initial position, gates, flags, clocks, teaching note, test and every move for each board. No external data is required.

| Field | Meaning and conversion |
| --- | --- |
| L, title, N | Campaign number, display title and side length. Assign stable IDs such as `campaign-01`, revision 1, schema 1 and rules 1. Keep the production engine able to accept rectangular dimensions. |
| walls | Flattened zero-based blocked cells. Decode x as index modulo N and y as floor(index / N). Boundary exclusions shape the outer tray. Enclosed exclusions are fixed islands. |
| P | Array of pieces. Each id is unique inside the level. Use absolute [x,y] cell pairs from the upper left. Derive the top-left bounding anchor, then subtract it from each pair for local offsets. The anchor itself may be empty. |
| Piece properties | color, optional axis H or V, rock, ice count, key, lock count, stripe, link, nest with inner color, bomb seconds. The single linked pair on a board shares a group ID. Missing fields are inactive. |
| gates | dir U/D/L/R, zero-based s, length len, color and optional stripe. U/D spans columns from the left. L/R spans rows from the top. Generate unique IDs per gate. The legend uses one-based positions for readers. |
| seq | Ordered test fixtures only. id is the dragged piece, d the direction and n the displacement. Optional exit is the crossing piece ID, which can be its partner. Optional layer marks a peel. Treat color, exit and layer as expected results, never as instructions to bypass the engine. |
| limit, lesson, test | Optional main-clock seconds, designer walkthrough and a level-specific regression case. Keep walkthroughs and tests outside player-facing level files. |

## Content review before release

1. The atlas checks a witness route for each board, including intermediate occupancy, gate fit, modifier restrictions, remaining objectives and synthetic deadlines. It does not enumerate every possible branch or prove an optimal solution.
2. Recheck every route with the independent production engine. For each level run its specific regression below, an alternative legal opening where available, undo, restart, replay and a negative case at a gate. Test the solver from changed states.
3. Watch people play without showing the route. Record where they hesitate, what they think the obstacle does and whether the last few moves feel earned. Flag an advanced level if repeated straight exits bypass its main idea. Revise and recheck before assigning final difficulty.
4. Keep the release within the requested range of 25–30. Target all 30. If a board fails review, fix it or replace it while preserving the teaching sequence. Keep stable IDs and bump revisions when the geometry or rules change.

### Level-specific regression cases

- **01** — Each swipe advances one cell. Verify all 35 swipes and the last exit by F.
- **02** — Each swipe advances one cell. Verify all 37 swipes and the last exit by F.
- **03** — Each swipe advances one cell. Verify all 44 swipes and the last exit by G.
- **04** — Each swipe advances one cell. Verify all 51 swipes and the last exit by G.
- **05** — Each swipe advances one cell. Verify all 48 swipes and the last exit by G.
- **06** — Each swipe advances one cell. Verify all 54 swipes and the last exit by G.
- **07** — Each swipe advances one cell. Verify all 60 swipes and the last exit by H.
- **08** — Each swipe advances one cell. Verify all 62 swipes and the last exit by H.
- **09** — Each swipe advances one cell. Verify all 74 swipes and the last exit by H.
- **10** — Each swipe advances one cell. Verify all 71 swipes and the last exit by H.
- **11** — Each swipe advances one cell. Verify all 67 swipes and the last exit by H.
- **12** — Each swipe advances one cell. Verify all 93 swipes and the last exit by I.
- **13** — Each swipe advances one cell. Verify all 91 swipes and the last exit by I.
- **14** — Each swipe advances one cell. Verify all 87 swipes and the last exit by I.
- **15** — Each swipe advances one cell. Verify all 73 swipes and the last exit by H.
- **16** — Each swipe advances one cell. Verify all 86 swipes and the last exit by I.
- **17** — Each swipe advances one cell. Verify all 101 swipes and the last exit by I.
- **18** — Each swipe advances one cell. Verify all 114 swipes and the last exit by I.
- **19** — Each swipe advances one cell. Verify all 111 swipes and the last exit by I.
- **20** — Each swipe advances one cell. Verify all 117 swipes and the last exit by J.
- **21** — Each swipe advances one cell. Verify all 152 swipes and the last exit by J.
- **22** — Each swipe advances one cell. Verify all 102 swipes and the last exit by I.
- **23** — Each swipe advances one cell. Verify all 166 swipes and the last exit by J.
- **24** — Each swipe advances one cell. Verify all 131 swipes and the last exit by J.
- **25** — Each swipe advances one cell. Verify all 135 swipes and the last exit by J.
- **26** — Each swipe advances one cell. Verify all 142 swipes and the last exit by J.
- **27** — Each swipe advances one cell. Verify all 168 swipes and the last exit by J.
- **28** — Each swipe advances one cell. Verify all 134 swipes and the last exit by J.
- **29** — Each swipe advances one cell. Verify all 149 swipes and the last exit by J.
- **30** — Each swipe advances one cell. Verify all 129 swipes and the last exit by H.

