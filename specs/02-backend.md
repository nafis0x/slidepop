# V2 · Backend maintenance and Random Play

**Release requirement** — Add backend management while retaining a Random Play option that saves no gameplay data to the backend.

[Main source](../BlockJam-Complete-Game-Analysis-and-Development-Prompt.md) · Source §§6–11 and Prompt §§11–14, 18–19, 23–28. Use the [shared engine](game-contract.md) for validation.

## Random Play boundary

Offer Random Play without registration. Do not persist its attempts, moves, results, progress, statistics, rankings, rewards or other gameplay records on the backend. Exclude these runs from later synchronization, including after sign-in. The same restriction applies when an account already exists.

The owner has not specified local persistence, offline operation, whether levels may be fetched from the backend or whether random puzzles are selected or generated. Any puzzle presented must satisfy the shared verification requirements.

## Managed game

- Follow the source stack of NestJS, PostgreSQL with Prisma, Redis for caching and rankings, BullMQ for scheduled work and workers for expensive solving. Source §9 lists guest sessions, email and Google sign-in.
- Support accounts for cross-device progress and competition. Provide profiles, statistics, settings, filtered level discovery, archived puzzles and daily challenges with configurable timezone and Zen delay. Publish one immutable version per daily challenge. Count unique completions once.
- Implement the visual editor from Prompt §18 with grid, shape, terrain, gate, modifier and timer editing, undo/redo, JSON import/export, preview, playtesting, solver checks, solution playback and difficulty estimates. Support drafts, scheduling and publication. Editing a published puzzle creates a new version.
- Restrict administration by role. Manage levels, users, reports, challenges, moderation and game settings. Audit administrator actions. Keep old attempts linked to their original versions.
- Use Source §11 for the suggested data model. Document APIs for authentication, discovery, level retrieval, attempt creation and completion, progress sync, rankings, statistics, boosters, settings, editor and administration. Include migrations, validation, authorization, pagination, indexes, rate limits, transactions and idempotency where required.

## Competitive play and assistance

Bind authorized attempts to the player and immutable puzzle version. Use server timing and replay ordered, timestamped actions. Verify identity, movement, exits, dependencies, booster use, timing and victory. Reject expired, tampered, invalid and duplicate submissions. Keep hidden solutions out of competitive responses. Monitor suspicious results and support moderation.

Rank by duration of the first eligible successful timed solve. Record attempts, moves, mode, version, completion timestamp, booster use and personal best separately. Replays may improve personal best. Keep Zen and practice out of timed rankings. Distinguish assisted results. Document tie handling, percentiles and assisted eligibility before enabling rankings.

Show rank, eligible participant count, completion time, mean time, personal best, time distribution and solve rate. Prevent ranked time gains through pause, refresh or tab switching.

| Aid | Source behavior |
| --- | --- |
| Hint | Highlight a legal next move from a verified solution of the current state. |
| Peek | Temporarily show upcoming solution moves without changing the board permanently. |
| Overtime | Extend the main timer by a configurable amount. The source default is 30 seconds. Bombs are unaffected unless configured. |
| Undo | Restore casual or practice state including layers, links and counters without creating extra time. |

Maintain balances and transaction history. Prevent double spending, duplicate awards and negative balances. Source §7 proposes daily and streak rewards. No reward amounts are specified.

## Acceptance checks

1. Complete, restart and leave Random Play as a guest and as a signed-in player. Inspect requests, backend records, queued writes and subsequent sync for any saved random gameplay data.
2. Verify cross-device progress, first eligible result preservation and separate personal bests. Reject forged actions, replayed submissions and duplicate rewards.
3. Reject unauthorized edits and unverified puzzles. Publish an edited level during an attempt and verify separate versions and rankings.
4. Test scheduled publication, archived access, mode eligibility and concurrent booster use. Re-run browser gameplay tests.
