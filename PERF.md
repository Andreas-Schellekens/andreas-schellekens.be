# Performance log

Measurements per milestone. Budgets are in CLAUDE.md section 9. Newest first.

## 2026-12-27: the sample projects removed (deployed)

Cloudflare version `fb5ef47f`, from commit `326a9fb`. On battery. Lighthouse 13.6.0 mobile against the live site with `chrome-headless-shell`, one run per page, only the page whose code changed and Home:

| Page | Perf / A11y / BP / SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- |
| `/nl` | 98 / 100 / 100 / 100 | 2.01 s | 0 | 132 ms |
| `/nl/projecten` | 96 / 100 / 100 / 100 | 2.04 s | 0 | 188 ms |

- TBT is higher than on 2026-12-25, when the laptop was on mains; not run again on mains.
- 95 smoke tests and 82 unit tests pass on the local build. On the live site, by clicking, in Dutch at 390 and 1440 and in English at 390: no failed request, no script error, nothing from another host, no sideways scroll, no broken picture. `?list=sample` shows the real projects.
- First JS on Home: 73.5 KB gzip.
- Not measured: the other pages, drive frames, a real phone.

## 2026-12-25: the Modelmonitor case (deployed)

Cloudflare version `429e20b7`, from commit `4ec7f9e`. On mains, CPU at 4 %. Lighthouse 13.6.0 mobile against the live site with `chrome-headless-shell`.

| Page | Perf / A11y / BP / SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- |
| `/nl` | 99 / 100 / 100 / 100 | 1.99 s | 0 | 0 ms |
| `/nl/projecten` | 99 / 100 / 100 / 100 | 1.99 s | 0 | 0 ms |
| `/nl/projecten/modelmonitor` | 99 / 100 / 100 / 100 | 1.99 s | 0 | 0 ms (two runs) |
| `/nl/projecten/roadtrip` | 98 / 100 / 100 / 100 | 2.29 s | 0 | 0 ms |
| `/nl/privacy` | 100 / 100 / 100 / 100 | 0.95 s | 0 | 0 ms |

- On the local preview a case with a cover at the top reads 3.4 s (`roadtrip`, `topobinder`), a second more than on the live site: compare cases there.
- 95 smoke tests and 82 unit tests pass. On the live site, by clicking, in Dutch at 360 and 1440 and in English at 390: the demo plays, no failed request, no script error, nothing from another host, no sideways scroll, no broken picture.
- First JS on a case page: 70.7 KB gzip, the same with and without a demo. The demo itself (311 KB, font and recording included) is fetched when it comes into view.
- Not measured: drive frames, a real phone, a slower computer, a browser other than Chromium.

## 2026-12-25: scrolling past the demo of the Modelmonitor case (local build)

On battery, headless Chromium on the laptop's own GPU at 1440x900, the wheel over the top of the page and back in two seconds, three interleaved runs per page. Frame times of the page around the demo.

| Page | Frames | Median | 95th percentile | Over 32 ms |
| --- | --- | --- | --- | --- |
| `/nl/projecten/roadtrip` (no demo) | 478, 487, 494 | 6.1 ms | 6.5 to 6.6 ms | 3, 0, 0 |
| `/nl/projecten/modelmonitor`, the PC at rest | 476, 479, 483 | 6.1 ms | 6.4 to 6.7 ms | 0, 0, 0 |
| `/nl/projecten/modelmonitor`, the model writing (one run) | 463 | 6.1 ms | 6.7 ms | 3 |
| The second export, which starts with the writing: `/nl/projecten/modelmonitor` (two runs) | 443, 450 | 6.1 ms | 6.2 to 6.9 ms | 0, 0 |
| Beside it: `/nl/projecten/roadtrip` (two runs) | 439, 443 | 6.1 ms | 6.5 ms | 2, 0 |

- Not measured: Lighthouse, a slower computer, the demo's own frame rate, a real phone (which gets a picture with a link).

## 2026-12-24, evening: the cards in the glovebox (deployed)

Cloudflare version `1b0aa9e0`, from commit `82b9465` (`feat(about): cards from the site's own renders`). On mains, CPU at 6 %. Lighthouse 13.6.0 mobile against the live site with `chrome-headless-shell`, one run per page, only the pages whose files changed and Home:

| Page | Perf / A11y / BP / SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- |
| `/nl` | 99 / 100 / 100 / 100 | 2.11 s | 0 | 21 ms |
| `/nl/over-mij` | 99 / 100 / 100 / 100 | 2.02 s | 0 | 26 ms |
| `/nl/projecten/roadtrip` | 98 / 100 / 100 / 100 | 2.38 s | 0 | 81 ms |

- The three cards are 42 KB together as AVIF, where the three scans were 107 KB.
- 92 smoke tests and 82 unit tests pass on the local build. On the live site, by clicking, in Dutch at 390 and 1440 and in English at 390: no failed request, no script error, no sideways scroll, no broken picture; the old card files answer 404.
- Not measured: the other pages (nothing of theirs changed), drive frames, a real phone.

## 2026-12-24: long titles, missing pictures, a 404 that can be read (deployed)

Cloudflare version `0f6f85e3`, from commit `32f2855`. **On mains** (status 2, CPU at 6 %, no game running; Firefox and Discord open), so this also redoes the runs on battery of 2026-12-10, 2026-12-11 and 2026-12-23. Lighthouse 13.6.0 mobile against the live site with `chrome-headless-shell`, one page at a time:

| Page | Perf / A11y / BP / SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- |
| `/nl` | 99 / 100 / 100 / 100 | 1.99 to 2.00 s | 0 | 0 ms (two runs) |
| `/nl/over-mij` | 99 / 100 / 100 / 100 | 1.99 to 2.00 s | 0 | 12 to 62 ms (two runs) |
| `/nl/projecten` | 99 / 100 / 100 / 100 | 1.99 s | 0 | 0 to 22 ms (two runs) |
| `/nl/projecten/roadtrip` | 98 / 100 / 100 / 100 | 2.29 s | 0 | 0 ms |
| `/nl/contact` | 99 / 100 / 100 / 100 | 1.99 s | 0 | 0 ms |

- The high TBT of Over mij (153 to 265 ms in the earlier batches) was the battery: 12 and 62 ms on mains.
- Before the deploy, on the local build: 92 smoke tests and 82 unit tests pass; first-view images 77 KB on phones and 205 KB on desktop, as before; first JS 73.4 KB gzip on Home.
- Checked on the live site by clicking, in Dutch at 390 and 1440 (8 pages) and in English at 390 (6 pages): no failed request, no script error, no sideways scroll, no block left half shown, no broken picture. An unknown address answers with status 404 and can be read at 320x640, 640x450, 844x390 and 1440x900.
- Not measured: drive frames (Firefox and Discord were open; nothing in `src/lib/stage/` changed), a real phone or tablet, Safari and Firefox, a screen reader.

## 2026-12-23: the work on Home, the credit, share pictures, a case about this site (deployed)

Measured on Cloudflare version `2eff39d5`, from commit `87a72d3`. `842284bb` followed the same evening and differs only in the date beside the two numbers of the case about this site. **On battery** (status 1, 49 to 43 %), with Firefox, Discord and Steam open: an indication. Lighthouse mobile against the live site with `chrome-headless-shell`:

| Page | Perf / A11y / BP / SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- |
| `/nl` | 98 to 99 / 100 / 100 / 100 | 2.04 s | 0 | 85 to 145 ms (two runs) |
| `/nl/over-mij` | 94 / 100 / 100 / 100 | 2.03 s | 0 | 265 ms |
| `/nl/projecten` | 97 / 100 / 100 / 100 | 2.03 s | 0 | 170 ms |
| `/nl/projecten/roadtrip` | 98 / 100 / 100 / 100 | 2.36 s | 0 | 40 ms |
| `/nl/contact` | 99 / 100 / 100 / 100 | 2.05 s | 0 | 27 ms |

- LCP is where it was on 2026-12-11 (1.99 to 2.30 s): the new band on Home sits below the first view and costs it nothing.
- Over mij has the highest TBT again (265 ms, one run; 153 to 222 ms on 2026-12-11). Its script did not change this round, but it is the first page to look at on mains.
- First view, on the local build before the deploy: images 77 KB on phones and 205 KB on desktop, as before. Local Lighthouse: Home 97, LCP 2.6 s; Projecten 95, LCP 2.7 s (the local server reads higher than the live site, see 2026-11-25).
- First JS: 73.7 KB gzip on Home (budget 70, which Andreas allowed to grow; 72.7 KB on 2026-12-11).
- Checked on the live site by clicking Home, the Topobinder tile in the new band, Over mij, Projecten, the case about this site, Contact and the privacy page, in Dutch at 390 and 1440 and in English at 390: no failed request, no script error, no sideways scroll, no block left half shown, no broken picture, the share picture of every page is there.
- Not measured: drive frames (the machine was not quiet; nothing in `src/lib/stage/` changed), a real phone or tablet, Safari and Firefox, a screen reader.

## 2026-12-11: the motion toggle, the screen's tabs, the header on tablets, the signpost (deployed)

Cloudflare version `ba22e677`, from commit `b401f06`. **On battery** (status 1, CPU at 3 %): an indication. Lighthouse mobile against the live site with `chrome-headless-shell`:

| Page | Perf / A11y / BP / SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- |
| `/nl` | 99 / 100 / 100 / 100 | 2.01 s | 0 | 86 ms |
| `/nl/over-mij` | 95 to 97 / 100 / 100 / 100 | 1.99 to 2.00 s | 0 | 153 to 222 ms (three runs) |
| `/nl/projecten` | 96 to 99 / 100 / 100 / 100 | 2.08 to 2.09 s | 0 | 69 to 199 ms (three runs) |
| `/nl/projecten/topobinder` | 98 / 100 / 100 / 100 | 2.30 s | 0 | 68 ms |
| `/nl/contact` | 98 / 100 / 100 / 100 | 2.00 s | 0 | 140 ms |

- LCP is where it was. TBT moves from run to run on battery (Projecten 199, 87, 69 ms); Over mij stays the highest (130 ms on 2026-12-10, 153 to 222 now). Redo on mains before reading anything into it.
- First JS: 72.7 KB gzip on Home and Over mij, 73.1 KB on Projecten (budget 70, which Andreas allowed to grow); with the three skills looks in the code it was 73.3 KB.
- Checked on the live site: with motion turned off without a reload, no blurred row shows during the next click (the drive is off); an arrow of the screen leaves the page where it is and the screen's line reads "Op het scherm: 5 projecten, kies er een"; seven signs on Over mij; no sideways scroll at 768, 834, 1024, 1103 and 1104 px, the motion toggle inside the window at each; the click-through of 2026-12-10 again at 390 and 1440 without a failed request or script error; every control 44 px or more at 320, 390 and 1440.
- Not measured: the English pages on the live site, drive frames, a real phone or tablet, Safari and Firefox, a screen reader.

## 2026-12-10: click zones of 44 px and every value a token (deployed)

Cloudflare version `1e28f3a2`, from commit `a673c1e`. **On battery** (status 1), with Steam, Discord and the Epic launcher open and the CPU at 3 %: an indication, to redo on mains. Lighthouse mobile against the live site with `chrome-headless-shell`, one run per page:

| Page | Perf / A11y / BP / SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- |
| `/nl` | 98 / 100 / 100 / 100 | 2.00 s | 0 | 116 ms |
| `/nl/over-mij` | 98 / 100 / 100 / 100 | 2.02 s | 0 | 130 ms |
| `/nl/projecten` | 99 / 100 / 100 / 100 | 2.01 s | 0 | 42 ms |
| `/nl/projecten/topobinder` | 98 / 100 / 100 / 100 | 2.29 s | 0 | 57 ms |
| `/nl/contact` | 99 / 100 / 100 / 100 | 1.99 s | 0 | 45 ms |

- LCP is where it was on 2026-12-04 (1.98 to 2.28 s), so the larger CSS (main sheet 46.0 to 50.8 KB raw, Over mij's 15.8 to 22.3 KB) did not cost a measurable first paint. TBT is higher than then (0 to 13 ms); on battery that says little, and no script changed.
- First JS: 72.5 KB gzip on Home (budget 70, which Andreas allowed to grow).
- No Lighthouse run on the local build before the deploy: Andreas asked for the deploy while the laptop was on battery.
- Checked on the live site by clicking Home, Over mij, Projecten, the Topobinder case, Contact and the privacy page at 390 and 1440: no failed request, no script error, no sideways scroll, no block left half shown, no broken picture. Every control measures 44 px or more at 320, 390 and 1440 on seven pages (a project row is one link and is measured as the row). No sideways scroll at 320 or at 200 % zoom (640 px wide). No contrast failure at 390; the scan flags the wordmark on the 404, which stands on the light sky of the picture and reads fine.
- Not measured: the English pages on the live site, 360 and 1920 there, drive frames, a real phone, Safari and Firefox, a screen reader.

## 2026-12-04 (afternoon): the unslop pass and the Impeccable fixes (deployed)

Cloudflare version `0af315d3`, from the working tree (not committed at the time of the deploy). Mains power. Lighthouse mobile against the live site with `chrome-headless-shell`, one run per page:

| Page | Perf / A11y / BP / SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- |
| `/nl` | 99 / 100 / 100 / 100 | 1.98 s | 0 | 0 ms |
| `/nl/over-mij` | 99 / 100 / 100 / 100 | 1.98 s | 0 | 13 ms |
| `/nl/projecten` | 99 / 100 / 100 / 100 | 2.08 s | 0 | 0 ms |
| `/nl/projecten/topobinder` | 98 / 100 / 100 / 100 | 2.28 s | 0 | 0 ms |
| `/nl/contact` | 99 / 100 / 100 / 100 | 1.98 s | 0 | 0 ms |

- The 1.5 s of the deploy before this one was a single run on battery; these are in line with the mains runs of `a5f3cec3` (2.0 to 2.1 s).
- First JS: Home 72.7 KB gzip, Projecten 72.6 KB (budget 70, which Andreas allowed to grow).
- Checked on the live site by clicking Home, Over mij, Projecten, the Topobinder case, Contact and the privacy page at 390 and 1440: no failed request, no script error, no sideways scroll, no block left half shown, no broken picture; Over mij's journey stands in two columns at 1440 and in one on a phone; on Contact the links come before the button.
- Not measured: the English pages, 360 and 1920 on the live site (checked locally before the deploy), drive frames (still the open question below), a real phone, Safari and Firefox, a screen reader.

## 2026-12-04 (later): the screen on Projecten (deployed)

Cloudflare version `adcfedc4`, from the working tree (not committed at the time of the deploy). **On battery** (BatteryStatus 1), so the runs are noisier than usual. Lighthouse mobile against the live site with `chrome-headless-shell`, one run per page:

| Page | Perf / A11y / BP / SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- |
| `/nl` | 100 / 100 / 100 / 100 | 1.5 s | 0 | 0 ms |
| `/nl/projecten` | 100 / 100 / 100 / 100 | 1.5 s | 0 | 0 ms |

- First JS: Projecten 72.5 KB gzip in 11 files, Home 72.4 KB (budget 70, which Andreas allowed to grow).
- First view, local preview: images 77 KB on phones and 205 KB on desktop, unchanged. The monitor (10 KB AVIF) and the first site's picture (56 KB) are fetched after the first paint (`late`); each other site (70 to 128 KB) loads when its tab is first shown.
- Checked on the live site by clicking from Home to Projecten at 390 and 1440: all five tabs show their picture, no failed request, no sideways scroll.
- Not measured: the case pages and Over mij after this deploy (unchanged code), drive frames (still the open question below), a real phone.

## 2026-12-04: the 404 with the stuck car, the receipt, more pictures on the cases (deployed)

Commit `ea7a7e4`, Cloudflare version `a5f3cec3`. Mains power. Lighthouse mobile against the live site with `chrome-headless-shell`, one run per page:

| Page | Performance | A11y / BP / SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|
| Home | 99 | 100 / 100 / 100 | 2.0 s | 0 | 0 ms |
| Over mij | 99 | 100 / 100 / 100 | 2.0 s | 0 | 30 ms |
| Projecten | 99 | 100 / 100 / 100 | 2.0 s | 0 | 20 ms |
| Case: Topobinder (four pictures now) | 99 | 100 / 100 / 100 | 2.1 s | 0 | 0 ms |
| The 404 page (`/404`, served with 200; an unknown address cannot be measured, Lighthouse stops on its 404 status) | 100 | 100 / 100 / - | 0.9 s | 0 | - |

First JS on Home: 72.4 KB gzip (72.2 before the receipt; budget 70). The 404's picture is 107 KB (wide, AVIF) or 62 KB (upright).

**Not measured before this deploy**: local Lighthouse and the drive frames. The stage was not touched, and the drive frames are an open question of their own (the entry below).

## 2026-12-03 (night): Onderweg with the radio and the glovebox, before and after the deploy

Commit `ca53287`, deployed as Cloudflare version `ae891403`. Mains power; the machine was not quiet (several Claude processes, Discord, Firefox).

**On Cloudflare** (Lighthouse mobile, `chrome-headless-shell`, one run per page):

| Page | Performance | A11y / BP / SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|
| Home, Over mij, Projecten, Contact | 99 | 100 / 100 / 100 | 2.0 s | 0 | 30 to 70 ms |

**Locally before the deploy**: LCP 2.6 to 2.7 s on all four stops, also on the pages this work did not touch, so that is the local server on this evening and not the change. One run of Over mij scored 74 (TBT 1060 ms); the repeat 94 (TBT 180 ms): noise from the machine.

**First JS**: 72.2 KB gzip on Home and Over mij, 71.3 KB on Projecten (budget 70; Andreas allowed it to grow on 2026-11-28, but there is no room found yet).

**Drive frames: far over budget, and not from this work.** `npm run capture:gpu`, frames over 32 ms per 10 drives:

| Build | Frames > 32 ms per 10 drives | Worst frame |
|---|---|---|
| `ca53287` (this deploy) | 48 to 78 | 376 to 649 ms |
| `c7782e7` (what was live before, built in a temporary worktree) | 58 to 71 | 321 to 630 ms |

The last clean numbers were 5 to 6 (2026-11-22). The version that was already live measures the same as this one, so the radio and the glovebox are not the cause. Not known which it is: the page motion with GSAP (since 2026-11-28, its drive frames were never measured) or this machine tonight. One batch per build is not a measurement: redo both, and a commit from before 2026-11-28, interleaved, on a quiet machine.

**Not measured**: a real phone; memory (unchanged art, so 38/62 MB on phones and 71/115 MB at 1440 are assumed to hold).

## 2026-11-28 (evening): the motion build on Cloudflare

Deployed (`dddf781`, version `fe2f1363`). Lighthouse 13.6.0 mobile against `https://andreas-schellekens.be`, Playwright's `chrome-headless-shell`, two runs per page, on mains. Not a quiet-machine batch.

| page | LCP | Performance / Accessibility / Best Practices / SEO | CLS | TBT |
| --- | --- | --- | --- | --- |
| Home | 2.17, 2.40 s | 97 / 100 / 100 / 100 | 0 | 134, 20 ms |
| Over mij | 2.39, 2.06 s | 95 to 99 / 100 / 100 / 100 | 0 | 187, 41 ms |
| Projecten | 2.08, 2.02 s | 98 to 99 / 100 / 100 / 100 | 0 | 105, 54 ms |
| Contact | 1.89, 1.88 s | 99 to 100 / 100 / 100 / 100 | 0 | 42, 27 ms |
| Topobinder (case) | 2.16, 2.21 s | 98 to 99 / 100 / 100 / 100 | 0 | 14, 46 ms |

- **Every page is under the 2.5 s budget**, but the margin shrank: on 2026-11-25 these pages read 1.84 to 2.15 s; the worst runs now are 2.40 s (Home) and 2.39 s (Over mij), 0.1 s from the budget. Two runs per page and a spread of 0.3 s between them: a batch of five on a quiet machine would say how much of that is the build.
- Total blocking time is no longer near zero in every run (up to 187 ms). GSAP's setup after the first view is the likely cause; not traced.
- Walked with Playwright at 390 and 1440 on five page types: no page errors, nothing left hidden or displaced.

## 2026-11-28 (later): motion on every page

Local preview, Lighthouse 13.6.0 mobile, on mains, two runs per page. Not a quiet-machine batch.

| page | LCP | Performance / Accessibility / Best Practices / SEO | CLS |
| --- | --- | --- | --- |
| Home | 2.56, 2.56 s | 97 / 100 / 100 / 100 | 0 |
| Over mij | 2.41, 2.41 s | 98 / 100 / 100 / 100 | 0 |
| Projecten | 2.56, 2.56 s | 97 / 100 / 100 / 100 | 0 |
| Contact | 2.41, 2.41 s | 98 / 100 / 100 / 100 | 0 |
| Topobinder (case) | 2.71, 2.56 s | 96 to 97 / 100 / 100 / 100 | 0 |

- Initial JS: Home 68.7 KB gzip in 10 files, Projecten 69.9 KB in 11. GSAP stays 48 KB after the first view.
- Projecten and the case page read 2.57 s locally before today as well (the local server; under budget on Cloudflare). Home is the one page that moved, from 2.41 to 2.56 s, since the first slice; still unexplained, still to be measured on Cloudflare.
- Checked with Playwright at 360, 390, 1440 and 1920 on five page types: no page errors, no horizontal overflow, nothing left hidden or displaced once a page has been scrolled through; with motion off everything is undone.
- Not measured: drive frames, a real phone.

## 2026-11-28: GSAP and the first motion slice (Home's hero, the journey on Over mij)

Local preview, Lighthouse 13.6.0 mobile as before, on mains. Not a quiet-machine batch: read the LCP figures as two states, not as milliseconds.

| | before (`ebdc24c`) | after |
| --- | --- | --- |
| Initial JS, Home and Over mij | 10 files | 10 files, 68.1 KB gzip |
| Initial JS, Projecten | 11 files | 11 files, 68.5 KB gzip |
| GSAP (core, ScrollTrigger, SplitText), after the first view | none | 48.0 KB gzip in 3 files |
| LCP, Home | 2.41, 2.42 s | 2.56 s (6 runs) |
| LCP, Over mij | 2.41, 2.41 s | 2.41, 2.41 s, then 2.56, 2.56 s in a later batch |
| Performance / Accessibility / Best Practices / SEO | 98 / 100 / 100 / 100 | 97 to 98 / 100 / 100 / 100 |
| CLS | 0 | 0 |

- **LCP has two states here, 2.41 and 2.56 s**, as in earlier batches: one request more or less ahead of the first paint. Home now sits in the upper one in every run; Over mij showed both. The LCP element is still the poster.
- The hero's entrance does not delay the first paint when measured directly: first and largest contentful paint with motion on and off, 12 loads each, twice, unthrottled headless shell: 52 ms in all four sets on Home and on Over mij. So why Lighthouse puts Home in the upper state is not explained.
- A first version had one script file more (11 on Home): 2.56 s on Over mij too. Fixed (`DECISIONS.md`).
- Not measured: Cloudflare (where the budget was met with 0.35 s to spare), drive frames (the stage is untouched, but GSAP's ticker runs beside the drive on Over mij once loaded), a real phone.

## 2026-11-25: on Cloudflare (the test address, HTTP/2 and brotli)

Lighthouse 13.6.0 mobile, simulated throttling, two runs per page, on mains, against `andreas-schellekens-be.schellekens-digital.workers.dev`.

| Page | LCP | Performance | Requests before the first paint |
|---|---|---|---|
| Home | 2.00, 1.99 s | 99 | 18 to 19, 233 KB |
| Over mij | 1.99, 2.00 s | 99 | 18, 226 KB |
| Projecten | 1.85, 2.00 s | 100, 99 | 18, 233 KB |
| Contact | 1.84, 1.84 s | 100 | 18 to 19, 221 KB |
| Case (Topobinder) | 2.15, 2.15 s | 99 | 18, 256 KB |

- Every page is under the 2.5 s budget, Projecten and the case page included (they were 2.57 s locally: Andreas's call of 2026-11-23 to measure here was right). FCP 0.94 to 0.95 s. Accessibility, Best Practices and SEO are 100 on all five.
- **Measure remote sites with Playwright's `chrome-headless-shell`** (`CHROME_PATH` to that binary, `--chrome-flags="--headless"`). The full Chromium build that the local runs use adds requests of its own on any https page (a 131 KB script, a 43 KB stylesheet and more; seen on example.com too): with it these pages read 3.1 s. On localhost it adds nothing, so the local numbers in this file stand.
- Found by this deploy: Cloudflare answered every stage image whose name held an `@` with a 307 to the encoded address, one extra round trip per image. The images are now named `_1x` and `_2x`.
- Initial JS (gzip): 66.9 KB Home, 68.2 KB Projecten, 66.5 KB a case page.

## 2026-11-24: drive frames, the regression located: the light of the stop (fix committed, not yet confirmed)

On mains, laptop quiet for the first three batches (no test browser of another session, Roblox idle, GPU free). Frames over 32 ms per 10 drives at 4x CPU, 360x800 / 1440x900.

| Commit | 360 | 1440 |
|---|---|---|
| `e2c884d` (2026-11-22 morning), three runs | 6, 6, 6 | 5, 4, 5 |
| `a44b2a5` route strip | 5 | 8 |
| `72f787f` covers | 8 | 4 |
| `db2b247` livelier sections | 8 | 4 |
| `56913bb` cards and case pages | 9 | 6 |
| `82a394a` haze removed | 7 | 6 |
| `d09af06` before the design system | 10 | 7 |
| `dcb6308` looks spike (`data-stop` on `main`) | 13 | 7 |
| `4cccff8` design system | 16 | 14 |
| `8cf41b2` turn at Home | 17 | 14 |
| `b1408a8` preload after paint | 16 | 14 |
| `7909fb8` late covers | 16 | 14 |
| `5ffefd9` 404 page, three runs | 18, 16, 18 | 15, 16, 15 |

- The content of 2026-11-22 crept from 6 to 10 on phones; the design system added 6 to 7 at both sizes. The turn at Home, the preload change and the late covers added nothing.
- Cause (by reading the code, not traced): look C set `--stop-paper` and a background on `main` and on the wrapper that holds the stage. Every click changed a custom property on an ancestor of the stage, so the browser restyled every layer of the landscape in the click frame.
- Fix, `a6e694a`: `data-light` on the content under the stage and on the stage's bottom fade only. Page colours and the seam are unchanged (computed colours checked on five pages at 390 and 1440).
- **Not confirmed.** The batch that should confirm it was disturbed (the commit before the design system gave 24 and 34 where it gave 10 and 7 half an hour earlier, worst frames of 1.5 s): 5ffefd9 16/24 and 41/36, the fix 28/20 and 21/27, `d09af06` 24/34 and one more. Redo on a quiet machine: `d09af06`, `5ffefd9` and `a6e694a`, three runs each, interleaved (the script used is described in `DECISIONS.md`).
- Earlier batches of 2026-11-23 were void: games and a browser in the morning, another Claude session's headless browser (project FactoryGame, `node check.mjs`) in the evening.

## 2026-11-23 (later): the 404 page; late loading tied to the first paint

Measured while the laptop was in use, so only the request counts are firm; the LCP hundredths move between runs (Home gave 2.56 and 2.42 s in one batch with the same 20 requests and 230 KB; the case page 2.57 and 2.71 s).

- Requests before the first paint: 20 on Home, Over mij, Contact and a case page, 21 on Projecten, 17 on the 404 page. Same as before the 404 page was added.
- The 404 page: Lighthouse Performance 100, LCP 0.77 s, Accessibility 100, Best Practices 100; 64.3 KB of JS in 10 files.
- Initial JS: 66.8 KB on Home, 68.1 KB on Projecten (budget 70).
- Two regressions found and removed on the way: the error node pulled the 404 component and a stylesheet into every page (22 requests before the paint), and the timer-based late loading fired before a late first paint on Home (26 requests).
- To redo on a quiet machine: Lighthouse on the five page types, three runs each.

## 2026-11-23: the covers on Projecten and the band's image wait for the first paint

Lighthouse mobile, one run per page (the simulation gave identical numbers three times over on 2026-11-22). **Measured while the laptop was in use** (on mains, no game running at that moment, a browser and Discord open): the simulated LCP follows from which requests start before the first paint, so it should hold, but re-run it on a quiet machine before relying on the hundredths.

| Page | Before (`b1408a8`) | Now | Requests before the first paint |
|---|---|---|---|
| Home | 2.42 s | 2.42 s | 20, 229 KB |
| Over mij | 2.49 s | 2.41 s | 20, 222 KB (was 21: the band's image) |
| Projecten | 2.64 s | **2.57 s** | 21, 229 KB (was 24, 307 KB: the covers and the band's image) |
| Contact | 2.41 s | 2.41 s | 20, 215 KB |
| Case (Topobinder) | 2.71 s | **2.57 s** | 20, 252 KB (its cover, 27 KB, is in the first view) |

- What changed: the `loaded` class on `<html>` is set two frames and 300 ms after the load event (it was set at the load event, which on a fast connection is before the first paint), and the card covers are `display: none` until then (`.late`), with their place held by an aspect-ratio. Layout shift on Projecten stays under 0.01 (smoke test).
- Still 0.07 s over on Projecten and the case page. Projecten has the same bytes as Home but one script file more before the first paint (the chunk shared by the Projecten and case nodes, and the project list); the case page has its cover. Not chased further.
- Drive frames: a batch on the morning of 2026-11-23 is void (Roblox, an Epic overlay, Discord and Firefox were running: 9 to 285 long frames for one commit). The numbers of the evening of 2026-11-22 are in doubt for the same reason. To redo on a quiet machine: `e2c884d` against the current commit, three runs each, before any bisect.

## 2026-11-22 (night): every check after the design system and the turn at Home (Andreas: "Je mag van mij nu al je checks runnen")

On mains throughout (`BatteryStatus` 2, checked before, between and after). Commit `8cf41b2`, then the fix below.

**Green**: types 0 errors; 81 unit tests; 54 smoke tests (one test, "driving back makes a rendered U-turn", failed once in three full runs and passed four of four alone: it could start before every turn frame slice was mounted; fixed on 2026-11-23: the test waits for `window.__stage.turnReady`).

**Initial JS (gzip, budget 70)**: Home, Over mij and Contact 66.4 KB in 10 files; Projecten 67.6 KB in 11; a case page 65.9 KB.

**First view (`npm run first-view`, Home)**: images 77 KB on phones (budget 350), 205 KB on desktop (budget 700); fonts 63 KB, CSS 42 KB raw, HTML 17 KB raw. Unchanged.

**Memory (decoded images, `capture:gpu`)**: 38 MB parked, 62 MB at the peak of a drive at 360, 390 and 1920; 71 and 115 MB at 1440 (2x). Unchanged.

**Lighthouse mobile** (13.6.0, simulated throttling, three runs per page, identical to the hundredth: the simulation is deterministic here). Accessibility, Best Practices and SEO are 100 on all five pages, CLS 0, TBT 0 to 3 ms.

| Page | LCP before | LCP after the fix | Performance after |
|---|---|---|---|
| Home | 2.56 s | 2.42 s | 98 |
| Over mij | 2.56 s | 2.49 s | 98 |
| Projecten | 2.71 s | **2.64 s** | 97 |
| Contact | 2.41 s | 2.41 s | 98 |
| Case (Topobinder) | 2.71 s | **2.71 s** | 96 |

**The cause of the LCP that went over (found)**. Lighthouse's simulated LCP counts every request that starts before the first paint of the unthrottled load, and each step of extra bytes costs one round trip of 150 ms. The navigation carried `data-sveltekit-preload-code="eager"`, so the code of the other route node (two files, 5 KB) was requested while the page hydrated, before the first paint. Without it Home went from 2.56 to 2.42 s (22 requests and 233 KB before LCP down to 20 and 228 KB). The fix: `+layout.svelte` asks for that code two frames and 300 ms after the load event. Over mij has 0.01 s of margin left (21 requests before LCP, one more than Home).

**Still over budget (stop condition, section 10.1)**:
- Projecten, 2.64 s: 24 requests and 307 KB before the first paint. The two covers (71 KB, `loading="lazy"` but within the browser's lazy distance on a phone) and the station sprite (7 KB) are the difference with Home.
- A case page, 2.71 s: its cover (27 KB) is in the first view by design; 252 KB before the first paint.
- Options are in `DECISIONS.md`; the choice is Andreas's.

**Drive frames at 4x CPU: over budget, and not from today's last changes.** The full capture gave 15 to 17 frames over 32 ms per 10 drives at all four sizes (worst frame 108 to 164 ms). One batch, three commits, two runs each:

| Commit | 360x800 (frames over 32 ms, worst) | 1440x900 |
|---|---|---|
| `d09af06` (before the design system) | 8 (79 ms), 22 (146 ms) | 12 (79 ms), 17 (115 ms) |
| `4cccff8` (design system) | 20 (176 ms), 21 (170 ms) | 19 (133 ms), 22 (152 ms) |
| `8cf41b2` (turn at Home) | 21 (158 ms), 21 (152 ms) | 18 (164 ms), 16 (158 ms) |

- The three commits overlap: neither the design system nor the turn at Home can be blamed on two runs each. `d09af06` had the only low runs (8 and 12), so the design system may add some; that needs more runs to say.
- All of them are far above the 5 to 6 measured on 2026-11-21 (night) and 2026-11-22. What changed in between is the content under the stage (sections, covers, reveal) and with it the page change at a click. Not bisected. p95 is 12 to 18 ms and the mean rate is above 130 fps, so the long frames are few and large (the click frames), not a slow drive.
- Not re-measured after the preload fix.

## 2026-11-22 (late evening): the drifting haze costs frames, and is removed; Lighthouse after the day's work

On mains for every run (BatteryStatus 2 before each run and after each batch).

### Haze A/B: frames over 32 ms per 10 drives (`npm run capture:gpu`, frame-time test, 4x CPU)

Six runs per batch, alternating with haze and without (the same build; without = the haze hidden by a style injected by the test).

| Viewport | Batch 1, haze in every art set, paused during drives | Batch 1, without | Batch 2, haze only in the art at rest | Batch 2, without |
|---|---|---|---|---|
| 360x800 | 19, 12, 21 | 10, 11, 17 | 10, 64, 159 | 15, 76, 21 |
| 390x844 | 14, 8, 6 | 6, 6, 7 | 3, 80, 20 | 5, 8, 12 |
| 1440x900 | 12, 8, 13 | 6, 21, 7 | 12, 86, 198 | 4, 8, 6 |
| 1920x1080 | 18, 12, 17 | 9, 16, 5 | 19, 138, 224 | 9, 56, 10 |

- **Batch 1**: the haze adds 2 to 8 long frames per 10 drives (medians 19, 8, 12, 17 against 11, 6, 7, 9), on the frames of a click.
- **Batch 2** (the haze created only once the car has stopped): no better, and two of three runs were far worse, with long frames all through the drives and the frame rate halved (lowest 28 to 77 fps). Likely cause, not tested: in this test the next drive starts half a second after arriving, so the new haze's 4 s fade-in (group opacity over two large moving layers) ran during every drive. Two of the runs without haze in that batch were also slow (76 and 56), so the machine had slow spells; the haze runs were hit much harder.
- **Decision: the haze is removed** (`DECISIONS.md`).
- The baseline itself is higher than yesterday (medians without haze 6 to 11, against 3 to 6): the page change at a click is heavier now that the pages have real content.

### Lighthouse (13.6.0, mobile preset, `vite preview`, HTTP/1.1, local, three runs each; haze removed)

| Page | Performance | LCP | Accessibility | Best Practices, SEO |
|---|---|---|---|---|
| `/nl` | 97, 97, 97 | **2.56 s** x3 | 100 | 100 |
| `/nl/over-mij` | 97, 97, 97 | **2.56 s** x3 | 96, then 100 after the fix below | 100 |
| `/nl/projecten` | 97, 97, 97 | **2.64 s** x3 | 96, then 100 after the fix below | 100 |
| `/nl/contact` | 98, 98, 98 | 2.41 s x3 | 100 | 100 |

- **LCP is still over the 2.5 s budget on three pages**, and Projecten went from 2.57 to 2.64 s since the afternoon. CLS 0, TBT 0 to 3 ms. 15 script requests per page, 16 on Projecten.
- **Accessibility fell to 96 on two pages, both fixed and re-run at 100** (also `/nl`, `/nl/contact`, a case page and `/en/about`):
  - Projecten: the reveal faded blocks in, so a card half in view was half transparent and its text failed contrast (1.2:1). The reveal now only rises, without fading.
  - Over mij: the decorative numbers on the ambition cards were den-300 on white (2.0:1); now den-500.

## 2026-11-22 (evening): initial JS after the livelier content and the list per language

`npm run size` counts what a page preloads. A page also fetches, at hydration, the chunks its own load needs; those are listed beside it here.

| Page | Preloaded | Fetched at hydration | In all |
|---|---|---|---|
| `/nl`, `/nl/over-mij`, `/nl/contact` | 65.8 KB in 10 files | the page's sections: 0.3 to 1.3 KB | 66.1 to 67.1 KB |
| `/nl/projecten` | 68.0 KB in 11 files | the list in Dutch 1.3 KB, the body 0.3 KB | **69.6 KB** (budget 70) |
| `/nl/projecten/topobinder` | 66.5 KB in 10 files | the case: not measured | not measured |

Projecten makes 15 script requests at load. Not measured: Lighthouse (LCP was 2.56 s on three pages this afternoon, parked by Andreas), frame times.

## 2026-11-22 (afternoon): Lighthouse after Tier 0, the route strip, the copy and the covers. LCP is over budget on three pages.

On mains (BatteryStatus 2 before and after). Lighthouse 13.6.0, mobile preset, headless Chromium 1255, `vite preview`, HTTP/1.1, local; three runs each.

| Page | Performance | LCP | Accessibility, Best Practices, SEO | CLS, TBT |
|---|---|---|---|---|
| `/nl` | 97, 97, 97 | **2.56, 2.56, 2.56 s** | 100, 100, 100 | 0, 0 ms |
| `/nl/over-mij` | 97, 97, 97 | **2.56, 2.56, 2.56 s** | 100, 100, 100 | 0, 0 ms |
| `/nl/projecten` | 97, 95, 97 | **2.57, 2.86, 2.56 s** | 100, 100, 100 | 0, 0 ms |
| `/nl/contact` | 98, 98, 98 | 2.41, 2.41, 2.41 s | 100, 100, 100 | 0, 0 ms |

- **LCP is over the 2.5 s budget on Home, Over mij and Projecten**, by 0.06 s; Contact is under it. Yesterday evening all measured pages were at 2.41 to 2.42 s. This is the same step of about 0.15 s seen before (2026-11-21): the simulation lands in one of two states.
- **Ruled out by an A/B build in the same session**: the body chunk per page. With the bodies bundled again, Over mij and Home measured 2.56 to 2.58 s (two runs each).
- **Not found**: what moved three pages into the slower state. Candidates, none tested: the script and style bytes added today (63.7 KB against 62.6 KB of JS; one more script request), the longer HTML with real copy and the route strip (3.8 KB gzip on Contact, 4.2 to 5.9 KB on the others), or the state of this machine today (yesterday the same commit measured 0.15 s apart between morning and evening). Contact has the lightest poster (65 KB against 71 to 79 KB) and the shortest HTML, which fits a byte threshold but does not prove one.
- Initial JS now: 63.7 KB on Home, Over mij and Contact, **69.6 KB on Projecten** (budget 70), 68.0 KB on a case page. Each case adds about 0.45 KB to Projecten because the cards of both languages are bundled.
- Cover images: 28 to 44 KB AVIF each (36 to 80 KB WebP), lazy, below the first view on a phone.

## 2026-11-22: initial JS with the live site's copy

| Page | Copy bundled with every page | Bodies as chunks per page |
|---|---|---|
| `/nl`, `/nl/over-mij`, `/nl/contact` | 66.1 KB in 10 files | 63.7 KB in 10 files |
| `/nl/projecten` | **71.1 KB in 11 files (over the 70 KB budget)** | 68.7 KB in 11 files |
| `/nl/projecten/topobinder` | not measured | 67.3 KB in 10 files |

Not in these figures: the page's own body chunk, fetched at hydration (Over mij, the longest: 1.3 KB gzip). **Lighthouse was not run today** (the laptop was on battery at this point) after Tier 0, the route strip and this change; the LCP margin was 0.08 s, so run it on mains before relying on it.

## 2026-11-22: Tier 0 (motion off, reduced motion, save-data) loads the poster only

Counted from the resource timings of a production build (`vite preview`, local), reduced motion, after the load event and after visiting all four stops.

| | Before | Now |
|---|---|---|
| Stage images on a direct landing | the poster, then the layers and the car: 670 to 940 KB | the poster: 2 images |
| Stage images after visiting all four stops, phone | not measured | 8 images, 292 KB (73 KB a stop) |
| Stage images after visiting all four stops, desktop | not measured | 8 images, 800 KB (200 KB a stop) |

Initial JS on Home: 63.3 KB gzip in 10 files (budget 70). Not re-measured: Lighthouse, and the "before" column is the figure from the carried-over note, not a fresh run.

## 2026-11-22: what the remaining long drive frames are made of

On mains (BatteryStatus 2 before and after every batch). Same test as the entry below: `npm run capture:gpu`, frame-time test only, 10 drives per viewport, 3 interrupted, 4x CPU.

### Changes
1. A car's U-turn frames (96 elements) mount six at a time, in idle time, while the car stands still (`attachTurn` in `Stage.svelte`); the controller plays the turn only once all are in (`turnReady`). They leave with the car and are built in slices again when it returns.
2. A link pointed at before the first view's images are let through is remembered, and its art is preloaded once they are (`pointed`). Before, that hover was dropped, and the art was mounted at the click.

### Frames over 32 ms per 10 drives, and the slowest frame (three runs each)

| Viewport | Night before | After change 1 | After changes 1 and 2 |
|---|---|---|---|
| 360x800 | 5, 5, 6; max 61 to 97 ms | 12, 6, 4; max 55 to 67 ms | 8, 9, 8; max 67 ms |
| 390x844 | 3, 4, 3; max 48 to 55 ms | 10, 2, 2; max 36 to 73 ms | 6, 5, 6; max 55 to 66 ms |
| 1440x900 | 6, 6, 6; max 79 to 85 ms | 6, 7, 5; max 127 to 152 ms | 6, 6, 8; max 55 ms |
| 1920x1080 | 1, 1, 4; max 55 to 65 ms | 3, 4, 2; max 43 to 49 ms | 6, 6, 8; max 55 to 73 ms |

- **The budget is still not met, and the count did not go down.** Batches from different sessions differ by more than the changes do; only the slowest frame on 1440 (152 to 55 ms) is clearly the second change, which removed the art mount from the first click.
- **Where the frames fall now (last batch, 82 long frames in 12 runs)**: every one is on a click. Frame 0 to 2 of a drive, or frame 66 to 74 of an interrupted one (the second click, 300 ms in). None in between, in any run.

### What a click frame is made of (Chromium traces of the first drive, 360x800 and 1440x900)
- **The page change**: one main-thread task of 36 to 51 ms at 4x CPU, starting 3 to 16 ms after the click: Svelte's update of the page (microtasks 14 to 21 ms, functions 11 to 14 ms), layout 5 to 10 ms, style 5 ms. Unthrottled that is 9 to 13 ms. It sits around the 32 ms line, which is why the count swings between batches. The stage's own part of it was not separated.
- **On phone sizes, the first drive only**: 58 ms in the GPU process about 70 ms after the click, with the main thread idle. The trace shows a pipeline being created and its shader compiled (`CreatePipelineAsync`, `ShaderModuleD3D11::Compile`). It happens once per browser profile; Playwright starts every run with an empty one, a visitor's browser keeps its compiled shaders on disk. This is 3 to 5 of the 8 to 9 frames at 360. Not found: which draw needs the new pipeline, and why only at phone width.
- **Not the cause**: the turn frames. The first drive at 360 has the same 3 to 4 long frames when the click comes 3 s after load, with everything mounted and decoded.
- A second click mid-drive is the only place where these frames can show: at the first click the car stands still.

### Not measured
A real phone. Memory. Lighthouse after these two changes (initial JS is 63.0 KB gzip on Home, was 62.6). What the page change costs with the stage out of the picture.

## 2026-11-21 (night): where the long drive frames fall, and what three changes did to them

On mains (BatteryStatus 2 before and after). `npm run capture:gpu`, frame-time test only: 10 drives per viewport, 3 interrupted by a second click, 4x CPU, GPU compositing. Headless Chromium paints at about 155 fps here, so frame N is about N x 6.5 ms into the drive.

### Breakdown of the evening's run (before any change)
- **The second click of an interrupted drive** (frame 61 to 63, one per interrupted drive): 36 to 127 ms. The new stop's whole art set was created in that frame; the worst was a second click to Contact, which also created the second car.
- **The first frame of a drive** (the click): 33 to 44 ms in some drives.
- **On desktop sizes, one frame about 0.8 s in** (frame 125 to 134): 30 to 55 ms, where the next art set starts to fade in.
- The stage's own work per frame stayed at 1 to 2 ms (12 ms on frames that touch the turn): the long frames are not the drive loop.

### Changes
1. An art set that mounts after the first view is built one layer per frame (`built` in `Stage.svelte`); a car's turn frames are mounted only while the car stands still.
2. A car joins the DOM in a frame of its own, once its art set is built.
3. An art set that is loaded but not shown sits at 1% opacity (`WARM` in `controller.ts`), so it is painted when it becomes ready and not in the first frame of its fade.

### Frames over 32 ms per 10 drives, and the slowest frame

| Viewport | Before (one run) | After change 1 (three runs) | After all three (three runs) |
|---|---|---|---|
| 360x800 | 7, max 116 ms | 15, 5, 7; max 139, 85, 97 ms | 5, 5, 6; max 61, 73, 97 ms |
| 390x844 | 5, max 127 ms | 1, 2, 2; max 79, 67, 55 ms | 3, 4, 3; max 48, 55, 55 ms |
| 1440x900 | 5, max 85 ms | 18, 6, 6; max 136, 85, 55 ms | 6, 6, 6; max 79, 79, 85 ms |
| 1920x1080 | 6, max 103 ms | 8, 6, 2; max 62, 121, 55 ms | 1, 1, 4; max 55, 61, 65 ms |

- **The budget (no frame over 32 ms) is still not met.** The count per 10 drives hardly moved; the slowest frame is lower on phones (116 to 127 ms down to 48 to 97 ms) and about the same on desktop sizes.
- **What the changes did do**: the frame about 0.8 s into a drive is gone (0 long frames outside the click frames in six runs at 360 and 1440 after change 3), and a second click no longer costs 85 to 127 ms.
- **What is left, classified over those six runs (34 long frames)**: 18 in the first drive after the page loads (frames 0 to 3, up to 79 ms), 16 on the frame of a click (the first frame of a drive, or the second click of an interrupted one, 36 to 73 ms), none anywhere else.
  - The first drive: the test clicks about 250 ms after hydration, at 4x CPU, while the page is still letting its deferred images through and mounting the first car's 192 turn-frame elements. A visitor who clicks within a second of load on a slow phone gets this; one who waits does not. Not broken down further.
  - The click frame: the page change itself (SvelteKit navigation, the new page's content) plus the shells of the new art set. The car has not moved yet in a drive's first frame, so there it cannot show as a stutter; on a second click mid-drive it can.
- One run is not a measurement here: the same build gave 5 and 15, or 6 and 18, in consecutive runs. Compare medians of three.
- Not measured: a real phone, where the 4x CPU stand-in may be off in either direction; decoded memory with art at 1% (the layers of a preloaded set are now painted, so their textures are held while the pointer rests on a link).

## 2026-11-21 (late evening): fewer script files in the first load; LCP is back under budget

On mains (BatteryStatus 2). One setting in `vite.config.ts`: modules that three or more entries share go into one chunk (`codeSplitting.groups`, Rolldown 1.2.19 under Vite 8.3.8).

### Initial JS (gzip) and script files per page

| Page | Before | Now |
|---|---|---|
| `/nl`, `/nl/over-mij`, `/nl/contact` | 64.7 KB in 21 files | 62.6 KB in 10 files |
| `/nl/projecten` | 68.7 KB in 22 files | 66.7 KB in 11 files |
| `/nl/projecten/topobinder` | 67.4 KB in 21 files | 65.4 KB in 10 files |

Checked per page that nothing meant to load later is in the first load: no U-turn frames, no sample projects, no project list outside Projecten, no whole case outside its page, no valibot.

### Lighthouse, before and after in one batch (13.6.0, mobile preset, headless Chromium 1255, `vite preview`, HTTP/1.1, local; three runs each)

| Page | Before (`16eaf68`, built in a worktree) | Now |
|---|---|---|
| `/nl` | 2.76, 2.58, 2.58 s (96, 97, 97) | 2.42, 2.42, 2.42 s (98, 98, 98) |
| `/nl/projecten` | 2.72, 2.72, 2.72 s (96, 96, 96) | 2.42, 2.42, 2.42 s (98, 98, 98) |
| `/nl/contact` | 2.62, 2.58, 2.58 s (97, 97, 97) | 2.41, 2.41, 2.41 s (98, 98, 98) |

- **LCP is under the 2.5 s budget again on every page measured, Projecten included**, and no run of nine landed in the slower state. The margin is 0.08 s, as thin as before: re-run after any change to the first view.
- The evening's reading stands: the two states of the simulation were about one round trip apart, and the number of requests ahead of the first view decided which one a run landed in. Halving the script files moved every page into the faster one; the extra files of Projecten's own route no longer cost anything.
- TBT 0 to 24 ms.

### Not re-measured
`/nl/over-mij`, the other Lighthouse categories, first view, drive frames (still 5 to 7 over 32 ms per 10 drives at 4x CPU, see below), HTTP/2 with brotli, a real phone.

## 2026-11-21 (evening): four art sets, two cars, Projecten on its own route. Two budgets are over.

All on mains (BatteryStatus 2 before and after), after a day of rendering; the laptop was charging from 67%.

### Initial JS (`npm run size`, gzip)

| Page | Before the split | Now |
|---|---|---|
| `/nl`, `/nl/over-mij`, `/nl/contact` | 69.1 KB | 64.7 KB |
| `/nl/projecten` | 69.1 KB | 68.8 KB |

- Projecten has its own route node, so the project list is in that page's chunk only. The layout fetches the chunk 3 s after the load event (`preloadCode`), and SvelteKit fetches it on hover or touch.
- **Found on the way: valibot was in the browser bundle** since the project list (commit `c88edc9`): `cases.ts` imported the value `PROJECT_KINDS` from `schema.ts`, and with it the schemas. The kinds now live in `kinds.ts`. That was about 1.2 KB of the 69.1.

### Lighthouse (13.6.0, mobile preset, headless Chromium 1255, `vite preview`, HTTP/1.1, local)

| Page | Performance | LCP (three runs) |
|---|---|---|
| `/nl` | 96, 97, 97 | 2.73, 2.58, 2.58 s |
| `/nl/over-mij` | 97, 97, 97 | 2.58, 2.58, 2.57 s |
| `/nl/projecten` | 96, 96, 96 | 2.71, 2.71, 2.71 s |
| `/nl/contact` | 97, 97, 97 | 2.59, 2.58, 2.58 s |

- **LCP is over the 2.5 s budget on every page in this batch, and it is not today's code.** The commit from this morning (`dd74b6b`, logged at 2.42 to 2.43 s below) was built in a worktree and measured in the same batch: `/nl` 2.61 and 2.58 s, `/nl/projecten` 2.58 and 2.58 s. The simulated LCP has two states about 0.15 s apart (this morning's runs already show both: 2.42, 2.43, 2.62 s); this evening every run lands in the upper one. Which state a run lands in depends on the observed timings of the machine, not on the page. The honest reading: the local margin was 0.07 s and is now gone on this machine in this state. Over HTTP/2 with brotli the same pages measured 1.8 s (2026-11-20); that has not been re-run.
- **Projecten is 0.13 s slower than the other stops, and that is the split.** Same batch: 2.58 s before the split (commit `7affeb4`), 2.71 s after. The page now preloads two more script files than the others (23 against 21), which costs about one round trip in the HTTP/1.1 simulation. So the split bought 4.4 KB on three pages and cost Projecten 0.13 s of simulated LCP.
- A first guess, that fetching Projecten's chunk right after the load event competed with the first view, was wrong: moving it to 3 s after load changed nothing (kept anyway, it is the calmer place for it).
- TBT 0 to 40 ms; other categories not re-run.

### First view (`npm run first-view`; phones throttled like Lighthouse mobile, desktops not)

| Page | Images, phone | Images, desktop | LCP, phone (throttled, real paint) |
|---|---|---|---|
| `/nl` | 77 KB | 205 KB | 1.76 to 1.78 s |
| `/nl/projecten` | 74 KB | 203 KB | 1.75 s |
| `/nl/contact` | 64 KB | 173 KB | 1.64 to 1.68 s |

Within the image budgets (350 KB phone, 700 KB desktop). The LCP element is the poster on every page. Images warmed after load: 610 to 694 KB on phones, 770 to 972 KB on desktops.

### Drive frames (`npm run capture:gpu`, 10 drives per viewport, 3 interrupted, 4x CPU, GPU compositing)

| Viewport | p95 | max | frames > 32 ms | this morning (two art sets) |
|---|---|---|---|---|
| 360x800 | 12.1 ms | 115.6 ms | 7 | 1 to 3 |
| 390x844 | 6.9 ms | 127.2 ms | 5 | 1 to 3 |
| 1440x900 | 12.1 ms | 84.8 ms | 5 | 1 to 3 |
| 1920x1080 | 12.1 ms | 103.0 ms | 6 | 1 to 3 |

- **Worse than this morning: 5 to 7 frames over 32 ms per 10 drives, the slowest 85 to 127 ms.** The budget (no frame over 32 ms) is for a real phone; 4x CPU stands in for it. What changed: every stop now has its own art, so every drive mounts an art set (this morning Home to Over mij shared one), and a drive to or from Contact also mounts a second car with its 96 turn frames. The test rests the pointer on the link only before the first click of a drive, so a second click mid-drive mounts art without a preload. Which of these the long frames fall on was not broken down.
- Mean 155 to 159 fps, p95 7 to 12 ms: the drive itself is smooth; the cost is in single frames.

### Decoded image memory (Home to Projecten, every loaded stage image counted once)

Unchanged: 38 MB parked, 62 MB at the peak at 1x; 71 and 115 MB at 1440 with 2x images. **Not measured: a drive to or from Contact**, where two cars and two sets of turn frames are loaded; the test does not make that drive.

### Not measured
A real phone. HTTP/2 with brotli. Accessibility, Best Practices and SEO. A case page on a throttled connection (its content is now a chunk of its own).

## 2026-11-21: Lighthouse and first view after M4 step 1; the station moves into the poster

Lighthouse 13.6.0, mobile preset, headless Chromium 1255, `vite preview` (HTTP/1.1, local), on mains. Three runs per page, Performance only unless noted.

| Page | Performance | LCP | TBT |
|---|---|---|---|
| `/nl` | 98, 98, 97 | 2.42, 2.43, 2.62 s | 30 to 59 ms |
| `/nl/projecten` | 98, 97, 96 | 2.43, 2.43, 2.65 s | 54 to 71 ms |
| `/en/projects` | 98, 98, 97 | 2.42, 2.43, 2.43 s | 35 to 89 ms |

Accessibility, Best Practices, SEO on `/nl/projecten`: 100 / 100 / 100. CLS 0.

- **Found on the way: `/nl/projecten` was over the LCP budget** with the station as its own image in the first view: 2.57 s in three runs out of three (budget 2.5 s), while `/nl` measured 2.42 s in the same batch. A third first-view request ahead of the poster costs about one round trip in the simulation. `fetchpriority="low"` on it gave 2.50 to 2.53 s: not enough. The station is now composited into the back poster by the export, and its own sprite mounts with the layers: 2.43 s, level with Home.
- **A/B against M3** (commit `f81698f` built in a separate worktree, served next to the current build, same batch): `/nl` 2.42 to 2.43 s on both, `/nl/over-mij` 2.42 to 2.43 s on both, Performance 98 on both. TBT 24 to 48 ms at M3, 31 to 47 ms now with one run at 116 ms. So art per stop, the crossfade and the preload cost the first view nothing measurable.
- **Noise**: the first run of a batch sometimes reads 2.6 s (seen on `/nl` and `/nl/projecten`, and at M3's own numbers before); the very first batch of the morning, run right after a build with all four categories, read 2.58 to 2.65 s on two pages and was what prompted the A/B. The margin under 2.5 s is about 0.07 s locally, as before; over HTTP/2 with brotli it was 1.8 s (2026-11-20), not re-measured.

### First view (`npm run first-view`)

| Viewport (DPR) | `/nl` images | `/nl/projecten` images | JS (raw) | Loaded after the load event | LCP (own script) |
|---|---|---|---|---|---|
| 360×800 (3) | 77 KB (2 files) | 72 KB (2 files) | 192 KB | 677 to 686 KB | 1.58 to 1.68 s |
| 390×844 (3) | 77 KB (2 files) | 72 KB (2 files) | 192 KB | 686 to 691 KB | 1.59 to 1.69 s |
| 1440×900 (2) | 205 KB (2 files) | 199 KB (2 files) | 192 KB | 941 to 963 KB | 0.10 s |
| 1920×1080 (1) | 205 KB (2 files) | 199 KB (2 files) | 192 KB | 880 to 891 KB | 0.11 to 0.12 s |

Budgets: 350 KB of first-view images on mobile, 700 KB on desktop. JS was 178 KB raw at M3.

## 2026-11-21: art preloaded on hover, focus or touch

`npm run capture:gpu`, on mains (BatteryStatus 2 before and after), 10 drives per viewport (3 interrupted), 4x CPU, GPU compositing. The pointer rests on the link 250 ms before each first click.

| Viewport (DPR) | p95 | max | frames > 32 ms | without preload (2026-11-20, mains) | before M4 (2026-11-19) |
|---|---|---|---|---|---|
| 360×800 (3) | 6.2 ms | 48.6 ms | 1 | 8 | 2 |
| 390×844 (3) | 6.2 ms | 54.5 ms | 2 | 7 | 1 |
| 1440×900 (1.5) | 6.2 ms | 48.6 ms | 1 | 12 | 1 |
| 1920×1080 (1) | 12.1 ms | 48.5 ms | 3 | 10 | 1 |

- Drives to a stop with other art now start clean: their slowest frame is 12 to 25 ms (was 36 ms on mains, 75 to 135 ms on battery).
- What is left, per drive: the interrupted drive whose second click goes to other art (48 to 55 ms at frame 60, the set created mid-drive, in all four viewports), the very first drive at 390 and 1920 (33 to 34 ms at frame 0, the known first-drive stall), and one 48 ms frame at 1920.
- Worst interaction (click to next paint) 64 ms, was 16 to 40 ms; budget 200 ms. The interrupted second click has no rest before it, so the set is created right before that click and delays it.
- Initial JS 62.3 KB gzip (was 62.0).
- A first run the same morning started on battery and ended on mains; discarded.
- Not re-run: Lighthouse, `npm run first-view`. Not measured: a real phone, where touch gives about 100 ms between touchstart and click.

## 2026-11-20: Topobinder station as stop scenery; art sets mount after the page change

- Station sprite: 5.4 KB (1x AVIF), 6.3 KB (2x); in the first view of `/nl/projecten` and `/en/projects` only. Initial JS 62.0 KB gzip (was 61.9).
- Decoded image memory (as in the entry below): parked at Home 38.1 MB, peak 61.5 MB, parked at Projecten 33.3 MB at 1x; 71.4, 115.7 and 60.9 MB at 2x. Projecten is lighter than before because its scene has no poles.
- Click to new heading (smoke test, limit 100 ms): 110 ms with the art set created inside the click; under 100 ms with it created after the navigation completes.
- **Drive frames were measured on battery (BatteryStatus 1), so they do not compare with the entry below.** A/B on battery at 390x844 (10 drives, 4x CPU, GPU compositing), slowest frame of each drive to other art and the frame it fell on:
  - created inside the click: 75 to 135 ms, at frame 1 (the car has not moved);
  - created after the navigation (shipped): 107 to 128 ms, at frames 5 to 10 (the car is pulling away); one first drive 246 ms.
  - Drives between stops that share art: 30 ms in both.
  - Same cost, moved. On mains that frame was 36 ms (entry below). To do on mains: re-run `npm run capture:gpu`. The fix for the frame itself is preloading the target's art before the click.
- Not re-run: Lighthouse, `npm run first-view`.

## 2026-11-20: two art sets in one drive (M4 step 1, rough Projecten stop)

`npm run capture:gpu`, on mains (BatteryStatus 2). Home and Projecten have their own art; Over mij and Contact share Home's.

### Decoded image memory (every loaded stage image counted once, width x height x 4 bytes)

| Viewport (DPR) | Parked at Home | Peak during the drive to Projecten | Parked at Projecten |
|---|---|---|---|
| 360×800 (3), 390×844 (3), 1920×1080 (1): 1x images | 38.1 MB (148 files) | 66.2 MB (192 files) | 38.0 MB (148 files) |
| 1440×900 (1.5): 2x images | 71.4 MB | 126.1 MB | 71.3 MB |

- One art set is about 28 MB at 1x and 55 MB at 2x (layers plus their blurred copies); the car with its 96 turn frames is the other 10 to 16 MB and is shared. A drive between two sets holds both for about a second; the set left behind is removed from the DOM when it has faded out.
- This counts what is in the DOM, not what the browser keeps decoded or on the GPU. Not measured: a third set after a retarget (needs a third art set), and real device memory.

### Drive frames (10 drives per viewport, 3 interrupted, 4x CPU, GPU compositing)

| Viewport (DPR) | p95 | max | frames > 32 ms | was (2026-11-19) |
|---|---|---|---|---|
| 360×800 (3) | 6.3 ms | 60.6 ms | 8 | 2 |
| 390×844 (3) | 6.2 ms | 60.7 ms | 7 | 1 |
| 1440×900 (1.5) | 12.1 ms | 103.1 ms | 12 | 1 |
| 1920×1080 (1) | 12.1 ms | 60.4 ms | 10 | 1 |

- Worse than before, and over the section 9 line (no frame over 32 ms) in this stand-in for a mid-range phone. Per drive (390 and 1440): the long frames are frame 1 of a drive (36 ms, the frame in which the next art set's elements are created; the stage's own callback stays under 3 ms, so it is DOM and style work), frames 2 to 10 of the very first drive (the known first-drive stall, up to 103 ms at 1440), and frame 63 of a retargeted drive (36 ms, the mount for the new target). Drives between stops that share art have none.
- The crossfade itself costs nothing measurable: p95 stays at one or two 166 Hz refreshes, as before.
- At frame 1 the car has not moved yet, so the stall delays the start rather than stuttering the ride; at 4x CPU it is about 36 ms. Still a regression. Proposed fix: mount and decode the target's art on hover, focus or touch of a nav link (section 6), so the work is done before the click.

### Weight

- Initial JS 61.9 KB gzip for `/nl` (`npm run size`; budget 70 KB, was 59.3 KB): the second manifest. See DECISIONS.md for the plan to load manifests on demand.
- Projecten art: 622 KB (1x AVIF) or 607 KB (2x) for the layers after the poster, 89 KB of blurred copies; posters 77 KB (phone) and 205 KB (desktop), as at Home. A first drive to Projecten downloads its layers and blurred copies, about 700 KB, during the ride.
- Not re-run: Lighthouse and `npm run first-view`.

## 2026-11-20: Tier 0 poster (M3 exit, second run)

Same Lighthouse setup as the entry below (13.6.0, mobile preset, headless Chromium 1255, on mains).

| Server | Runs | Performance | LCP | TBT | Accessibility / Best Practices / SEO |
|---|---|---|---|---|---|
| `vite preview`, HTTP/1.1, local | 12 | 98 in all 12 | 2.415 to 2.44 s | 23 to 47 ms | 100 / 100 / 100 |
| Node `http2` with brotli | two pages | 99 to 100 | 1.80 s | | 100 / 100 / 100 |
| Desktop preset | | 100 | | | 100 / 100 / 100 |

Before the poster, on the same local server: 78 to 80, LCP 5.3 to 6.1 s. The LCP element is now the back poster. Its request starts only once the HTML has arrived and shares the line with the JS and fonts, so the local margin is small.

Correction to the entry below: its HTTP/2 server sent no compression. It now sends brotli for text, as any real host does.

### First view (`npm run first-view`; phones throttled like Lighthouse mobile, desktops not)

| Viewport (DPR) | Images | Fonts | JS (raw) | CSS | HTML | Loaded after the load event | LCP (own script) |
|---|---|---|---|---|---|---|---|
| 360×800 (3) | 77 KB (2 files) | 63 KB | 178 KB | 24 KB | 12 to 13 KB | 686 KB | 1.60 to 1.68 s |
| 390×844 (3) | 77 KB (2 files) | 63 KB | 178 KB | 24 KB | 12 to 13 KB | 674 to 686 KB | 1.58 to 1.59 s |
| 1440×900 (2) | 205 KB (2 files) | 63 KB | 178 KB | 24 KB | 12 to 13 KB | 941 KB | 76 to 108 ms |
| 1920×1080 (1) | 205 KB (2 files) | 63 KB | 178 KB | 24 KB | 12 to 13 KB | 880 KB | 120 ms |

Budgets: 350 KB of first-view images on mobile, 700 KB on desktop. Initial JS 59.3 KB gzip for `/nl` (`npm run size`; budget 70 KB, was 58.6 KB).

### The swap from poster to layers

Layer images held back, the stage captured with the poster, then again after the swap; per pixel the largest channel difference (0 to 255):

| Viewport (DPR), page | Mean | p95 | p99 | Max |
|---|---|---|---|---|
| 360×800 (2), /nl | 3.68 | 12 | 20 | 120 |
| 390×844 (3), /nl/over-mij | 4.32 | 15 | 26 | 124 |
| 1440×900 (2), /nl/over-mij | 3.93 | 13 | 21 | 114 |
| 1920×1080 (1), /nl | 3.30 | 10 | 16 | 64 |

No shift, and side by side no visible change.

### Drive frames (`npm run capture:gpu`: 10 drives per viewport, 3 interrupted, 4x CPU, GPU compositing, on mains)

| Viewport | p95 | Max | Frames > 32 ms | Slowest interaction |
|---|---|---|---|---|
| 360×800 | 6.2 ms | 151.5 ms | 2 | 16 ms |
| 390×844 | 6.2 ms | 36.5 ms | 1 | 16 ms |
| 1440×900 | 6.2 ms | 90.8 ms | 5 | 24 ms |
| 1920×1080 | 6.3 ms | 36.4 ms | 2 | 24 ms |

Same p95 as before the poster. The long frames are the known first-drive stall; 1440 had 1 to 4 in earlier runs.

## 2026-11-20: M3 exit check: Lighthouse, keyboard, fallbacks

Lighthouse 13.6.0, mobile preset (simulated throttling: 150 ms RTT, 1.6 Mbit/s, 4x CPU), headless Chromium 1255, on mains. Command: `CHROME_PATH=<chromium> npx lighthouse <url> --only-categories=performance,accessibility,best-practices,seo`.

Over HTTP/1.1 (`vite preview`, local):

| Page | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| /nl | 79 | 100 | 100 | 100 | 5.9 s | 0 | 28 ms |
| /nl/over-mij | 80 | 100 | 100 | 100 | 5.3 s | 0 | 37 ms |
| /en/about | 78 | 100 | 100 | 100 | 6.1 s | 0 | 20 ms |
| /nl/contact | 79 | 100 | 100 | 100 | 5.8 s | 0 | 22 ms |

Over HTTP/2 (the same build from a 40-line Node `http2` server with a self-signed certificate, closer to any real host, but without compression: see the poster entry above), Performance only, three runs per page: /nl 89, 89, 89 (LCP 3.75 s); /nl/over-mij 96, 88, 89 (LCP 2.68 to 3.81 s); /en/about 89, 89, 97 (LCP 2.55 to 3.75 s). FCP 1.2 to 1.3 s throughout.

- **Over budget** (CLAUDE.md section 9: LCP under 2.5 s, Performance 90+). The LCP element is a stage image: a nearly empty slice of the front plants (`front-2@1x`, 1 KB, 346 × 224 px on screen), the last of the 17 first-view images in document order. In the simulation it finishes only after the other 16 images, the fonts and the JS. Our own first-view script measured phone LCP at 1.4 to 2.2 s because it throttles each request rather than simulating the page as a whole; Lighthouse is the stricter, and the one recruiters run.
- Tried, not kept: `fetchpriority="high"` on the two visible front slices (HTTP/2: 88 and 89, LCP 3.8 s; no better).
- Accessibility 100 everywhere; Best Practices 100; SEO 100. CLS 0. TBT under 40 ms.
- Keyboard (390 and 1440, `/nl` and `/en/about`): skip link, wordmark, the four stops, the language link, the motion toggle and the hero's two links, each with the 2 px ember ring; nothing inside the stage takes focus (`aria-hidden`), one `h1`, landmarks `header`, `nav` (named), `main`. On phones the order runs wordmark, route (second row), then language and motion (first row): the controls sit after the route in the source, which matches the desktop row.
- Fallbacks (390 and 1440): without JS the route shows the current stop lit and no road, the car parked, the sign, the language link (the motion toggle is hidden); with reduced motion and with the toggle off a click swaps the stop in place (0 frames), the route marker and the sign jump.
- Not done: a screen reader pass (needs a person; checklist in `docs/A11Y-CHECK.md`), and a real mid-range phone.

## 2026-11-20: route map, the winding road only (M3)

Initial JS 58.6 KB gzip for `/nl` (budget 70 KB), was 59.5 KB with all three variants. Per frame unchanged from the variant run below (one marker transform).

## 2026-11-20: route map variants (M3, `?map=a|b|c`)

Initial JS 59.5 KB gzip for `/nl` (budget 70 KB), was 57.3 KB, with all three variants in (route geometry, the marker listener, the strip); the variants not picked will go. Per frame the stage now also writes one transform: the route marker.

Drive frames at 390×844 (DPR 3), 10 drives (3 interrupted), 4x CPU, GPU compositing, on mains, alternating with the previous commit (`32abe19`, separate worktree):

| Run | p95 | max | frames > 32 ms |
|---|---|---|---|
| previous commit, three runs | 12.1 / 6.2 / 6.2 ms | 96.8 / 163.6 / 145.7 ms | 2 / 3 / 4 |
| route map (variant a), three runs | 12.1 / 6.2 / 6.2 ms | 96.9 / 157.8 / 145.5 ms | 6 / 3 / 3 |

- 1440×900 (DPR 1.5) on mains, one run each: previous commit p95 12.0 ms, max 157.6 ms, 3 frames over 32 ms; route map p95 12.1 ms, max 290.9 ms (one frame), 3 frames over 32 ms. A first round taken on battery is left out.
- No measurable cost: the 6 in the first 390 run did not come back in two more. The long frames are the known first-drive stall.

## 2026-11-19: SEO base (M3)

Initial JS 57.3 KB gzip for `/nl` (budget 70 KB), was 56.8 KB: the page head component (canonical, alternates, Open Graph, JSON-LD) that keeps the head in step on client-side navigation. HTML per page 0.56 KB larger (0.73 KB on Home, with the Person), measured on the new tags. Images, stage and frame times untouched.

## 2026-11-19: English and the UI dictionary (M3)

Initial JS 56.8 KB gzip for `/nl` (budget 70 KB), was 56.0 KB: the English stop pages join the content chunk, plus the dictionary and the language switch. Images, stage and frame times untouched.

## 2026-11-19: content from Markdown (M3)

Initial JS 56.0 KB gzip (`npm run size`, budget 70 KB), was 55.5 KB: the four compiled Dutch stop pages are one 0.86 KB gzip chunk. Markdown, YAML and schema code: 0 bytes in the browser (build time only). Images, stage and frame times untouched.

## 2026-11-19: stops on a grid, sign dodges the poles

Images and JS weight unchanged (the manifest gains two numbers; the sign position is set once per placement, nothing per frame). Drive frames, 10 drives per viewport (3 interrupted), 4x CPU, GPU compositing, on mains power:

| Viewport (DPR) | p95 | max | frames > 32 ms |
|---|---|---|---|
| 360×800 (3) | 6.3 ms | 169.7 ms | 2 |
| 390×844 (3) | 6.2 ms | 42.5 ms | 1 |
| 1440×900 (1.5) | 6.3 ms | 54.5 ms | 1 |
| 1920×1080 (1) | 6.7 ms | 66.7 ms | 1 |

- The 170 ms frame at 360 came back in two reruns (158 and 164 ms, 4 to 5 frames over 32 ms), so it was checked against the previous commit (`aeec751`, built in a separate worktree). By then the laptop was on battery (BatteryStatus 1, 2.5 GHz), so these runs compare with each other only. Capture at 360: previous commit p95 18.2 and 13.1 ms, max 182 and 580 ms, 32 and 17 frames over 32 ms; this change p95 12.2 ms, max 338 ms, 13 frames. Long-frame log (12 drives, two runs each): previous commit 14 and 11 frames over 32 ms (max 255 and 248 ms), this change 4 and 5 (max 91 and 212 ms). In both, the long frames fall at the start of the first drive (s below 0.4 H): the known first-drive stall, not this change.
- A drive from a stop is 0.1 s shorter (5.41 H instead of 6), so the loop runs about 0.1 s less per drive.

## 2026-11-19: camera dolly while driving (depth variant b, 3 m)

Images and JS weight unchanged (transforms only). Drive frames, 10 drives per viewport (3 interrupted), 4x CPU, GPU compositing, on mains power:

| Viewport (DPR) | p95 | max | frames > 32 ms |
|---|---|---|---|
| 360×800 (3) | 6.2 ms | 42.4 ms | 1 |
| 390×844 (3) | 6.2 ms | 48.5 ms | 1 |
| 1440×900 (1.5) | 6.5 ms | 42.4 ms | 1 |
| 1920×1080 (1) | 12.2 ms | 48.6 ms | 5 |

- 1920 A/B, two runs each: dolly off p95 6.4 and 12.1 ms, dolly on 11.9 and 12.1 ms. The capture browser runs at 166 Hz, so p95 snaps to one (6 ms) or two (12 ms) refreshes; at 1920 it lands on either, with or without the dolly. Both are under a 60 Hz frame (16.7 ms). No measurable cost from the dolly.
- Long frames logged with the drive state (390x844, 12 drives each): with the dolly 6 frames over 32 ms (max 109 ms), without 3 (max 103 ms). All but one fall in the first frames of a drive at speed 0.35 to 1.6 H/s and dolly 0.00 to 0.01: the known first-drive stall, not the camera move. One single 439 ms frame in a dolly run did not reproduce.
- The loop runs about 1.1 s longer per drive (preset b: car still at 2.97 s, camera back at 4.07 s).

## 2026-11-19: landscape with backlight, ground fog, poles, poplars and a church

First view (images): phones 263 KB of 350 (17 files, was 235 KB), 1440@2x 662 KB of 700 (31 files, was 677 KB), 1920@1x 598 KB of 700 (was 560 KB). Phone LCP 1.5 to 1.7 s (throttled like Lighthouse mobile; the LCP element is now a road or poles slice).

- Over budget on the first export: 1440@2x took 725 KB. Two causes, both fixed: the ground fog drew a faint veil over the whole sky near the camera, which stretched the tree layer to the top of the frame (fog box capped at 9 m: tree layer 1x 313 to 226 KB), and the tree layer's high-density copy (now 0.65 of the render instead of 0.75; the fog softens that layer anyway: 2x 259 to 202 KB).
- Per layer, 1x AVIF, all slices: trees 226 KB (was 207), poles 36 KB and road 25 KB (road was 48 KB as one layer), hills 67 KB (was 51; the church spire adds rows). Turn sprites after load: 187 KB, unchanged.
- Decoded memory at 1x (phones, 1920@1x), sharp plus blurred copies: 28.3 MiB (was 21.9). The poles and wires make the rows above the verge a layer of their own (6.6 MiB with its blurred copy); the rest is unchanged within 0.6 MiB.

Drive frames, 4x CPU, GPU compositing:

| Run | Viewport | p95 | max | frames > 32 ms |
|---|---|---|---|---|
| New landscape, before the poles split (probably on mains power) | 360 / 390 / 1440 / 1920 | 6.2 ms everywhere | 30.2 / 30.3 / 30.4 / 42.3 ms | 0 / 0 / 0 / 1 |
| New landscape, final (on battery) | 360 / 390 / 1440 / 1920 | 12.1 to 12.2 ms | 60.7 / 66.6 / 66.7 / 66.7 ms | 2 / 3 / 4 / 4 |
| Same run without the poles split (on battery) | 390 | 12.2 ms | 163.5 ms | 8 |
| Previous landscape, commit 71d7606 (on battery) | 390 | 12.2 ms | 181.8 ms | 7 |

- The jump between the first two rows came from the laptop running on battery (56%, Balanced plan, CPU at 2.5 of 3.8 GHz), not from the new art: measured on battery the same day, the previous landscape is as fast or slower. Measure on mains power for the PERF baseline; the battery numbers are a fair A/B between themselves only.
- Software compositing (before the poles split): 360 60.1 fps, 390 60.0, 1440 51.1 (314 frames > 32 ms), 1920 30.2 (546). Worse than the previous landscape (1440 56.3 fps, 1920 47.7): more of the frame is semi-transparent fog. Real browsers composite on the GPU.

## 2026-11-19: rendered U-turn (far-lane pose, 2 x 24 turn frames)

First view unchanged: images 235 KB on phones (15 files), 677 KB at 1440@2x, 560 KB at 1920@1x. After load, phones warm 596 KB (pose L, 96 turn sprites, blurred copies, off-screen slices). Turn sprites: 187 KB at 1x. HTML 63 KB (6 KB gzip); with the turn frames prerendered it was 139 KB (11 KB gzip), so they mount after load.

Drive frames, 10 drives per viewport (3 interrupted; the drives back now include U-turns), 4x CPU:

| Viewport (DPR) | GPU: p95 | GPU: max | GPU: frames > 32 ms | Software: mean fps | Software: frames > 32 ms |
|---|---|---|---|---|---|
| 360×800 (3) | 6.2 ms | 36.3 ms | 1 | 60.1 | 0 |
| 390×844 (3) | 6.2 ms | 42.4 ms | 1 | 60.0 | 1 |
| 1440×900 (1.5) | 6.4 ms | 36.3 ms | 1 | 56.3 | 134 |
| 1920×1080 (1) | 6.2 ms | 36.3 ms | 1 | 47.7 | 433 |

- The U-turn costs nothing measurable: two small frames crossfade while the landscape stands still. Software compositing scores better than on 2026-11-18 because the car stands still for 1.3 s on each drive back.
- The 248 ms first-drive frame at 360x800 did not show up in this run (max 36 ms). Not proof that it is gone; still to check on a real mid-range phone.

## 2026-11-18: calm ride (preset b: 5.5 H/s, arrival 2.4 s)

Images unchanged except the blurred copies (79 KB, was 148 KB; no blurred tree layer).

Drive frames, 10 drives per viewport (3 interrupted), 4x CPU:

| Viewport (DPR) | GPU: p95 | GPU: max | GPU: frames > 32 ms | Software: mean fps | Software: frames > 32 ms |
|---|---|---|---|---|---|
| 360×800 (3) | 6.2 ms | 248 ms (one frame) | 3 | 60.1 | 2 |
| 390×844 (3) | 6.2 ms | 48 ms | 2 | 60.1 | 1 |
| 1440×900 (1.5) | 6.2 ms | 42.5 ms | 1 | 42.8 | 496 |
| 1920×1080 (1) | 6.4 ms | 42.6 ms | 2 | 35.7 | 468 |

- GPU compositing (the relevant case for real browsers) stays smooth. Software compositing at desktop sizes is worse than before only because the drive is longer, so more frames run with the blurred layers on.
- The single long frame at 360x800 reproduces only on the first drive to Home in a session, at 4x CPU: frames of 43, 109, 42 and 261 ms, then none on three repeats. Most likely image tiles that come into view for the first time are rasterized during the drive. Andreas reports the S26 feels smooth; to look at again on a real mid-range phone.

## 2026-11-18: rolling wheels, motion blur, verge grass layer

Same environment and commands as below, plus `npm run capture:gpu`.

### First view (Home)

| Viewport (DPR) | Images, first view | Loaded after load | LCP | Budget (images) |
|---|---|---|---|---|
| 360×800 (3), throttled | 235 KB, 15 files | 473 KB | 936 ms | 350 KB |
| 390×844 (3), throttled | 235 KB, 15 files | 473 KB | 1016 ms | 350 KB |
| 1440×900 (2) | 677 KB, 27 files | 148 KB | 116 ms (no throttling) | 700 KB |
| 1920×1080 (1) | 560 KB, 27 files | 148 KB | 128 ms (no throttling) | 700 KB |

Initial JS 48.9 KB gzip. The near-verge grass is now its own layer (it stands in front of the car), which added about 90 KB at 1x; its high-density copy is 1.5x and the front layer's 1.7x to stay under 700 KB at 2x. The motion-blurred copies (148 KB) and the wheel's blurred sprite load after the load event and are decoded as soon as they arrive.

### Drive frame times, 10 drives per viewport (3 interrupted), 4x CPU

Software compositing (`npm run capture`, the headless shell renders with SwiftShader):

| Viewport (DPR) | Mean fps | Lowest drive fps | p95 interval | Max | Frames > 32 ms |
|---|---|---|---|---|---|
| 360×800 (3) | 60.1 | 60.05 | 16.8 ms | 33.3 ms | 1 |
| 390×844 (3) | 60.1 | 60.05 | 16.8 ms | 23.6 ms | 0 |
| 1440×900 (1.5) | 51.1 | 46.45 | 33.4 ms | 50.1 ms | 199 |
| 1920×1080 (1) | 40.8 | 34.37 | 66.6 ms | 83.3 ms | 327 |

GPU compositing (`npm run capture:gpu`, AMD Radeon iGPU through D3D11; frames are not vsynced, so fps is meaningless here):

| Viewport (DPR) | p95 interval | Max | Frames > 32 ms | Slowest interaction |
|---|---|---|---|---|
| 360×800 (3) | 6.8 ms | 309 ms (one frame, drive 4, the interrupted drive to Home) | 3 | 32 ms |
| 390×844 (3) | 12.0 ms | 42.5 ms | 5 | 24 ms |
| 1440×900 (1.5) | 6.4 ms | 30.3 ms | 0 | 32 ms |
| 1920×1080 (1) | 12.1 ms | 42.2 ms | 2 | 32 ms |

Reading:
- The M1 note "headless Chromium does not show compositor cost" was wrong. The headless shell composites in software, so every large layer costs CPU time, and the four motion-blurred rows push 1440 and 1920 over the frame budget there. With the blurred rows switched off it measured 0 of 361 frames over 20 ms; drawing the blurred rows instead of the sharp ones (not on top) did not help, so it is the number of large blended layers, not overdraw.
- With GPU compositing, the same pages stay smooth. Real browsers composite on the GPU, so the GPU numbers are the relevant ones for laptops; a real mid-range phone is still unmeasured, and its fill rate is the open risk (12 large layers during a drive).
- First-drive stall: the blurred images first appear during a drive, and decoding them then cost one frame of up to 85 ms. Decoding each deferred image as soon as it loads removed it (worst frame 6 to 13 ms in the same test).
- The single 309 ms frame at 360x800 did not repeat at 390x844 or in other drives; it falls in the drive back to Home, which also renders the hero. Not investigated further yet.

## 2026-11-17: real Home art in the stage, presentation C and B

Environment as in M1 below. Build served by `vite preview`. Reproduce: `npm run build`, `npx vite preview --port 4175`, then `npm run first-view -- http://localhost:4175 /nl` and `npm run capture`.

### First view (Home, `/nl`; `/nl/over-mij` gives the same numbers)

Phones throttled like Lighthouse mobile (150 ms RTT, 1.6 Mbit/s, 4x CPU); desktop not throttled. "First view" is every response that started before the load event.

| Viewport (DPR) | Images, first view | Images loaded after load (for the drive) | LCP | LCP element | Budget (images) |
|---|---|---|---|---|---|
| 360×800 (3) | 190 KB, 11 files | 280 KB | 1468 ms | front layer slice | 350 KB |
| 390×844 (3) | 190 KB, 11 files | 280 KB | 1292 ms | front layer slice | 350 KB |
| 1440×900 (2) | 617 KB, 21 files | none | 88 ms (no throttling) | front layer slice | 700 KB |
| 1920×1080 (1) | 470 KB, 21 files | none | 116 ms (no throttling) | front layer slice | 700 KB |

Same for every viewport: fonts 63 KB (two variable latin files), initial JS 47.3 KB gzip (`npm run size`, budget 70 KB), CSS 5.7 KB gzip.

How the image weight got there (2x desktop started at 1.36 MB):
- Rows of a layer that nearer layers always cover, whatever the parallax offset, are not exported (the ridge keeps 216 of 550 rows).
- AVIF with 4:2:0 chroma; quality 50 for 1x and 32 for 2x (artefacts are half as big on a 2x screen; checked side by side at 1:1).
- Ridge and hills ship one density (they are soft with haze); the tree layer's high-density copy is 1.5x.
- Portrait phones (aspect up to 4:7) skip the two slices per layer they cannot see when parked until the load event (blank `<source>`, removed after load). Native `loading="lazy"` was tried first and failed both ways: phones loaded the clipped slices anyway and desktop held back visible slices until after load.

Decoded image memory, all slices of all layers: about 14 MB at 1x and about 38 MB at 2x (width × height × 4 bytes). The second copy of each tile uses the same URLs and the same decoded image.

### Drive frame times, 10 drives per viewport (3 interrupted), 4x CPU

| Viewport (DPR) | Mean fps | Lowest drive fps | p95 interval | Max interval | Frames > 32 ms | Slowest interaction |
|---|---|---|---|---|---|---|
| 360×800 (3) | 60.1 | 59.94 | 16.8 ms | 33.4 ms | 2 | 32 ms |
| 390×844 (3) | 60.0 | 59.56 | 16.8 ms | 33.4 ms | 2 | 24 ms |
| 1440×900 (1.5) | 60.1 | 60.06 | 16.8 ms | 33.4 ms | 1 | 40 ms |
| 1920×1080 (1) | 60.1 | 59.96 | 16.8 ms | 33.4 ms | 1 | 56 ms |

Same pattern as M1: the frames over 32 ms fall right after a click, when the new page renders.

### Not measured yet
- **Compositor and raster cost of the real images.** Headless Chromium runs frames at a synthetic 60 Hz, so the GPU work of moving 40 image slices does not show in these numbers. This needs the phone run (and a desktop trace with the GPU), and it is the main open performance risk of the image stage.
- **Real phone, Lighthouse, screen reader.** Still open from M1.

## 2026-11-17: M1 motion spike, placeholder art (commit `adfc9c4` + HUD fallback)

Environment: laptop with Ryzen 7 8845HS, RTX 4060 Laptop, 31 GB RAM, Windows 11. Playwright 1.65.1 with Chromium headless shell 159.0.8154.6. CPU throttled 4x via the DevTools protocol. Preset `b`, mode `turn`. Reproduce with `npm run capture` (writes `captures/`).

### Initial JavaScript

| Page | Files | Raw | Gzip | Budget |
|---|---|---|---|---|
| `/nl` (all stop pages are identical) | 16 | 112.1 KB | 44.5 KB | 70 KB |

Measured with `npm run size` (modulepreload links plus bootstrap imports, gzip level 9).

### Drive timing (simulation, `drive.spec.ts`)

| Preset | Arrival within 0.01 H | Car fully at rest |
|---|---|---|
| a (soft) | 1.45 s | about 1.8 s |
| b (standard) | 1.25 s | about 1.8 s |
| c (snappy) | 1.05 s | about 1.7 s |

The loop keeps running for roughly 2.0 s per drive (measured in the browser): after arrival the body pitch settles and the sky crossfade finishes. Interrupted drives run 2.9 to 3.1 s in total.

### Frame times, 10 drives per viewport (3 of them interrupted after 300 ms), 4x CPU

| Viewport (DPR) | Mean fps | Lowest drive fps | p95 interval | Max interval | Frames > 32 ms | Stage callback p95 / max | Slowest interaction |
|---|---|---|---|---|---|---|---|
| 360×800 (3) | 60.1 | 60.07 | 16.8 ms | 33.3 ms | 1 (frame 4) | 1.5 / 2.0 ms | 24 ms |
| 390×844 (3) | 60.1 | 60.01 | 16.8 ms | 33.3 ms | 2 (frames 3, 4) | 1.6 / 2.2 ms | 24 ms |
| 1440×900 (1.5) | 60.1 | 59.57 | 16.8 ms | 33.4 ms | 2 (frame 4, one drive) | 1.5 / 2.6 ms | 32 ms |

Reading:
- The stage's own work per frame stays under 2.6 ms even at 4x throttling.
- Every frame over 32 ms falls 3 to 4 frames after a click, which is when SvelteKit renders the new page. It is one dropped frame (33.3 ms is two vsync intervals). Most of these happen on the first navigation of a session. The section 9 rule "no frame over 32 ms" is therefore missed by one frame under 4x throttling; the cause is the page render, not the drive.
- Click to new heading: under 100 ms (smoke test); 8 ms measured once in the browser pane.
- Layout shift over load plus three navigations: under 0.01 (smoke test threshold).

### Not measured yet, and why
- **Real phone.** Andreas has a Samsung Galaxy S26, which is a flagship, not the mid-range phone section 9 asks for. Its numbers will be optimistic; the 4x throttled runs above stand in for a mid-range device until one is available.
- **Compositor cost.** Headless Chromium schedules frames at a synthetic 60 Hz, so raster and composite work does not show in these intervals. The phone run covers that.
- **LCP and Lighthouse.** Meaningless with flat placeholder shapes; measured in M2 with real imagery.
- **Screen reader pass.** Not done in M1.

### How to measure on a phone
1. `npm run build`, then `npm run preview:lan` and open `http://<laptop IP>:4173/nl?perf` on the phone (same Wi-Fi).
   Or, more precise: connect over USB, open `chrome://inspect` on the laptop, forward port 4173, and open `http://localhost:4173/nl?perf` on the phone. That also allows a Performance trace from the laptop.
2. Drive 10 times, interrupt 3 of them, then tap "kopieer json" in the panel (on plain http the JSON appears in a text box instead).
