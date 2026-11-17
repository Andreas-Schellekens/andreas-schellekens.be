# Plan: milestone 1 (motion spike) and milestone 2 (visual spike)

Milestone 0 deliverable, approved by Andreas on 2026-11-17. Research behind the choices is in `DECISIONS.md`.

Environment checked on 2026-11-17: SvelteKit 3.2.0, Svelte 5.57.3, Tailwind 4.3.5, Vite 8.3.8, adapter-static 4.0.1, enhanced-img 1.0.1. Local machine: Node 24.8 (SvelteKit 3 needs 22.17 or later), git 2.49, Blender 5.2, RTX 4060 Laptop, Ryzen 7 8845HS, 31 GB RAM. The Blender MCP was not reachable at the time of writing.

## M1: motion spike (placeholder art). Order: riskiest first

1. **Skeleton.** `git init`, SvelteKit 3 + TypeScript, adapter-static, Tailwind 4 (`@tailwindcss/vite`), Vitest, Playwright. One route `src/routes/[lang=locale]/[[stop=stop]]/+page.svelte` with matchers in `src/params/`; stop order and slugs in `src/lib/stops.ts`. Only `nl` is filled. `/` is a temporary meta refresh to `/nl` until hosting is decided. Create `DECISIONS.md`, `PERF.md`, `ASSETS.md`.
2. **Drive core, pure TypeScript, no DOM** (`src/lib/stage/drive.ts` + unit tests). 1D spring on a virtual road `[stop A][loop][stop B]` with a constant distance. A retarget starts from the current position and velocity. If B is already on screen, the car drives past it and C follows after the loop.
3. **Stage** (`src/lib/stage/Stage.svelte` in the root `+layout.svelte`, so it also survives a language switch). Six flat-colored layers, a box for a car, wheels. One rAF loop (`loop.ts`) that stops when idle, when the tab is hidden and when the stage is offscreen. The parked position is computed from the route at prerender time and written as an inline transform, so direct landing and no-JS are correct without extra code. UI state in `state.svelte.ts` (`$state`). Position and velocity are plain variables in the loop, not reactive state.
4. **Navigation.** The drive starts in `beforeNavigate` (on click), not when the page has changed. A cancelled navigation retargets back. `afterNavigate` moves focus to the `h1` (`tabindex="-1"`). Content swap is a Svelte `in:fade` of about 150 ms, no `out`, no View Transitions API.
5. **Fallbacks.** `prefers-reduced-motion` and the toggle set `data-motion="off"` on `<html>`, via an inline script in `app.html` before first paint (no flash). The toggle is persisted in localStorage; nothing breaks without it. A Tier 0 poster per stop (flat placeholder image) is the `<noscript>` and first-paint path.
6. **Instruments.** `?perf` shows a HUD with fps, p95, max and frames over 32 ms per drive; it works on any phone without devtools. Variants to choose from: `?drive=a|b|c` (soft / standard / snappy), `?band=35..55` (stage height), `?dir=turn|forward` (what the car does when driving back).
7. **Smoke tests** (`tests/smoke.spec.ts`), which then become the exit measurements below.

| M1 exit criterion | How it is measured |
|---|---|
| Stage persists across real URLs | Playwright tags the stage node and checks it is the same node after client navigation /nl → /nl/over-mij → /nl/contact |
| Navigation never waits | Playwright: click to new `h1` text within 100 ms, while the car has not reached its target |
| Interruptible, retargets | Click B, then C after 300 ms; sample the transform every frame: no jump in position or velocity, ends parked at C |
| Direct landing parked | Load `/nl/contact`: first-frame transform equals the parked position; the rAF loop runs 0 frames over 1 s |
| All fallbacks | Playwright with JS disabled, with `reducedMotion: 'reduce'`, and with the toggle off plus reload; screenshot each |
| Layout band | Screenshots at 360×800, 390×844, 1440×900; CLS via PerformanceObserver is 0 over load plus 3 navigations |
| Section 9 frame numbers | Laptop: DevTools trace with 4× CPU throttling. Phone: HUD over 10 drives (3 interrupted) plus a remote trace over USB with localhost forwarding. Results in `PERF.md` with device and browser version |
| INP and JS budget | PerformanceObserver `event` entries for clicks during a drive (under 200 ms); gzip size of initial JS from the build (under 70 KB) |
| Feels right | Andreas tries a/b/c and the direction variants on his phone and picks; values go to `DECISIONS.md` |

## M2: visual spike (one stop, real art). Assumption: the stop is Home

1. **Look first.** Screenshots of the reference sites and a few side-on tracking shots from car commercials go into `/references`, with one sentence per reference on what is borrowed.
2. **Blender scene** (`art/home/home.blend`, render script `art/scripts/render_layers.py`). One side-on camera with a long lens, one sun plus a Poly Haven HDRI (CC0). Six layers as separate passes with alpha. The car under the same camera and light: body, wheel, shadow, lights-on variant (possibly in two directions). Transit loop as seamless tiles, plus blurred versions of the near layers for the cruise.
3. **Grade.** One shared look per grade, applied identically to every pass. Three grades.
4. **Export.** AVIF and WebP via enhanced-img, at most 2048 px wide, at most 2 densities. Layers are `<img>` elements. A decoded-memory table per layer.
5. **Integration.** Home gets real layers in the stage and real UI on top (nav, h1, one sentence, CTA in the accent, scrim or solid surface). `data-grade=a|b|c` to compare grades side by side.

| M2 exit criterion | How it is measured |
|---|---|
| Andreas picks hue and accent | 3 grades × 3 viewports side by side, plus a short screen recording of a drive into Home per grade |
| Contrast AA | WCAG ratio computed for every token pair; for text on the scrim, the worst pixel under the text is sampled with a canvas in the page (no extra dependency); result as a table |
| The car belongs | Checklist (same camera, same sun direction, contact shadow, same grade) plus close-ups; Andreas confirms |
| Weight and LCP | First-view transfer size from Playwright (under 350 KB mobile, under 700 KB desktop), Lighthouse mobile, LCP element and time; memory per layer in `PERF.md` |
| Licenses | Every asset gets a row in `ASSETS.md` in the same commit |
| Stop condition | If layers do not match or the car still looks pasted on after two attempts: stop and discuss alternatives (CLAUDE.md section 11) |

## What Andreas supplies

**M1:** a real mid-range Android phone with USB debugging enabled (an iPhone works with the HUD, without a trace); OK to `git init` in this folder; about 15 minutes to try the drive variants.

**M2:** Blender 5.2 running with the MCP add-on enabled; answers on hue starting points and the car (section 12); exact navy and peach, logo as SVG and fonts of Schellekens Digital (or OK to take them from the live site for confirmation); one real Dutch hero sentence for Home (otherwise a visible `TODO(andreas): ...`); buying the license if the car is a paid model; confirmation that Home is the visual spike stop.

## Open section 12 questions needed for M2

1. Hue and accent starting points. One grade starts from navy plus peach (required). Proposal for the other two, from the mood photos: misty green-grey and warm stone/sand. A second blue would sit too close to navy.
2. The car: type (van, estate, hatchback, sedan) and source (free CC0 or CC-BY model, or a paid model with a web license). Always debadged.

Not needed yet: stage proportions (after M1), Tier 2, cases, hosting, contact, analytics.
