# Slidepop | Release 01

The game lives in [frontend](frontend/README.md). [Backend](backend/README.md) and [mobile app](mobile-app/README.md) describe future releases. The standalone root `index.html` is the original five-board prototype. The built website is `frontend/out/`. Open it over HTTP so the worker, assets and saved progress use a consistent origin.

## Publish from GitHub

1. Push the entire repository to GitHub on the main branch. Review the project notes and original prototype before making the repository public.
2. Import the repository in Vercel. Set **Root Directory** to **frontend** and select Node.js 24. Choose the Next.js preset and leave the Output Directory override off.
3. Keep NEXT_PUBLIC_LIVE_PUZZLES unset. The build uses Vercel's production hostname for link previews. Set SITE_URL to the full public origin including https:// when using a custom domain, then rebuild.
4. Check the deployed home page, /favicon.ico and /share.png. Test a swipe, reload and resume on the same hostname.

## Run

Use Node 24 and npm. Run `cd frontend` first for all commands below. Run `npm ci`, then `npm run dev`. Open the address printed by Next.js. For the production build, run `npm run build` and `python -m http.server 4173 --bind 127.0.0.1 --directory out`. Visit [the local export](http://127.0.0.1:4173/).

## Play

Swipe or flick a piece one square at a time. Swipe outward through a gate matching its symbol, color and width. Linked partners move together. On a keyboard, Tab selects pieces and arrow keys move one square. A gray obstacle can stay behind. The book opens ten optional tutorials. Use Skip, Try now or Replay demo at any time. The last six boards have independent bomb and level deadlines. Tutorials suspend campaign clocks. Reloading a timed level restarts it from Ready.

See the [per-piece swipe audit](specs/release-01/swipe-audit.md) for the original boards and [sustained results](specs/release-01/sustained-results.md) for current layouts.

The profile lives in IndexedDB on this origin. Untimed runs reconstruct the board from moves. Only one active checkpoint is retained. Use one tab while playing. The most recently saved checkpoint wins across tabs. Settings offers a confirmed progress reset. Clearing site data or changing hosts can make previous saves unavailable.

## Verify

- `npm run typecheck` checks TypeScript.
- `npm test` replays campaign solutions and interactive lessons.
- `npm run build` exports the Next.js site.
- `npx playwright install chromium` installs a browser if necessary. Alternatively point CHROMIUM_PATH at an existing compatible browser. With Python available, `npx playwright test --workers=1` starts or reuses a local server on port 4173. The full campaign test plays through all levels with keyboard input.

## Content

Edit the blueprints in the [atlas](specs/release-01/level-atlas.html), then run `node scripts/import.mjs` to regenerate `src/game/levels.json`, `tests/routes.json` and the prototype font assets. Keep solutions in the tests directory. Recheck route lengths in the [campaign notes](specs/release-01/campaign.md) after edits.

## Hosting

On Vercel set Root Directory to `frontend`, build command `npm run build` and leave Output Directory at the Next.js default. Use one stable production hostname for saves. Test a preview and inspect its generated static files before publishing. No application backend or environment secrets are required.


## Hybrid campaign preview

Run `npm run pools:stages:pilot` for 21 layouts under frontend/pilot or `npm run pools:stages` for all 300. The full generator writes reports to the repository-level specs/release-01 directory. Run `npm run audit:stages` to refresh the difficulty results. The import script reads the original campaign only. Rebuild the static export after publishing a changed pool.

Open specs/release-01/level-atlas.html beside variants.js to inspect a level and select a layout ID. The pool report shows shortest first removals and helper bounds along the verified replays. Test different profiles in separate browser contexts. A repeat assignment across users is possible.

New campaigns draw from starter data and prefetched pools. Each visited level stays pinned in IndexedDB. A reset creates a new campaign. Old compatible progress stays on the original layout. No server receives progress.

Set NEXT_PUBLIC_LIVE_PUZZLES=pilot at build time only for testing background candidates for 02–04. Normal builds use the generated static pools. Clear the flag and rebuild to stop new worker draws without replacing assigned boards. To roll back static data, restore the matching manifest, starters, public/puzzles directory, review atlas data and replay fixtures from the same last known good build, rebuild and check saved layouts. Preserve the rules version unless the rules themselves change.

See specs/release-01/hybrid-playtest.md for remaining approval checks. A passing automated replay proves solvability. It does not establish equal human difficulty or mobile performance. No production deployment is part of this preview.
