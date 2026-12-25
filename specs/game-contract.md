# Shared game specification

[Main source](../BlockJam-Complete-Game-Analysis-and-Development-Prompt.md) · Source §§2–8, 14 and Prompt §§3–17, 25.

## Board and data

Use variable rows and columns, rectangular or irregular playable areas, empty cells, excluded cells, walls and movable obstacles. Allow variable-length exits on every side, including multiple exits of the same color. Represent shapes by occupied cells relative to an anchor, independent of display pixels. Support single cells, rectangles, squares, L, T, Z, U and other connected shapes.

Version the level JSON. Include ID, schema version, title, difficulty, geometry, playable cells, walls, exits, pieces, modifiers, deadlines, time limit, modes, rules and tutorial configuration. Each exit identifies its side, start, length, color and stripe compatibility. Validate coordinates, overlaps, connectivity, possible exits, group references and modifier combinations at runtime. Keep solutions separate from public definitions.

## Mechanics and exit compatibility

Compose properties as permitted by the schema. Every exit requires matching active color, outward movement, alignment, sufficient opening and a clear swept path. Contact alone cannot remove a piece.

| Mechanic | Required behavior |
| --- | --- |
| Standard | Slide horizontally or vertically. Accept normal or striped matching exits. |
| Direction-constrained | Show arrows and enforce the allowed axis for movement and exit. |
| Frozen | Prevent movement while the counter is positive. Decrement for qualifying removals, including applicable keys. Thaw at zero and never go negative. |
| Locked | Prevent movement until enough applicable keys exit. Ordinary removals leave locks unchanged. |
| Key | Exit normally and decrement applicable locks. The source defaults to global keys and allows group identifiers. |
| Nested | Remove only the matching active layer. Activate the inner shape, color and modifiers in a legal position. Count the block as remaining until fully cleared. Configure thaw effects separately. |
| Linked | Move all members together, preserving offsets. Any blocked member restricts the group. The source defaults to releasing remaining members on a member exit. |
| Striped | Only a matching striped exit accepts it. |
| Obstacle | Can slide but cannot exit. Exclude it from the victory count. |
| Bomb | Start an independent countdown at attempt start, warn near expiry, cancel on removal and fail on expiry while active. |

## Action and time handling

1. Select the piece or group. Check locks, ice and permitted directions. Calculate legal displacement across every occupied cell at every intermediate position. Prevent rotation, teleportation, tunneling and overlap.
2. Preserve pointer offset, show continuous legal movement and snap to a valid grid position on release. Commit only legal actions. Animate accepted exits and layer changes.
3. Process Prompt §8 events atomically in a documented deterministic order. Apply each removal effect once. Resolve simultaneous deadline and final-exit events by timestamp under a documented tie rule.
4. Win when all clearable pieces are gone. Fail on main countdown expiry in timed play, active bomb expiry or configured failure conditions. A blocked gate alone proves nothing. Declare deadlock only with proof. Prevent further board changes after a terminal result. Restart restores the initial puzzle and counters.

Support LOADING, READY, PLAYING, PAUSED, WON, FAILED and RESTARTING. Start timing at attempt start, excluding loading. Use monotonic elapsed time and check focus changes and dropped frames. Permit pause in appropriate unranked modes. Ranked timing belongs to the server.

## Solver and generation

Use the engine to enumerate legal moves and exits. Use BFS on small puzzles and A* or IDA* for complex searches. Hash equivalent states including positions, active layers and colors, counters, links, removals and relevant time conditions. Support minimum-action analysis where feasible, hints, deadlock analysis and difficulty estimation. Limit memory and time. Return UNKNOWN or TIMEOUT when limits prevent a conclusion. Run expensive searches in workers.

Use reproducible seeds with reverse generation or constrained placement. Verify reachable keys, enough thaw events, axes, gates, links and nested transitions. Validate timer feasibility separately from geometric solvability. Replay every solution before accepting a puzzle. Keep seed, engine version, settings, solution and difficulty estimate. Estimate difficulty from solution length, blocked exits, space, dependency depth, branching and time pressure. Refine with observed completion statistics when available.

## Details left open by the source

Document exact snapping and exit thresholds, inner-layer placement, combined modifier behavior, event precedence, timer ties, Zen bomb rules, difficulty formula and Hint and Peek algorithms before relying on them. Source §5 illustrates move counting in a demo only. Source §14 does not verify the reference game's collision or generation algorithms.
