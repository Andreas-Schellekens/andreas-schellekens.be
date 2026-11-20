# andreas-schellekens.be

Personal portfolio of Andreas Schellekens: a road trip through one landscape, where every page is a stop. Read `CLAUDE.md` first; its section 13 holds the current status and where to pick up.

Status (2026-11-20): milestones 0 to 3 closed; milestone 4 (stops and content) is next.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on http://localhost:5173 |
| `npm run build` | Prerender the static site to `build/` |
| `npm run preview` | Serve `build/` on http://localhost:4173 (restart after every build) |
| `npm run preview:lan` | Same, reachable from a phone on the same network |
| `npm run check` | Type-check |
| `npm run test:unit -- --run` | Unit tests (drive, scene, route, content, stops) |
| `npm run test:e2e` | Playwright smoke tests (builds first, serves on port 4174) |
| `npm run capture` | Screenshots and frame-time measurements to `captures/` (software compositing) |
| `npm run capture:gpu` | Drive frame times with GPU compositing |
| `npm run size` | Initial JS size of `/nl` after a build |
| `npm run first-view` | First-view weight and LCP per viewport (against a preview on port 4175) |
| `npm run check:launch` | Lists `TODO(andreas)` placeholders; fails while any remain |

Spike switches in the URL: `?drive=a|b|c` (soft, standard, snappy), `?dir=turn|forward`, `?depth=off|a|b|c`, `?perf` (measurement panel). They stick for the browser session.
