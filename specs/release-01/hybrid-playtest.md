# Hybrid campaign playtest

Current status — automated test build. Real phone sign-off is pending. Keep NEXT_PUBLIC_LIVE_PUZZLES unset for normal builds. The pilot value is pilot.

Use a fresh profile, record the layout ID on the level heading and observe one unaided run per board. Compare the easiest and hardest openings of each level. Record player feedback separately from engine measurements. Test low battery, interruption, unsupported storage and immediate level changes. Record both a verified new worker layout and a timeout on the target phone.

| Phone and browser | Layout | Source | First clear | Helpers | Solve time | Hints | Resets | Generation ms | Peak memory | Input delay | Feedback |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

## Revision 3 checks

Use the [opening extremes for all 30 levels](sustained-results.md) and the [atlas](level-atlas.html). Observe the third and fourth decisions and record which piece the player had to park again. Compare 03 and 04 without prompts. Check that compact shapes and matching gates remain easy to distinguish on small screens. Note repeated movements, stalls and whether the last quarter feels rewarding.

Time the bomb rescue separately from the full solve on 25 through 30. Automated timer margins use 1,450 ms per input. Check both the timer and the time spent planning each move. Record any layout rejected for repetition or frustration.

The browser uses verified pools by default. The live pilot covers 02 through 04 and falls back to the pool if it cannot verify the draw in time. Check a real phone draw within two seconds. Run npm run pools:release to check the evidence in phone-approval.json. Populate each level with manifest IDs in order, device, observations and approval. Include openingBand for 07 through 30, rescueMargins for 25 through 30 and verifiedLiveDraw on a successfully observed pilot level.

## Strategy pilot

See [the nine practice layouts](strategy-results.md). Alternate current and pilot layouts on a phone. Record solve time, swipes, hints, resets and what the player chose before exits three and four. Ask whether 07 C and 09 felt repetitive. Leave approval open until reviewed.
