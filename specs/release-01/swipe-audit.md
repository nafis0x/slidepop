# Release 01 · Swipe audit

[Inspect the boards and letter IDs](level-atlas.html) · [Campaign rules](campaign.md)

Across 30 boards, 258 clearable pieces have a checked minimum distance. The full reference routes use 2892 player swipes.

A successful swipe, mouse flick or arrow press moves one cell. The last outward step counts. A nested piece includes both layers. A linked step counts once for the player and once toward the distance of each partner. Movable gray obstacles have no goal and count only toward the route total.

The target lower and upper limits are rounded linear interpolations from 5–8 to 15–25. Each piece must stay inside its level’s interval. The top of the interval is a ceiling, not a compulsory score.

| Level | Target | Measured | Lower bound per piece | Route swipes |
| --- | --- | --- | --- | --- |
| 1 | 5–8 | 6–8 | A 6, B 6, C 6, D 6, E 8, F 6 | 40 |
| 2 | 5–9 | 5–7 | A 5, B 6, C 5, D 7, E 5, F 6 | 40 |
| 3 | 6–9 | 6–7 | A 6, B 6, C 6, D 6, E 6, F 7, G 7 | 44 |
| 4 | 6–10 | 6–10 | A 6, B 6, C 7, D 7, E 6, F 10, G 9 | 51 |
| 5 | 6–10 | 6–9 | A 6, B 6, C 6, D 6, E 7, F 7, G 9 | 48 |
| 6 | 7–11 | 7–8 | A 8, B 7, C 7, D 7, E 8, F 8, G 8 | 54 |
| 7 | 7–12 | 7–9 | A 7, B 7, C 7, D 7, E 9, F 8, G 8, H 7 | 60 |
| 8 | 7–12 | 7–9 | A 7, B 7, C 7, D 8, E 9, F 8, G 7, H 9 | 62 |
| 9 | 8–13 | 8–12 | A 8, B 8, C 9, D 9, E 11, F 8, G 12, H 8 | 74 |
| 10 | 8–13 | 8–11 | A 8, B 9, C 9, D 8, E 9, F 11, G 8, H 9 | 71 |
| 11 | 8–14 | 8–9 | A 8, B 8, C 8, D 9, E 8, F 8, G 9, H 9 | 67 |
| 12 | 9–14 | 9–14 | A 9, B 9, C 9, D 11, E 10, F 9, G 11, H 11, I 14 | 93 |
| 13 | 9–15 | 9–12 | A 9, B 10, C 12, D 9, E 9, F 9, G 10, H 10, I 12 | 91 |
| 14 | 9–16 | 9–11 | A 9, B 10, C 9, D 9, E 9, F 9, G 10, H 11, I 11 | 87 |
| 15 | 10–16 | 10–11 | A 10, B 10, C 10, D 11, E 10, F 11, G 10, H 11 | 73 |
| 16 | 10–17 | 10–12 | A 10, B 10, C 10, D 10, E 10, F 12, G 12, H 11, I 12 | 86 |
| 17 | 11–17 | 11–16 | A 11, B 11, C 12, D 12, E 11, F 12, G 16, H 14, I 15 | 101 |
| 18 | 11–18 | 11–17 | A 11, B 11, C 13, D 12, E 12, F 13, G 17, H 13, I 12 | 114 |
| 19 | 11–19 | 11–19 | A 11, B 11, C 13, D 11, E 11, F 12, G 11, H 12, I 19 | 111 |
| 20 | 12–19 | 12–15 | A 12, B 12, C 12, D 12, E 14, F 12, G 15, H 14, I 12, J 13 | 117 |
| 21 | 12–20 | 12–20 | A 13, B 14, C 12, D 12, E 14, F 14, G 16, H 20, I 17, J 20 | 152 |
| 22 | 12–20 | 12–14 | A 12, B 12, C 12, D 13, E 13, F 13, G 12, H 13, I 14 | 102 |
| 23 | 13–21 | 13–21 | A 13, B 13, C 16, D 16, E 19, F 15, G 20, H 20, I 13, J 21 | 166 |
| 24 | 13–21 | 13–18 | A 13, B 14, C 13, D 16, E 13, F 15, G 13, H 18, I 14, J 15 | 131 |
| 25 | 13–22 | 13–16 | A 13, B 13, C 13, D 14, E 13, F 13, G 13, H 14, I 13, J 16 | 135 |
| 26 | 14–23 | 14–19 | A 18, B 15, C 14, D 14, E 14, F 16, G 14, H 19, I 14, J 17 | 142 |
| 27 | 14–23 | 14–23 | A 14, B 14, C 16, D 15, E 17, F 16, G 17, H 15, I 21, J 23 | 168 |
| 28 | 14–24 | 14–17 | A 15, B 14, C 14, D 15, E 14, F 14, G 15, H 15, I 16, J 17 | 134 |
| 29 | 15–24 | 15–20 | A 16, B 15, C 17, D 16, E 15, F 16, G 15, H 20, I 18, J 19 | 149 |
| 30 | 15–25 | 15–25 | A 15, B 15, C 17, D 18, E 22, F 25, G 15, H 16 | 129 |

## How to reproduce

Run `npm test`. For each piece, breadth-first search finds the shortest path on the board with other pieces removed and locks, links and ice released. Walls, shape, movement axis, color changes, stripes and exact gate alignment still apply. This gives a lower bound on how far the piece itself must travel.

The test then plays the real solution one swipe at a time with all restrictions in place. Levels 3 through 30 reach all individual lower bounds in one solution. In First Steps the mint L travels eight cells because it shifts left to let the mint square pass. On Cross Traffic, red travels 7 and mint travels 9 in the reference route. Both move to make space for others. Other pieces may have to move first. The route column includes setup swipes by obstacles and counts linked moves only once. It does not claim the fewest possible player actions for the entire board or measure how difficult the puzzle feels.
