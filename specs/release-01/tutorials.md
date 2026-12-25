# Release 01 · Tutorials

**Requirement** — Demonstrate how to play, let players skip immediately and make every lesson available for replay at any time. These ten mini-puzzles are separate from the [30 campaign puzzles](campaign.md).

## Entry and return

- On the first visit offer **Show me how** and **Skip and play**. Skipping starts level 01 immediately. Remember the dismissal locally and keep **Tutorials** visible on Home and under in-game Help.
- The Tutorials screen offers **Play all** and a freely selectable list. Show the name, mechanic symbol and completion state. A lesson never requires another lesson or a campaign unlock.
- On the first encounter with a new mechanic, offer a small **Show me** shortcut. Keep the puzzle playable if the player ignores it.
- Each lesson starts with a short demonstration using the actual rules engine. Highlight the piece, trace a legal path and show what changes. Reset the mini-board for **Your turn**. Offer **Replay demo**, **Try again**, **Skip lesson** and **Back to game** throughout. On completion offer **Next lesson** and **Replay**. Skipping a single lesson returns to the caller. In Play all it advances to the next lesson, with **Skip all** always available.
- Give one specific correction for an invalid action. Let the player retry freely. Only a successful player action marks a lesson complete. A demo, skip or replay cannot alter campaign statistics.

## Lesson designs

| Lesson | Demonstration | Player goal |
| --- | --- | --- |
| 01 · Match the exit | Slide a colored bar through the gate with its symbol. | Align the second piece and drag it outward. |
| 02 · Follow the arrows | Show a rejected sideways drag and a legal vertical slide. | Move a constrained piece along its arrows to a matching gate. |
| 03 · Make room | Park a gray block in an empty pocket. | Open the lane and clear the colored block while gray stays behind. |
| 04 · Break the ice | Show a two-pip ice counter dropping after a removal. | Remove two pieces, then move the thawed piece. |
| 05 · Find the key | Contrast an ordinary clear with a key exit. | Send the key through its gate and observe the lock opening. |
| 06 · Open the lock | Show a lock with two key marks. | Clear both keys and slide the unlocked piece out. |
| 07 · Match the stripes | Compare a plain gate and a striped gate of the same color. | Route the striped piece through the striped opening. |
| 08 · Reveal a layer | Peel the outer color and highlight the new matching gate. | Clear both layers of one piece. |
| 09 · Move together | Show a linked pair stopping when either member meets a wall. | Move the pair, release one at a gate and move its partner independently. |
| 10 · Beat the fuse | Show that a bomb clock is independent of the main clock. | Start a practice countdown and clear the bomb before expiry. Allow unlimited retries. |

## Isolation and checks

Use a separate tutorial session. Cancel unfinished drags on entry. Resolve any expired campaign deadline first. For Release 01, pause the live campaign during the lesson, hide its board and preserve the last committed positions, counters, undo stack, move count and remaining time on every clock. Return through **Resume** without spending or adding time. A full page reload follows the campaign's existing save policy.

Persist only onboarding dismissal and completed lesson IDs in the local profile. Keep replays accessible even after all ten are completed. Never replace Continue, unlock levels, increment campaign attempts or award personal bests from tutorials.

Test skip during a demo and during interaction, replay after skipping and after completion, returning from the bomb lesson to an active timed puzzle, blocked storage, keyboard-only operation and touch. With reduced motion use sequential still positions and a visible path. Include text descriptions and symbols so the lesson works without audio or color recognition.
