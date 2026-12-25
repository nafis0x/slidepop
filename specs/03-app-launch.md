# V3 · App publication and 10,000-user capacity

**Release requirement** — Publish the app and support 10,000 users. Preserve the Random Play option without backend gameplay saves.

[Main source](../BlockJam-Complete-Game-Analysis-and-Development-Prompt.md) · Source §§10, 14 and Prompt §§25–29. The owner supplies the publication and capacity goals. The source describes a reusable engine and lists an installable website as P2. It leaves app distribution and capacity sizing open.

## Decisions needed for measurable acceptance

| Decision | Why it matters |
| --- | --- |
| App platform and publication channel | Determines packaging, device testing, submission requirements and evidence of publication. |
| Meaning of 10,000 users | Registered accounts, active users over a period and simultaneous players require different tests. Define the population and time window. |
| Workload | Define how many users play randomly, use saved progress or compete, how often each action occurs and when traffic peaks. |
| Service objectives | Define acceptable response times, error rates, test duration and recovery behavior before evaluating capacity. |

## Verification and publication

1. Reuse the [shared rules](game-contract.md). Run the same verified puzzles across the app, browser and server replay. Test supported input, resizing, interruptions, timer accuracy and resource cleanup on the selected platform.
2. Verify [V2](02-backend.md) account, versioning and ranking behavior. Inspect server records after Random Play and later synchronization to confirm no random gameplay was saved.
3. Translate the agreed user definition into a reproducible test. For an account target, populate 10,000 accounts and exercise the agreed active workload. For a period-based target, model 10,000 distinct users over that period. For a concurrency target, sustain 10,000 simultaneous players. These scenarios are alternatives pending the owner's definition.
4. Measure asset delivery and service traffic separately. Record the build, test environment, workload, duration, response times, errors and data integrity results. Verify no lost accepted results, duplicate awards or version mixing. Compare results with the agreed objectives and repeat after fixes.
5. Complete security, accessibility and performance checks. Prepare deployment and operating documentation for the chosen channel. Publish the app, record its public listing or access link and verify the released build can complete a puzzle.

**Acceptance remains open** until the platform and capacity definition are specified, publication is confirmed and measured results meet the agreed target.
