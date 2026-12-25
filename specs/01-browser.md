# V1 · Playable browser frontend

**Release requirement** — A guest can open the website, play complete puzzles and progress without a backend, account or API.

**Release 01 update** — Target 25–30 levels, save progress locally in the browser and host on Vercel. See the [implementation plan](release-01/README.md), [campaign logic](release-01/campaign.md) and [interactive atlas](release-01/level-atlas.html).

[Main source](../BlockJam-Complete-Game-Analysis-and-Development-Prompt.md) · Source §§9–10, Prompt §§1–10, 15–17, 19–22 and 25–29. Follow the [shared game specification](game-contract.md).

## Implementation order

1. Build the standalone TypeScript engine, runtime level validation and tests.
2. Render the board, input and exit animations with Phaser 3. Use Next.js, TypeScript and Tailwind CSS for the surrounding website, with Zustand where appropriate.
3. Implement and test all ten mechanics, including interactions allowed by the schema.
4. Provide the solver, verified generation and original interactive tutorials. Run expensive browser searches in Web Workers. Generation tooling does not determine how players select puzzles.
5. Deliver the responsive game, campaign selection, progression, settings and How to Play. The release plan proposes IndexedDB, 30 puzzles and sequential unlocks with configurable prerequisites.

## Player experience

Show puzzle title, level number, difficulty, remaining clearable blocks, matching gates, restart, settings and tutorial access. Show the countdown where applicable. Move count is optional. Teach movement and exits first, then each advanced mechanic through guided legal actions. Allow skipping and revisiting lessons.

Preserve the pointer offset during mouse and touch drags. Support pointer capture and keyboard input. Handle cancellation, simultaneous input, resizing and orientation changes without conflicting state changes. Scale the board without clipping exits. Suppress page scrolling only during active board interaction.

Use distinct colors plus patterns, arrows, ice, lock and key icons, stripes, chains and bomb warnings. Provide accessible labels and state announcements, high contrast, reduced motion and feedback that remains understandable without sound. Source settings include sound, music and vibration.

## Tutorials

Keep a permanent [Tutorials section](release-01/tutorials.md) on the home screen and in the in-game Help menu. Demonstrate each mechanic, then let the player try it. Every lesson is available from the start. Players can skip immediately, return to their puzzle and replay any lesson at any time. Tutorial runs never affect campaign results.

## Mode requirements from the source

Campaign increases in difficulty. Timed play uses a deadline. Zen removes the main countdown and has configurable bomb behavior. Practice supports experimentation and undo. The source gives Timed and Zen P1 priority and does not designate a default mode. Competitive ranking requires V2 services. Expose only working controls.

## Acceptance checks

- With no backend running, load the frontend, learn the controls, solve a puzzle, see the correct result, proceed to another puzzle and verify campaign progress.
- Replay the verified solution for every bundled puzzle. Test each mechanic, malformed levels, generated boards, restart, timers and simultaneous terminal events. Check randomized move sequences for overlap and illegal occupancy after each action.
- Exercise touch, mouse and keyboard on mobile and desktop layouts. Check fast drags, interrupted gestures, orientation changes, visibility and frame drops.
- Keep rendering smooth by separating game state from animation, avoiding unnecessary React updates and releasing scenes, workers, timers and listeners on exit. Lazy-load Phaser and optional features and cache static assets and level metadata.

Frontend-only delivery does not specify offline installation. Source §10 lists offline PWA support separately.
