# andreas-schellekens.be

Personal portfolio of Andreas Schellekens: a road trip through one landscape, where every page is a stop. Read `CLAUDE.md` first; the plan is in `docs/PLAN.md`.

Status: milestone 1, motion spike with placeholder art.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on http://localhost:5173 |
| `npm run build` | Prerender the static site to `build/` |
| `npm run preview` | Serve `build/` on http://localhost:4173 |
| `npm run preview:lan` | Same, reachable from a phone on the same network |
| `npm run check` | Type-check |
| `npm run test:unit -- --run` | Drive model unit tests |
| `npm run test:e2e` | Playwright smoke tests (builds first) |
| `npm run capture` | Screenshots and frame-time measurements to `captures/` |
| `npm run size` | Initial JS size of `/nl` after a build |

Spike switches in the URL: `?drive=a|b|c` (soft, standard, snappy), `?dir=turn|forward`, `?band=35..55` (stage height in svh), `?perf` (measurement panel). They stick for the browser session.
