# Project specifications

Use the [original project document](../BlockJam-Complete-Game-Analysis-and-Development-Prompt.md) as the main source for gameplay, architecture, priorities and testing. The release boundaries below come from the project owner. The source’s embedded development prompt supplies design requirements. Its instructions to start coding are outside this documentation task.

| Release | Owner requirement | Source coverage |
| --- | --- | --- |
| [V1 · Browser](01-browser.md) | Fully playable frontend with no backend dependency | Source §10 P0 modules and master prompt §27 phases 1–5 |
| [V2 · Backend](02-backend.md) | Maintain the game through a backend and offer Random Play without backend saves | Source §§9–11 and master prompt §27 phases 6–8. Random Play comes from the owner. |
| [V3 · App](03-app-launch.md) | Publish the app and support 10,000 users | Source §14 engine reuse and master prompt §§25–29 quality and deployment. The capacity target comes from the owner. |

The [shared game specification](game-contract.md) applies across releases. Below, **Source** means the numbered analysis sections and **Prompt** means the separately numbered sections inside Source §12. Follow the linked source for full detail. Source phases describe implementation order. They do not assign every feature to a release.

## Scope and priorities

- **P0** covers the engine, all ten mechanics, rendering, level configuration, solver, progression and interactive tutorials.
- **P1** includes Timed and Zen modes, authentication, profiles, rankings, builder, administration, daily challenges, boosters and accessibility.
- **P2** covers themes, streaks, community levels, sharing and installable offline web play. **P3** covers optional cosmetic purchases. No release date is assigned to these items.
- Practice, achievements, optional notifications, privacy and terms pages also appear in Prompt §§11, 19 and 23. Preserve these requirements without assigning an unsupported release date.

## Architecture and delivery

Source §9 and Prompt §2 recommend a monorepo with the website, shared types, standalone TypeScript engine, solver and later backend. Keep the engine independent of React, Phaser, browser APIs and databases. Use the same rules for gameplay, solving, editor validation and server replay. Use original branding, graphics, puzzles and code.

Apply Prompt §§25–29 to the features delivered in each release. Test dependencies before building on them. Include applicable source code, automated tests, validated content, configuration examples, installation and deployment guides, architecture and rules documentation. The source specifies Vitest, Playwright, Docker and Nginx. No placeholder controls, fabricated scores or mocked production services qualify as delivered features.

## Release 01 planning

The owner requested 25–30 levels, local browser progress and initial hosting on Vercel. The [implementation plan](release-01/README.md) proposes 30 levels and IndexedDB. See the [campaign and rules](release-01/campaign.md) or open the [level atlas](release-01/level-atlas.html) to inspect the routes.

## Open decisions

Random Play selection, app platform and the definition of 10,000 users remain open. Source §14 flags gameplay details for which the Release 01 campaign proposes testable rules. Examples, proposed defaults and effort estimates in the source retain their original status.
