# Project Restructure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the browser game its own deployable frontend and reserve separate directories for the backend and mobile app.

**Architecture:** Keep a single npm package under frontend. Use src/app for Next.js routes and separate the game rules from browser integration. Leave shared packages and workspace tooling until another application needs them.

**Tech Stack:** Next.js 16.5.3 App Router, TypeScript, React, Phaser, IndexedDB, Vitest, Playwright and static export.

**Spec:** [Release 01](../../../specs/release-01/README.md) and [difficulty rules](../../../specs/release-01/puzzle-difficulty-plan.md). The three application directories follow the requested release roadmap.

## Global Constraints

- Keep Release 01 playable without a backend. Keep dependency versions and the npm lockfile unchanged.
- Preserve all 30 levels, 300 layouts, hints, tutorial content, one-cell input and saved progress. Keep the public URL paths, IndexedDB schema and layout IDs stable.
- Keep the root source brief, index.html prototype, docs, specs, README, AGENTS.md and .gitignore. No deployment or production settings changes during migration.
- Read AGENTS.md and the installed Next.js guides for src, project structure and static exports before implementation. Check the installed documentation again after moving dependencies.

## Review Focus

1. A returning player on the same origin can resume a partially solved puzzle.
2. A clean frontend install builds without root dependencies or files outside frontend.
3. Renamed module paths still load both worker bundles, including on case-sensitive hosts.
4. Generating pilot data cannot overwrite the real catalog or root atlas.
5. A stale server or export cannot make browser tests pass against the previous app.

## File map

| Current location | Destination | Purpose |
| --- | --- | --- |
| package.json, package-lock.json, next.config.mjs, tsconfig.json, playwright.config.ts, both vitest.* configs | frontend/ | Independent build and test root |
| public/, scripts/, tests/ | frontend/ with the same names | Assets, offline tools and verification |
| app/page.tsx, layout.tsx, style.css | frontend/src/app/ | Routes and global styles |
| app/BoardView.tsx, paint.ts, audio.ts | frontend/src/game/browser/ | Rendering, input and sound |
| app/engine.ts, solver.ts, levels.json, tutorials.ts | frontend/src/game/ | Rules, solving and campaign data |
| app/puzzles/ | frontend/src/game/puzzles/ | Generation, verification, assignment and catalog |
| app/save.ts | frontend/src/storage/ | Browser persistence |
| app/hints.worker.ts, generation.worker.ts | frontend/src/workers/ | Worker entry points |
| New | backend/README.md, mobile-app/README.md | Release 02 and 03 scope only |

Regenerate next-env.d.ts, node_modules, .next, out, test-results and build caches in frontend. Treat pilot output as generated data. Keep existing artifacts available for rollback until verification passes. Create additional component or hook folders only when extracting actual code.

## Task 1 — Capture the working baseline

- [ ] Save a recoverable source snapshot outside the migration tree. Use a Git checkpoint if available. Record Node and npm versions and the current dependency lockfile.
- [ ] Run npm test, npm run typecheck and npm run build at the current root. Record any existing failures. The previous run passed 113 unit tests and 11 browser checks.
- [ ] Record file checksums for all public assets, manifest, starters, levels, test routes and fixtures. Save the current atlas and reports.
- [ ] Serve the original export on 127.0.0.1 port 4173. In a persistent test profile record a partially played layout, move history, best score, settings and unlocks. Stop that server.

## Task 2 — Establish application boundaries

- [ ] Add the two placeholder READMEs. Describe optional account-backed progress and guest play for Release 02, then app distribution and future capacity testing for 10,000 users in Release 03. Leave platform and database decisions open.
- [ ] First move the runnable package into frontend with app/ intact. Keep public at the package root. Update root README commands to start with cd frontend. Keep root ignore rules effective and ignore frontend/pilot/.
- [ ] Update scripts/import.mjs to read ../index.html and ../specs/release-01/level-atlas.html. Update scripts/check-calibration.mjs and scripts/audit-stages.ts to use ../specs/release-01. In scripts/pools.ts distinguish the full report directory from frontend/pilot/specs/release-01. Never join a pilot prefix with a parent traversal.
- [ ] Run npm ci, npm run typecheck and npm test from frontend. Confirm Next.js resolves locally to 16.5.3. Checkpoint this working move.

## Task 3 — Adopt src and separate responsibilities

- [ ] Move the complete application to src/app first. Replace the app includes in tsconfig.json with src/**/*.ts and src/**/*.tsx. Retain scripts, tests and generated Next types. Verify no competing frontend/app directory remains.
- [ ] Apply the file map. Update relative imports in application code, tests, scripts and configuration. Keep game rules independent of React, Phaser, IndexedDB and DOM APIs. Preserve client boundaries and the layout stylesheet import.
- [ ] Update literal worker URLs in page.tsx and puzzles/schedule.ts relative to their new modules. Preserve /puzzles/ URLs and font paths.
- [ ] Redirect generated levels to src/game/levels.json and manifest and starters to src/game/puzzles/. Update directory creation and test fixture lookups too. Check for remaining old app paths and case mismatches.
- [ ] Run npm run typecheck, npm test and npm run build. In a clean temporary copy containing only frontend source and its lockfile, run npm ci and npm run build. Confirm out/index.html and public puzzles exist. Keep repository-only report tools out of the deployment build.

## Task 4 — Verify content and persistence

- [ ] In a disposable copy of the repository, run node scripts/import.mjs from frontend. Compare its levels, routes, font and license with the baseline. Investigate differences before accepting any generated file.
- [ ] Run npm run pools:stages:pilot. Verify seven pilot levels with three candidates each. Compare checksums to prove production files and root reports stayed untouched.
- [ ] In the disposable copy, run npm run pools:stages and npm run audit:stages. Require ten layouts per level, matching manifest IDs and hints, 300 winning replays and zero solo shortcuts through exit four. Open the root atlas and check variant selection and final replay steps.
- [ ] Serve only frontend/out on the previous origin. Reopen the baseline browser profile. Verify exact layout, move history, settings, scores and unlocks. Exercise undo, hint and restart. Changing the domain or port would use separate browser storage.
- [ ] Stop the manual server. Ensure port 4173 is free because Playwright allows reuse. Run npx playwright test tests/assign.spec.ts tests/input.spec.ts tests/release.spec.ts tests/pilot.spec.ts --workers=1 from frontend. Require the full campaign, storage failure, two-tab migration and touch checks to pass.
- [ ] Test both workers in a separate pilot build with NEXT_PUBLIC_LIVE_PUZZLES set to pilot. Confirm a verified draw and a safe fallback. Clear the variable and rebuild the normal export.

## Task 5 — Document and prepare deployment

- [ ] Update root and frontend READMEs with setup, test commands, generator paths and the distinction between repository tools and frontend-only builds. Keep historical plans intact.
- [ ] Document the proposed Vercel root as frontend, build command as npm run build and static output as out relative to frontend. Keep the existing public domain. Schedule the root setting change together with the migrated release.
- [ ] Record results and any remaining limitations. A later deployment preview must verify asset URLs, both workers and a clean reload before switching production.

## Rollback

If any gate fails, keep the previous deployment active. Restore the source snapshot and original build root together, reinstall from the original lockfile and rebuild. Restore any changed generated files from the baseline. Leave browser storage untouched. If Vercel settings were changed during a later rollout, restore the previous root with the previous deployment.

## Execution record

Implemented on 25 December 2026. The task checkboxes above preserve the original checklist. The repository had no Git metadata, so a local source snapshot serves as rollback. Run npm commands from frontend.

- Local and isolated builds passed. TypeScript and 113 unit tests passed. The pre-move browser save resumed on layout 1-v2-9o8fuh at move 1.
- The browser suite passed ten checks including full campaign playback. The returning Level 03 test timed out at the welcome screen and passed three consecutive isolated retries.
- The isolated pilot returned a worker board and fell back to a pool board when the template request was blocked. The normal export was built separately without the pilot flag.
- Pilot generation produced 21 layouts. Full generation and the stage audit passed. All 65 compared package, content and fixture files and all six compared reports and atlas files matched the baseline.
- Independent review found no path regressions. Verification used a fresh HTTP server to avoid reusing a stale export. Vercel configuration and deployment remain unchanged.
