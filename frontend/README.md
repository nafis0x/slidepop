# Slidepop frontend

Use Node 24. From this directory run `npm ci`, then `npm run dev`. The Next.js 16.5.3 App Router lives in src/app. Game logic lives in src/game, browser rendering and audio in src/game/browser, IndexedDB in src/storage and worker entry points in src/workers.

Run `npm run typecheck`, `npm test` and `npm run build`. With Python and Chromium installed, run `npx playwright test --workers=1` with port 4173 free. Serve out over HTTP. Keep the same origin for saved progress.

Vercel should build this directory with `npm run build` and serve out. The static build needs this package alone. Content import, full generation, audits and phone approval use the [repository files](../README.md) as well. Keep NEXT_PUBLIC_LIVE_PUZZLES unset for normal builds.
