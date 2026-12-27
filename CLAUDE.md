# CLAUDE.md: Andreas Schellekens portfolio (road trip)

Read this fully before doing anything. It is written so that any model (Opus, Sonnet, or other) can pick up the project cold.

How to use this file:
- Sections 1 to 9 are SETTLED. Do not reopen them silently. If you think one is wrong, say so with evidence, propose the alternative, and wait for Andreas.
- Section 12 lists OPEN decisions. Never decide those yourself. Prepare options and ask.
- Section 10 is the working method. It is not optional and applies to every session.
- Section 13 is the current status and WHERE TO PICK UP. Read it before starting work, and update it at the end of every session that changes the state of the project.
- Companion files: `docs/REFERENCES.md` (reference sites, read before visual work), `docs/DESIGN-SYSTEM.md` (the design system: read before adding a page or a component), `DECISIONS.md` (log of choices and why), `ASSETS.md` (every asset with source and license), `PERF.md` (measurements per milestone), `docs/VARIANTS.md` (every variant shown to Andreas, chosen or not: he hands the project in as an assignment, so add a row and keep the screenshots in `docs/variants/` whenever variants are built, and never delete the ones not chosen), `docs/PROCESS.md` with its Dutch version `docs/PROCES.nl.md` (the process and Andreas's choices, for his teacher; change both together: add to it when a milestone closes or he makes a choice worth showing), `AGENTS.md` (the short version for any agent: where the tokens and the components are; keep it concrete, the assignment asks for it), `CONTENT.md` (what every page says today, what is missing and what is planned: read before writing or planning content, update it with every content change). Create them if missing.
- Talk to Andreas in informal Belgian Dutch. Code, comments, commits and docs in English. Never use em dashes in copy.

## 1. What this is

- A personal show-off portfolio for Andreas Schellekens (andreas-schellekens.be). It must prove craft: motion, transitions, polish, performance.
- It is NOT the client-facing business site. Clients arrive via Schellekens Digital (calm, professional) and click through to see what Andreas can build. This site may be bolder but must feel like the same person: same name, logo, brand anchor.
- Two audiences, one test: a recruiter/teacher and a client of Schellekens Digital must both understand what Andreas built within 30 seconds, on a phone, without touching the scene.
- It will grow into a larger school portfolio. Adding a case or page must need a content file only, no code change.
- The current Next.js site stays live until launch. Old URLs to redirect (301): `/nl`, `/nl/about`, `/nl/projects`, `/nl/contact`, plus the `/en` equivalents. Crawl the old sitemap before launch to catch the rest.

Mistakes of the old site that must not return:
- Mixed NL/EN on one page, and switching between "ik" and "we". Rule: one language per page, always first person singular.
- Project cards without role, tech, outcome or numbers.
- Choppy hero copy, repeated CTAs, unexplained labels.
- Oversized images (3840px requests).

## 2. Concept: the road trip

- The site is a journey by car through one photoreal landscape. Each top-level page is a stop. Navigating to a page makes the car drive there.
- Stops and URLs (Dutch default, English alternate, both prefixed):
  - Home: `/nl`, `/en`
  - Over mij: `/nl/over-mij`, `/en/about`
  - Projecten: `/nl/projecten`, `/en/projects` (Topobinder is the big "station")
  - Contact: `/nl/contact`, `/en/contact` (final destination)
- Case pages (`/nl/projecten/<slug>`) belong to the Projecten stop. The car stays parked; only content transitions. No drive for sub-pages.
- The journey doubles as a day: light progresses from early morning at Home to golden hour or dusk at Contact. This is done with lightness and warmth inside the palette, not with new hues. It gives every stop its own mood for free.
- Why a car: it ties the four stops together, one road from Home to Contact. The car is a story, not a gimmick. Use an unbranded or debadged car to avoid trademark trouble.

### Hard UX rules (non-negotiable)
1. Navigation never waits for animation. On click, the URL and the content change immediately. The drive is decoration that runs in parallel and may finish after the content is already readable.
2. NO scroll hijacking. Scroll is always native.
3. The drive is interruptible at any frame. A new click retargets the car from its current position and velocity. No queue, no lock, no "please wait".
4. Landing directly on any URL shows the car already parked at that stop. No intro drive, no loader screen, ever.
5. `prefers-reduced-motion`: no drive, no parallax. Simple opacity fade under 200 ms.
6. A visible motion on/off toggle, persisted, that does the same as reduced motion.
7. Works without JS: real links, readable content, static poster.
8. Content first. The scene never blocks LCP and never causes layout shift (reserve its box).
9. The primary navigation is a normal, visible, keyboard-accessible nav made of real `<a>` links. Clickable stops inside the scene are an extra, never the only way.
10. Portrait mobile is designed first, not adapted later.
11. Desktop carries equal weight (Andreas, 2026-11-17). It must look genuinely excellent on wide screens (1440 px and up, checked at 1920 too), using the extra width on purpose: composition, landscape, type scale. Never a stretched or boxed phone layout. A design is not done until both phone and desktop are judged good.

## 3. Architecture (settled)

- One persistent "stage" component lives in the root layout and survives client-side navigation. Pages render below or beside it. The stage reads the current route and animates toward that stop's position. This is what makes drives possible between real, prerendered pages.
- The drive does NOT traverse real distance. The world is: stop scene A, a short repeating transit loop (road, trees, haze, motion blur), stop scene B. Duration is constant regardless of how far apart stops are: a calm ride, arrival in about 2.4 s (Andreas, 2026-11-18: "een rustig ritje, niet snel snel"; was 1.0 to 1.5 s). Motion curve: gentle ease-in, blurred cruise, long ease-out with a small suspension settle on arrival.
- Do not run the drive inside the View Transitions API. During a view transition the page is expected to ignore pointer input, which would break rule 3. Verify this in the spike. View transitions or Svelte transitions are for the content swap only, kept under 250 ms.
- Layout model: the stage is a band at the top of the viewport (about 45 to 55 svh on desktop, about 35 to 40 svh on portrait mobile), content scrolls natively below it. The stage may shrink to a slim strip with a mini route map once the user scrolls. A full-bleed variant is allowed only on Home. The exact proportions are tested in the spike.
- Route map: a small schematic of the route with the four stops and the car's position. It is the "overview menu". This replaces the earlier idea of a top-down camera move, which is not possible with 2D layers.
- State lives in one small store: current stop, target stop, car position and velocity, quality tier, motion preference. One requestAnimationFrame loop, started only while something moves, stopped when idle, tab hidden or stage offscreen.

## 4. Visual direction

- Photoreal landscape graded into ONE dominant hue, so photos, renders and UI read as one world. Palette defined once as OKLCH tokens: one hue, steps in lightness and chroma.
- One accent is allowed, reserved for light sources and the primary action (tail lights, headlights, the main CTA, focus ring). Without it a single-hue UI cannot show what is clickable. Hue and accent are open decisions (section 12).
- Cinematic light: one strong key light, atmospheric haze in the palette hue that increases with distance, subtle film grain, vignette. Depth comes from 5 to 6 layers, not from effects.
- Interface: confident, minimal, generous spacing, editorial type. One display face plus one text face, both self-hosted variable fonts, subset, `font-display: swap`. Premium, not noisy. Never a monospace font, not even for numbers or labels (Andreas); use the text face's tabular figures.
- Contrast: every text/background pair meets WCAG AA (4.5:1 body, 3:1 large). Compute it, do not eyeball it. Text never sits directly on the photo without a scrim or solid surface.

### Craft details that make it feel alive (build after the baseline works, cheapest first)
- Wheels rotate at a speed that matches ground speed. Body pitches slightly under acceleration and braking, settles on arrival.
- Contact shadow under the car, tail lights brighten on braking, headlights on at the dusk stops.
- Horizontal motion blur on near layers during cruise, none on far layers.
- Idle life at a stop: drifting haze, slight grass or light movement, engine idle micro-vibration. Very low frequency, pauses when offscreen.
- Tab title and route map react to the drive. A small hint teaches "click a stop" once, then disappears for good.
- Keep a short list in `DECISIONS.md` of details considered and rejected, so they are not re-proposed.

### Motion rules
- Animate only `transform` and `opacity`. No layout or paint properties in any loop.
- UI feedback (hover, focus, toggles) 150 to 300 ms, standard ease-out. Entrances and scroll-linked motion in the content may run longer and may use GSAP (Andreas, 2026-11-28: the site was neat but bland; see `DECISIONS.md`). Nothing new moves in or above the stage during a drive.
- Text does not fade while it can be read half way (contrast); use a mask. An aim, not a hard rule, where it is solved neatly.
- Every animation has a job (orientation, feedback, or delight at a stop). If you cannot name the job, remove it.

## 5. Rendering tiers

The site must be excellent at Tier 1. Tier 2 is a bonus that may never ship.

- Tier 0: static poster per stop (AVIF, with WebP fallback) plus plain navigation. Used for no JS, reduced motion, motion toggle off, save-data, and as the instant first paint for everyone.
- Tier 1 (the product): layered parallax built with plain DOM elements and CSS transforms on the compositor, plus the car as composited sprites. No Three.js, no WebGL, no canvas required. This keeps Tier 1 JS tiny and is why it runs on cheap phones.
- Tier 2 (optional, after launch quality is reached): one Gaussian splat scene at one stop (the Topobinder station), rendered with Spark on Three.js via Threlte, loaded lazily on capable devices after idle, with a splat budget per device class and silent fallback to Tier 1. Splats only earn their cost if the camera actually moves in 3D (a slow orbit or dolly at the station). If the result is not clearly better than Tier 1, cut it.
- Capability check: `deviceMemory`, `hardwareConcurrency`, `connection.saveData` and `effectiveType`, viewport size, a short frame-time probe. Plus a manual quality toggle. Never trust user agent strings.
- Handle WebGL context loss in Tier 2 by falling back to Tier 1, not by showing an error.

## 6. Asset pipeline

The hard problem of this project is not code, it is getting layered photoreal imagery with consistent light and a car that sits in it. Stock photos cut into layers rarely match in perspective and light, and do not tile.

Preferred route: build each stop as a Blender scene and render it.
- Render every depth layer as a separate pass with alpha (sky, far ridge, mid hills, tree line, road and verge, foreground), from one side-on camera, with one sun. Layers then match by construction.
- Render the car from the same camera under the same light: body sprite, wheel sprite, shadow sprite, light-on variants. One body sprite per time of day.
- Render the transit loop as horizontally seamless tiles.
- Use CC0 sources (Poly Haven HDRIs, textures, models) or assets with a clear license. The Blender MCP may be available for this; check before assuming.
- Grade in the render or in one shared LUT, never per image by hand.

Alternatives, only if the Blender route fails the visual spike: own photography shot for layering, or licensed stock with heavy grading. Generated imagery is allowed only if the license permits commercial portfolio use and the result is consistent across stops; log the tool and terms in `ASSETS.md`.

Rules:
- Every asset gets a row in `ASSETS.md` (file, source URL, license, attribution, date) in the same commit that adds it. No row, no asset.
- No recognizable private persons. No car brand logos.
- Export sizes: no layer wider than 2048 px per tile, at most 2 density variants. Decoded bitmap memory matters on phones (width x height x 4 bytes per layer), so count it.
- Only the current stop's layers and the transit loop are in memory. Preload the target stop's layers when a nav link is hovered, focused or touched.

## 7. Stack

- SvelteKit (Svelte 5, runes) + TypeScript, static adapter, every route prerendered. Hosting is an open decision; redirects must be expressed in the host's config.
- Styling: Tailwind v4 with the OKLCH tokens defined once in CSS (`@theme`). No second styling system.
- Motion: the drive is a small hand-written spring/tween in the rAF loop. Motion in the content uses GSAP (core, ScrollTrigger, SplitText; Andreas, 2026-11-28), loaded after the first view through `src/lib/motion/gsap.ts`, never in a page's first load. What must move at the first paint is CSS.
- 3D (Tier 2 only, dynamic import, never in the initial bundle): Threlte + Three.js + `@sparkjsdev/spark`. Spark is MIT licensed and moves fast (2.x in 2026) with strict Three.js version requirements. Check the current docs and the required Three.js release at install time; do not rely on memory.
- i18n: both locales URL-prefixed, locale from a route param, UI strings in one typed dictionary per language, content in per-language Markdown files. No i18n library unless the string count outgrows this; if so, propose Paraglide and justify it. Emit `hreflang` and `<html lang>` correctly.
- Content: Markdown with frontmatter, validated at build time by a schema so a missing field fails the build. MDX is React-only; the Svelte equivalent is mdsvex. Use mdsvex only if components inside Markdown are really needed, and verify its Svelte 5 status first. Otherwise plain Markdown.
- Images: build-time resizing to AVIF and WebP with correct `sizes` (for example `@sveltejs/enhanced-img`, verify current status).
- No backend, no Rust, no server framework. Contact is the mail address and two links, no form (Andreas, 2026-12-24).
- Dependency rule: every new dependency needs one line in `DECISIONS.md`: what it replaces, its size, its license, when it was last released.

## 8. Content model

Case frontmatter (required unless marked optional): `title`, `slug`, `year`, `status`, `kind` (`client`, `own` or `school`), `role`, `summary` (one sentence), `problem`, `approach`, `tech[]`, `result`, `metrics[]` (label, value, source), `links[]`, `cover` (optional: a picture of the work for its card, Andreas 2026-11-22), `media[]`, `featured` (bool), `order`. One file per language, same slug key.

Short project (Andreas, 2026-11-21): work that earns a line on Projecten but not a case page, `content/<locale>/projects/<slug>.md`, frontmatter only: `title`, `slug`, `year`, `kind`, `role`, `summary` (one sentence), `tech[]`, `link` (optional, https), `order`. One file per language, same slug key. Projecten lists featured cases first, then one section per kind.

- Every case page answers, above the fold: what is it, what did Andreas do, with what, and what came out of it.
- Never invent metrics, quotes, client names or outcomes. Missing data becomes a visible `TODO(andreas): ...` placeholder that also fails a pre-launch check.
- Copy is written by Andreas in Dutch first. Then an unslop pass, then a manual Dutch read-through. English follows the final Dutch.
- Known candidate cases: Topobinder, topobinder.com (certain; it was called Binderbase until Andreas renamed it, 2026-11-20; the Rust + Svelte rebuild and its speed are the story), spuddy.be, Poutrel, client work via Schellekens Digital once clients agree. The final selection is an open decision.

## 9. Budgets and quality gates

Starting targets, on a mid-range Android over throttled 4G. Adjust only with measurements written to `PERF.md`.

- LCP under 2.5 s, CLS under 0.05, INP under 200 ms. The Tier 0 poster may be the LCP element and must land within 2.5 s (Andreas, 2026-11-20; Chrome offers no way to exclude the scene, see `DECISIONS.md`).
- Initial JS for a Tier 1 page: under 70 KB gzip. Zero Three.js bytes unless Tier 2 activates.
- Tier 1 imagery for first view: under 350 KB on mobile, under 700 KB on desktop.
- Drive: 60 fps on a laptop, at least 50 fps with no frame over 32 ms on a real mid-range phone.
- Tier 2: car or scene meshes under 1 MB compressed, splat budget per device class, devicePixelRatio capped (2 on desktop, 1.5 on mobile), no per-frame allocations.
- Lighthouse mobile: Performance 90+, Accessibility 100, Best Practices 100, SEO 100.
- Accessibility: full keyboard path, visible focus, focus moves to the page heading after navigation, stage is `aria-hidden` with decorative images, no information exists only in the scene, tested with a screen reader once per milestone.
- SEO and sharing: unique title and description per page and language, canonical, hreflang, sitemap, one OG image per stop (reuse the Tier 0 poster), JSON-LD `Person` and per-case `CreativeWork`.
- Analytics, if any: cookieless and privacy friendly, so no consent banner is needed.
- Real 404 page (the car took a wrong turn; keep it short).

## 10. Working method (applies to every model, every session)

### 10.1 General conduct
- Understand before acting. Restate the task in one or two lines, list what you will and will not touch, then start. If the task conflicts with this file, stop and say so.
- Prefer the smallest change that proves the point. Build the risky part first, the easy part last.
- Evidence over confidence. Never say "works", "fast" or "looks good" without having run it, measured it or looked at it. If you could not verify something, say exactly what is unverified.
- Your knowledge of libraries is stale by definition. Before using an API from Svelte 5, SvelteKit, Tailwind v4, Threlte or Spark, check the current docs or the installed package's types. Do not write from memory and hope.
- Disagree when warranted. Andreas wants bad ideas challenged, including his own and the ones in this file. Give the reason and the alternative, briefly, then follow his call.
- Ask only when the answer changes what you build and cannot be found in this repo. Otherwise pick the default this file implies, state the assumption in your report, and continue.
- Stop conditions: a budget in section 9 is exceeded, a hard UX rule would be broken, an asset has no clear license, or the same fix failed twice. Stop, report, propose options.
- Never mark a milestone done with failing checks, TODO placeholders presented as content, or unmeasured performance.

### 10.2 Engineering
- Plan, then one vertical slice, then verify, then commit. Small commits with clear messages. Never mix a refactor with a feature.
- After every change that affects the UI: run it, open it in the browser tooling at 360x800, 390x844, 1440x900 and 1920x1080, and look at the screenshot yourself before reporting.
- After every change that affects the stage: check frame times with the performance tooling, with 4x CPU throttling, and test interruption by clicking a second stop mid-drive.
- Check the three fallback paths every milestone: JS disabled, reduced motion, motion toggle off.
- Debugging: reproduce first, form one hypothesis, test it, then fix the cause. Do not stack speculative fixes.
- Keep the code boring: small typed modules, no abstraction before the second use, no dead code, no commented-out blocks.
- Write a few Playwright smoke tests early (each URL renders its heading without JS, nav links work, drive is interruptible, reduced motion disables it) and keep them green.

### 10.3 Design
- Look before you design. Open `/references` and `docs/REFERENCES.md` and name, in one sentence each, what you are borrowing from which reference (an idea, never a copy).
- For each screen, decide the single most important thing and make it win. Then remove elements until removing one more would hurt.
- Use the system: spacing from the scale, type from the scale, color from the tokens. A one-off value needs a reason.
- When a visual choice is uncertain, build 2 or 3 real variants and show screenshots side by side with a recommendation. Do not ask abstract questions like "what style do you want".
- Judge a hue or grade on the actual landscape with real UI on top, never on swatches.
- Self-critique before showing anything: squint test for hierarchy, contrast numbers, alignment, the 360 px view, the empty and long-content states, and "does this look like a template". Fix what you find first.
- Restraint is the premium signal. One strong idea per stop beats five effects.
- Use at most one design skill or plugin per task. Stacked design tools give conflicting advice.

### 10.4 Research
- Go to primary sources: official docs, repos, changelogs, specs. Treat blog posts and forum answers as hints to verify.
- Check the date and the version of everything you read against what is installed.
- Check the license before reusing any code or asset, and record it.
- When sources conflict, test it yourself in a 10-line reproduction rather than picking the more confident one.
- Write the outcome, with links, in `DECISIONS.md` so the next session does not redo the research.
- Paid or credit-based tools (Taste Engine and similar): one focused call with a clear question, never exploratory browsing.

### 10.5 Reporting to Andreas
- Lead with the result, in a few lines of informal Dutch. Then: what was verified and how, what is not verified, what you need from him, the suggested next step.
- Include the screenshot or the numbers, not a description of them.
- No recap of steps, no praise, no padding. If something is worse than hoped, say it first.

### 10.6 Which model for which job
- Strongest available model: planning, architecture, the drive feel, visual judgement and design review, performance debugging, anything in section 12.
- Faster model: implementing well-specified slices, content wiring, tests, image pipeline, refactors with a clear target.
- A session that reviews work must be a different session than the one that produced it, starting from the diff and this file.

## 11. Milestones and exit criteria

Do them in order. Do not start the next one before the exit criteria are met and logged.

0. Plan. Deliverables: one-page plan, list of what Andreas must supply, questions on section 12. No code.
1. Motion spike (placeholder art). Flat-colored layers and a box for a car are fine. Proves: persistent stage across two real URLs, drive with interruption and retargeting, direct landing parked, all fallbacks, layout band on mobile and desktop. Exit: section 9 drive numbers on a real phone, in `PERF.md`, and Andreas says the motion feels right.
2. Visual spike (one stop, real art). One stop rendered through the section 6 pipeline with the car composited in, in three hue grades with real UI on top. Exit: Andreas picks hue and accent, and confirms the car looks like it belongs. If the Blender route fails here, stop and discuss alternatives before anything else.
3. Foundation: tokens, type, layout, nav, route map, i18n, content schema, SEO base, smoke tests.
4. Stops and content: all four stops with art, case template, real copy or marked placeholders.
5. Craft pass: the details from section 4, one at a time, each measured.
6. Tier 2 experiment (optional): one splat scene, kept only if clearly better and inside budget.
7. Launch: redirects, 404, OG images, full accessibility pass, Lighthouse and real-phone numbers, no TODO placeholders left.

## 12. Open decisions (ask Andreas, never decide alone)

- Dominant hue and the accent color. Note the existing brand uses deep navy with a peach accent; one of the three proposals should start from that so the site still feels like him. DECIDED 2026-11-17: "Den" (main Den, secondary Mist, accent Gloed), text face Instrument Sans with Syne for display; see `DECISIONS.md`.
- Stage proportions on mobile and desktop, after the motion spike. DECIDED 2026-11-17: presentation C on Home (hero above a landscape frame, one screen tall), the seamless band B on the other stops; see `DECISIONS.md`.
- Car: which car, and confirmation of composited sprites after the visual spike. Real-time 3D only if sprites fail. DECIDED 2026-11-17: debadged Volvo V60 (CC BY, see `ASSETS.md`), composited render passes confirmed by Andreas.
- Whether Tier 2 is attempted at all, and for which stop.
- Which 3 to 4 cases besides Topobinder. Needed per case: four sentences (problem, role, tech, result), real numbers with a source, screenshots or screen recordings, and for client work written permission.
- Hosting: DECIDED 2026-11-22: Cloudflare Pages (Andreas has it; the old site is on Vercel). The domain is at Combell and expires in 2027: renew or transfer before launch. Contact: DECIDED 2026-12-24: no form, the mail address stays ("contact formulier niet"). Still open: whether analytics are wanted.

## 13. Status and where to pick up (updated 2026-11-22)

### Where things stand
- Milestones 0 to 3 are closed. **M4 (stops and content) is under way: step 1 (two art sets in one drive, the Topobinder station) and step 3 (the case model) are built; step 1 waits for Andreas's judgement of the transition, step 2 (art for the other stops) has not started** (see "Next" below).
  - M0: the plan is in `docs/PLAN.md`.
  - M1 (motion spike): closed 2026-11-17. The drive feel was settled on 2026-11-18 and 2026-11-19: preset b, a calm ride, a rendered U-turn when driving back.
  - M2 (visual spike): closed 2026-11-17. Den palette, presentation C on Home and B on the other stops, the Volvo as composited sprites.
  - M3 (foundation): closed by Andreas on 2026-11-20 ("Sluit M3 af"), with the screen reader pass and the mid-range phone still open (carried over below). Built: Markdown content with a schema, English with the UI dictionary and a language switch, SEO base, winding-road route map, Tier 0 poster.
- Lighthouse mobile scores, measured 2026-11-20 (details in `PERF.md`):
  - Performance 98 locally (LCP 2.42 s), and 99 to 100 over HTTP/2 with brotli (LCP 1.8 s).
  - Accessibility, Best Practices and SEO: 100.
  - Initial JS is 59.3 KB gzip. First-view images are 77 KB on phones and 205 KB on desktop.
- Every stop has its own art, derived from Home's scene (`stop_scene.py`): Over mij late morning, Projecten afternoon, Contact dusk (look c: Den graded darker, a glow in Gloed on the ridge as a CSS sky), each with its grade (`grade.mjs` `LOOKS`) and sky and three stops have a landmark in place of the road sign: a house, workshop and office with a silhouette at Over mij, the Topobinder station at Projecten and a lit phone box at Contact. One car drives through every stop in the light of the stop: the morning car, and at Contact the dusk car with its lamps on (`CARS`, `ART_CAR` in `scene.ts`). A drive between two art sets crossfades them at speed; see `DECISIONS.md` (2026-11-20, M4 step 1).
- Initial JS is now 62.6 KB gzip in 10 files on Home, Over mij and Contact and 66.7 KB in 11 files on Projecten, which has its own route node (budget 70); shared modules are merged into one chunk (`codeSplitting` in `vite.config.ts`, 2026-11-21, late evening), which brought LCP back to 2.41 to 2.42 s locally (`PERF.md`); the U-turn frames are a module of their own (`art/home.turn.ts`), imported with the deferred images. Lighthouse after M4 step 1 (2026-11-21): Performance 96 to 98, LCP 2.43 s, the other categories 100; the local LCP margin is still about 0.07 s.
- All code is on `main`. **Two repositories since 2026-12-24** (`DECISIONS.md`). Pushing to either is still only on Andreas's word.
  - `origin` is the private archive `Andreas-Schellekens/andreas-schellekensbe`. The old Next.js site lives there as branch `nextjs-legacy`; never delete or overwrite it, and never make this repository public.
  - `Andreas-Schellekens/andreas-schellekens.be` is public, for the teacher: `main` only, the same files, but another history from 2026-12-23 on. **Never push this folder's `main` or its branches there.** A later change goes there as patches: clone it into a temporary folder, `git -C <this folder> format-patch --stdout <last commit that is there>..main | git am`, check that both trees are equal, push.
- **Live since 2026-11-25** on `andreas-schellekens.be` and `www` (Cloudflare Workers static assets, `wrangler.jsonc`, `npm run deploy`). LCP 1.88 to 2.15 s there, the other Lighthouse categories 100 (`PERF.md`). The old addresses redirect. http goes to https and `www` to the bare name (zone settings, not in this repo). Vercel's wildcard A records and `_domainconnect` were removed from the zone on 2026-12-04 (the CAA records stay). Nothing of this site is left on Vercel: on 2026-12-08 his account held no project or domain for it (`DECISIONS.md`, 2026-11-25). Every later change goes live only with `npm run deploy`.
- The Blender scenes (`art/home/*.blend` and `art/projects/projects.blend`, about 380 MB each) and the source assets in `art/assets/` are gitignored. They exist only on this laptop, with no backup. `ASSETS.md` records where every source came from.

- **More motion, with GSAP (2026-11-28)**: Andreas found the site bland and chose GSAP and looser motion rules (sections 4 and 7, `DECISIONS.md`). He approved the first slice; motion now runs on every page, **deployed 2026-11-28** (LCP there 1.88 to 2.40 s, the margin under the budget shrank to 0.1 s on Home and Over mij, `PERF.md`). One module sets it up from the layout (`src/lib/motion/page.ts`) and finds its targets by the markup (`.title-2`, `[data-rise]`, `.reveal`, `[data-pop]`, `[data-draw]`, `[data-magnet]`, `.road`); every main heading rises letter by letter (`RisingTitle.svelte`, with `.follow` for what stands under it). A new page or section gets motion by using those, without code. Open: drive frames with GSAP running, a real phone. Home's LCP reads 2.56 s locally since (`PERF.md`). Waiting for Andreas's judgement of the motion on his phone. No page or component may import GSAP, `motion/*` or `stage/state.svelte.ts`: a module shared by the layout and one page becomes a script file of its own ahead of the first paint. Projecten's first JS is 69.9 of 70 KB; Andreas allowed the budget to grow.

### Map for a cold start
- **Stage** (`src/lib/stage/`):
  - `drive.ts`: a spring on a virtual road with retargeting. Pure TS, with unit tests. A car that arrives at Home facing left turns round there (Andreas, 2026-11-22).
  - `controller.ts`: writes the transforms per frame, handles the car poses and the U-turn, and crossfades the art sets (which are mounted, their weights, when one may fade in).
  - `loop.ts`: the one rAF loop.
  - `scene.ts`: which art each stop shows (`STOP_ART`), which stop has a landmark instead of a sign (`LANDMARK`), the frame all art sets share (`FRAME`), parallax factors, the stop grid, the sign position that dodges the poles, and the dolly.
  - `route.ts`: the car's position on the route map.
  - `Stage.svelte`: the server renders only the sky, the poster and the sign (a landmark is part of the poster). The layers mount after the poster is presented. Each art set is two groups (behind and in front of the car); a second set mounts for a drive to other art and the one left behind is removed.
  - `variants.ts`: spike switches in the URL, kept for the session: `?perf`, `?drive=a|b|c`, `?dir=turn|forward`, `?depth=off|a|b|c`.
  - `art/<stop>.ts` (stop art; `home.ts` and `contact.ts` also hold a car) and `art/<car>.turn.ts` (U-turn frames, imported on demand): generated by the export script. Never edit them by hand.
- **Art pipeline** (`art/scripts/`):
  - `stage_frame.py`: the camera and the frame.
  - `render_layers.py`: the layer passes and the car passes.
  - `enrich_landscape.py`: the landscape dressing.
  - `grade.mjs` and `composite.mjs`: look-dev.
  - `export_stage.mjs <stop> [--car=<stop>]`: tiles, slices, pole centres, the poster and the manifest. It writes to `static/stage/<stop>/` and `src/lib/stage/art/<stop>.ts`. `--car=home` is for a stop without its own car passes.
  - `station.py`: builds the Topobinder station in the Projecten scene and renders `layer_station.png`, headless; the export picks it up as the stop's scenery.
  - `grade.mjs`: the look per stop (`LOOKS`): grade and review sky; the stage's sky per art set is CSS in `scene.ts`.
  - `landmark.py`: builds the landmark of Over mij (house, workshop, office) or Contact (phone box) after `stop_scene.py` and renders `layer_landmark.png`.
  - `stop_scene.py`: derives a stop's scene from `home.blend`, headless (`STOP=about|projects|contact`, `SAVE=1` writes `art/<stop>/<stop>.blend`): the sun, the fog, which landmarks are gone, the car's lights. For Projecten, then `render_layers.py` with `LAYER_ONLY=ridge,hills,trees,road,grass,front` (about 15 minutes), `composite.mjs projects --car=home`, `export_stage.mjs projects --car=home`.
- **Content**:
  - `CONTENT.md` lists, per page, what is on the site, what Andreas still has to supply and what is planned.
  - Pages live in `content/{nl,en}/{home,about,projects,contact}.md`. Home, Over mij and Contact are structured frontmatter (steps; journey, why, ambitions, skills; note and links: `schema.ts`), shown by `HowIWork.svelte`, `AboutSections.svelte` and `ContactLinks.svelte`. Only the heading, lead and hero lines are in every page's bundle; the rest is a chunk per page (`pages.ts`). Blocks marked `.reveal` rise in on scroll (`app.css`), cases in `content/{nl,en}/cases/<slug>.md` (each with a page, route `[projects=projects]/[slug]`) and short projects in `content/{nl,en}/projects/<slug>.md` (a row on Projecten only). `src/lib/content/cases.ts` loads them, the list as a chunk per language (`lists/<locale>.ts`); `ProjectIndex.svelte` lists them per kind (client, own, school). Only the card fields of a case are in the page bundle; the rest loads with the case page.
  - Every stop has one button that drives on to the next stop (`DriveOn.svelte`).
  - A Vite plugin (`src/lib/content/markdown.ts`) checks them against `src/lib/content/schema.ts`. A missing field fails the build.
  - Placeholders are written as `TODO(andreas): ...`. `npm run check:launch` lists them and fails while any remain.
- **i18n**:
  - `src/lib/i18n.ts`: the dictionary.
  - `src/lib/stops.ts`: the stops and their slugs per language.
  - `src/hooks.server.ts`: sets `<html lang>`.
- **CV and cover letter** (`cv/`, gitignored, only on this laptop; not part of the site): built in the design system by `node cv/build.mjs`; everything about them is in `cv/NOTES.md`. They hold private data: never publish them, and never write their contents in a tracked file.
- **Footer and privacy page** (2026-12-03): `SiteFooter.svelte` on every page; the privacy and cookie statement is `content/{nl,en}/privacy.md`, route `[locale=locale]/privacy`. It says what the site does today: analytics, a contact form or anything from another host changes that text (`DECISIONS.md`). Deployed 2026-12-03 with the fix for blocks that stayed low after a click from Home (checked on the live site by clicking through; Lighthouse not re-run). When checking motion, walk the pages by clicking, not only by loading each address.
- **The screen on Projecten** (2026-12-04, `DECISIONS.md`; **deployed 2026-12-04**, version `adcfedc4`, there 100/100/100/100 and LCP 1.5 s on Home and Projecten, measured on battery): `Showcase.svelte` shows a rendered monitor (`art/scripts/monitor.py`, then `export_monitor.mjs`) on which the sites of projects scroll past, a tab each, without script. A project is on it when its content file has `screen`, and is then not in the list under it (`projectsFor` in `cases.ts`). Screenshots only, never an embedded site. Five projects are on it, the fifth Flavor Chef (school).
- **Four fixes and two open choices** (2026-12-11, `DECISIONS.md`; committed and **deployed 2026-12-11**, version `ba22e677`, there 95 to 99/100/100/100 and LCP 1.99 to 2.30 s, on battery, `PERF.md`; pushed that day): the motion toggle reaches the drive again without a reload; a tab of the screen on Projecten no longer makes the page jump (each radio input is inside its tab: never put an input a label points to somewhere else on the page); the screen says how many projects it holds, with arrows and a count; the header fits between 768 and 1104 px (breakpoint `wide`; the wordmark is the mark alone there). The skills are a signpost (`Skills.svelte`; he picked it from three looks: "a wil ik"); the other looks are in commit `218be13` (`docs/VARIANTS.md`). **Waiting for Andreas**: whether the tabs stay above the monitor (`?tabs=below` is how it was).
- **The school assignment** (2026-12-10, `DECISIONS.md`; committed and **deployed 2026-12-10**, version `1e28f3a2`, there 98 to 99/100/100/100 and LCP 1.99 to 2.29 s, measured on battery, `PERF.md`): Andreas hands the site in for "UI/UX, individuele opdracht" (deadline 2027-01-10). Its deliverables: the live URL, the repository, `CONTENT.md`, `AGENTS.md` and a design report (`docs/ONTWERPVERSLAG.nl.md`, a draft by Claude that he rewrites). Two rules came out of it and hold from now on. **No loose values in a component**: every colour, size, width and breakpoint is a token in the `@theme` block of `src/app.css`, components use role names (`accent`, `night`, `text-title-page`), never a palette step (`den-700`, `ember`), a px or rem length or an arbitrary Tailwind value; a style block is `<style lang="postcss">` with `@reference` to `app.css` and uses `--spacing()`, `--alpha()`, `theme()`; `npm run check:tokens` fails otherwise (`docs/DESIGN-SYSTEM.md`). **Every control is at least 44 px** high and wide (a link in running text is exempt; a project row is one link). The CSS grew by about 5 KB raw on every page and 7 KB on Over mij; LCP on the live site did not move.
- **Finishing round** (2026-12-23, `DECISIONS.md`; committed, pushed and **deployed 2026-12-23**, version `842284bb` first, there 94 to 99/100/100/100 and LCP 2.03 to 2.36 s, on battery, `PERF.md`): "Dit heb ik gebouwd" on Home (`HomeWork.svelte`, the `work` block in `home.md`), the credit for the car's model (its licence asks for it; on the privacy page since that evening, and the footer's link names it; live is version `ef4b58d1`, which also keeps scripts for an hour instead of a year, because new files can answer 404 for a minute or two after a deploy: click through the site then), a picture per page for shared links (`static/share/` by `scripts/export-share.mjs`; a case's own is cut at build time in `routes/share/cases/`), a fuller Topobinder case with numbers, a case about this site (`roadtrip.md`, the sixth and last tab the screen holds; pictures by `scripts/export-self.mjs`), four stops in the journey, his photo full width on a phone. He picked look c for Home (a dark band, a row pushed sideways; the other looks are in `docs/variants/home-work/`). He read the new texts and found them good (2026-12-25). **Waiting for Andreas**: which client may be shown (he said yes, no name is known). First JS on Home 73.7 KB. **Still owed**: drive frames on a quiet machine. He hands in by 2027-01-10; the advice was a last deploy around 5 January.
- **Before handing in** (2026-12-24, `DECISIONS.md`; in the public repository, **deployed 2026-12-24**, version `0f6f85e3`, there 98 to 99/100/100/100 and LCP 1.99 to 2.29 s, on mains at last, `PERF.md`): the site and the repository were laid beside the assignment. Long titles break and a missing picture keeps its place (`app.css`, `RisingTitle`, `HomeWork`, `Showcase`; five smoke tests), the 404 can be read at every size (its scrim follows the words; four smoke tests measure the pixels), pictures of the renders are in `docs/renders/` (`art/scripts/previews.mjs`, `overview.py`), README, `CONTENT.md` (the states of the interactive element), `AGENTS.md` (a new component, writing) and the report are brought up to date. The glovebox holds cards made from the site's own renders since that evening (version `1b0aa9e0`, there 98 to 99/100/100/100 and LCP 2.02 to 2.38 s, on mains). No contact form (his word); fellow students tested the site in class and it went well (his word). What came out of it is in the report: the skills were messy (now the signpost), and they asked whether the radio plays songs (it does not, because of the rights). His reasons are in the report and no `TODO(andreas)` is left there; he read it on 2026-12-26 and found it good. Still owed: drive frames on a quiet machine. Make `docs/renders/` again only if a stop changed.
- **The Modelmonitor case** (2026-12-25, `DECISIONS.md`; **deployed 2026-12-25**, version `429e20b7`, there 98 to 100/100/100/100 and LCP 0.95 to 2.29 s, on mains): a case with a `demo` in a frame (`CaseDemo.svelte`, `static/modelmonitor/`). His text, so do not rewrite it; `demo.html` is generated in its own project, so never edit it here. A new export must hold its own font (nothing on this site comes from another party) and no day or hour of use (his word); smoke tests check both. He read the role, the result and the English and found them good (2026-12-25).
- **Live is version `fb5ef47f`** (2026-12-27, from `326a9fb`): the sample projects behind `?list=sample` and their file are gone; there 96 to 98/100/100/100 and LCP 2.01 to 2.04 s, on battery (`PERF.md`).
- **The report as a PDF** (2026-12-25): `docs/ONTWERPVERSLAG.nl.pdf`, made from the Markdown word for word by `node scripts/export-report.mjs` (layout `docs/report/report.css`, colours and faces from the tokens in `app.css`; `--pictures <folder>` also saves the pages). Change the Markdown, never the PDF, and run it again. No word-for-word quotes of him in it, nor in `docs/PROCESS.md` and `docs/PROCES.nl.md` (his word, 2026-12-26), and no trade of his clients: the second visitor is "a client of Schellekens Digital" there and in `CONTENT.md` (his word, same day). What he uploads to Canvas is copied into `indienen/` (gitignored).
- **Unslop pass and Impeccable review** (2026-12-04, `DECISIONS.md`; **deployed 2026-12-04**, version `0af315d3`, there 98 to 99/100/100/100 and LCP 1.98 to 2.28 s, `PERF.md`; not committed at the time): the copy went through the unslop pass (his Dutch read-through is still owed); the review's fixes and all its proposals are built (focus ring Mist on dark, `edge` for control borders, `lamp` on the primary button, Over mij in two columns from 1024 px, the last stop's button after its links).
- **Play** (2026-12-03, `DECISIONS.md`): `src/lib/play/` makes the scene answer a click (car, sign, landmarks) and holds a few hidden things; one lazy chunk loaded by the layout after the first view, motion on only, never during a drive, and it must not import `$app/navigation`. `Offroad.svelte` is "Onderweg" on Over mij (photo, glovebox, radio), shown once `offroad` is in `about.md`. Onderweg is filled (his photo, hobbies, one song). He found the radio dull and asked for a real car radio: from three looks he picked a combination, a tuner with a knob and a drawer for the glovebox, which is `Offroad.svelte` now; its motion is `motion/dash.ts` (fetched only where there is a radio; the drawer's height is the one animated layout property on the site, `DECISIONS.md`). The other looks are in commit `e1741c6` (`docs/VARIANTS.md`). First JS 71.3 KB. The knob turns under the pointer or a finger; five presets, two of them GTA V radio stations. He approved the proposed lines (asides, "Tuut", the console line). Onderweg is the first section of Over mij (his word: the radio was hidden). The glovebox holds drawn things and polaroids (`object` or `photo` per item), in depth: they turn up out of the box when it opens. No hover effects on the items except the card fan (his word: it became too much). Lighthouse and frame runs wait for a deploy (his word). In it: a game controller rendered from 24 sides that turns under the pointer (`turn`; `art/scripts/controller.py` then `export_controller.mjs`; a CC0 retro pad, which he likes), a fan of three cards made from the site's own renders (`fan`; `art/scripts/cards.mjs a static/about/cards`, look a of three; since 2026-12-24, in place of three Pokémon cards without a licence), and a polaroid of his desk and PC (`photo`; a provisional photo, he may send another). A fourth item since 2026-12-04: a till receipt (`receipt`), a joke slip of the Topobinder station. **Waiting for Andreas**: his read of the glovebox wording and of the receipt. Lighthouse after this was run on battery only: redo on mains before a deploy. **The 404 is a full-screen render of the V60 stuck in the mud** (2026-12-04; `art/scripts/stuck.py` then `export_stuck.mjs`, `DECISIONS.md`); its sentence waits for his read. **Deployed 2026-12-04** (version `a5f3cec3`) with the receipt, the shorter hero on Home and more pictures on both cases; there 99/100/100/100, LCP 2.0 to 2.1 s (`PERF.md`). **Deployed 2026-12-03** (Cloudflare version `ae891403`; there 99/100/100/100, LCP 2.0 s). **Open, look at this first**: drive frames measure 48 to 78 over 32 ms per 10 drives, and the build that was live before measures the same, so the cause is older than this work or the machine was noisy (`PERF.md`, `DECISIONS.md`); redo interleaved on a quiet machine with a commit from before 2026-11-28. First JS 72.2 KB on Home and Over mij.
- **404**: `src/lib/components/NotFound.svelte`, shown by the prerendered route `/404` (`build/404.html`, which Cloudflare Pages serves for unknown addresses) and by `+error.svelte`. Dutch as built, English after hydration under `/en`.
- **SEO**:
  - `src/lib/components/PageMeta.svelte`: title, description, canonical, hreflang, OG, and the Person JSON-LD.
  - Also `src/routes/sitemap.xml/`, `static/robots.txt`, and `src/lib/site.ts` for `SITE_URL`.
- **Header and nav** (`src/lib/components/`): `SiteHeader.svelte` (the A mark beside the wordmark is `.mark` in `app.css`; the files are `static/logo.svg` and `static/favicon.svg`), `SiteNav.svelte` (route map, geometry in `routeLine.ts`), `MotionToggle.svelte`, `HomeHero.svelte`.

### Commands and measuring
- **Checks**:
  - `npm run check` (types).
  - `npm run check:tokens` (no loose values outside `@theme`).
  - `npx vitest --run` (82 unit tests).
  - `npm run test:e2e` (95 smoke tests; in 1.5 minutes with `npx playwright test --project smoke --fully-parallel --workers=4`). It builds and serves on port 4174, so nothing else may hold that port; set `E2E_PORT` to use another.
- **Preview on a phone**:
  - `npm run build`, then `npm run preview:lan`, then open `http://<laptop IP>:4173/nl` on the phone.
  - The IP changes per Wi-Fi network; read it from the terminal.
  - Restart the preview after every build, because it caches its file list. Stopping the shell does not stop the server on Windows: find the process with `netstat -ano | grep :4175` and end it with `taskkill //F //PID <pid>`.
- **Deploy**: `npm run deploy` (launch check, build, upload to Cloudflare). `static/_redirects` and `static/_headers` are Cloudflare's files. Measure the deployed site with Playwright's `chrome-headless-shell` as `CHROME_PATH` (`PERF.md`, 2026-11-25).
- **Performance**:
  - `npm run capture:gpu`: drive frame times, decoded image memory, and screenshots (parked, mid-drive, mid-fade, arrived) in `captures/`.
  - `npm run first-view`: first-view weight. It expects a preview on port 4175.
  - `npm run size`: initial JS.
  - Lighthouse: the command is in `PERF.md`. Set `CHROME_PATH` to Playwright's Chromium.
  - Measure on mains power: `(Get-CimInstance Win32_Battery).BatteryStatus` must be 2. Runs on battery are noisy.
- **On Windows**: Git Bash rewrites `/nl` into a file path. Prefix such commands with `MSYS_NO_PATHCONV=1`.

### Carried over (open, not forgotten)
1. **Screen reader pass by Andreas.** The checklist is `docs/A11Y-CHECK.md`. Section 9 asks for one per milestone, and M3 closed without it.
2. **Drive numbers on a real mid-range Android.** Open since M1. Andreas's Galaxy S26 is a flagship, so the 4x CPU-throttled runs stand in for now. The compositor cost of the image stage stays unmeasured until then.
3. **Tier 0 for reduced motion, toggle off and save-data: done 2026-11-22.** With motion off at load the stage is the poster only (`showPoster` in `Stage.svelte`); save-data counts as motion off (`app.html`). See `DECISIONS.md` and `PERF.md`.
4. **Route strip: done 2026-11-22.** Once the header has scrolled away: a floating pill with the route at the bottom on phones, a bar across the top from 768 px (`RouteStrip.svelte`; Andreas picked from three variants, `DECISIONS.md`). Open: the screen reader pass should cover the second navigation.
5. **Phone tab order.** It runs wordmark, then the route row, then the language and motion controls. Minor.
6. **LCP margin.** Locally the margin is under 0.1 s (0.01 s on Over mij). Re-run Lighthouse after any change to the first view. Anything requested before the first paint counts, also code and lazy images near the fold.

### Waiting on Andreas
- Section 12 decisions:
  - The 3 to 4 cases besides Topobinder. Per case: four sentences, real numbers with a source, screenshots, and written permission for client work.
  - Analytics (hosting and contact are decided).
- Copy: taken over from the live site on 2026-11-22 (Andreas; `DECISIONS.md`), both languages. Still his: the role of every project, the rest of Topobinder, the kinds I assumed for three projects, and the unslop pass and Dutch read-through of section 8.
- **LCP**: under budget on Cloudflare on every page type (1.84 to 2.15 s, 2026-11-25); locally Projecten and a case page read 2.57 s, which is the local server, not the site. Requests that start before the first paint count: pictures below the first view take the class `late` (`app.css`); `loaded` on `<html>` and the event `firstview` (`app.html`) mark the moment after the first paint.
- **Drive frames** (2026-11-24, `PERF.md`): measured clean at last. 6 and 5 frames over 32 ms per 10 drives on 2026-11-22 morning, 18 and 15 before the fix; the design system's light per stop was the jump. Fix `a6e694a` (`data-light`, never a changing property on an ancestor of the stage) is committed but **not confirmed**: redo `d09af06`, `5ffefd9` and `a6e694a`, three interleaved runs, on a quiet machine. **Next, asked by Andreas and not started**: room in Projecten's JS budget, `_redirects` and `_headers` for Cloudflare Pages, a share image per stop, then the full checks; see `DECISIONS.md` (2026-11-24).
- Idle life: a drifting haze was built and removed on 2026-11-22; it cost frames in two A/B batches (`PERF.md`, `DECISIONS.md`). Do not rebuild it as CSS layers.
- Content still his: more images of Schellekens Digital (its story was taken from schellekensdigital.be on 2026-11-23; he should read it through), more media for Topobinder. On 2026-12-26 he confirmed Fieldcast's year (2026) and that spuddy.be and Hyperdrive Festival are school work. He confirmed the skills list and the turn at Home on 2026-11-23.
- Projecten's JS is 69.6 of 70 KB in all (68.0 preloaded plus the Dutch list and the body at hydration; the list loads per language since 2026-11-22). The next case or feature there goes over: the optimizing round has to find room first (`PERF.md`).
- Whether Schellekens Digital and Broodkast stay featured cases or become rows, and their content.

### Next: M4, riskiest first
1. **Two different stops in one drive: built, waiting for Andreas.** Export per stop, a rough Projecten stop, and a crossfade between art sets with only the sets in use mounted. Measured in `PERF.md` (2026-11-20): memory 38 MB parked and 66 MB at the peak of a drive at 1x (71 and 126 MB at 2x).
   - Open before this step counts as done:
     - Andreas judges the transition on his phone and on desktop (drive Home to Projecten and back).
     - Done 2026-11-21: a stop's art is preloaded when a link to it is hovered, focused or touched (`controller.preload`, one document listener in `Stage.svelte`). Frames over 32 ms per 10 drives are back to 1 to 3 on mains (`PERF.md`). Left: one frame of about 50 ms when a second click mid-drive goes to other art.
     - Load the other stops' manifests on demand (each adds 2.6 KB gzip to the initial JS).
     - Done 2026-11-21: the stage changes were reviewed by a separate session and the findings worked off (`DECISIONS.md`).
     - Done 2026-11-21: Lighthouse re-run on mains. Performance 96 to 98, LCP 2.43 s on Home and Projecten, 100 on the other three categories (`PERF.md`). The station had pushed Projecten to 2.57 s as a third first-view image; it is now part of the poster until the layers mount.
   - The Topobinder station (Andreas picked the filling station) is in the stage as stop scenery at Projecten, in place of the road sign: `station.py` renders it on its own forecourt, `export_stage.mjs` makes it one sprite, `LANDMARK` in `scene.ts` places it. See `DECISIONS.md` (2026-11-20, refined 2026-11-21: apron flush with the road, concrete, Syne lettering, lit canopy line, stocked kiosk). Still Home's: the morning sky and the morning car, which wait for the day-light work across all stops.
     - Art sets mount after the page change (content first).
2. **Full art for Projecten, Over mij and Contact**, with the day running from morning to dusk (section 2), and headlights on at the dusk stops. Started 2026-11-21 with a light study at half size (`art/scripts/stop_scene.py` presets per stop, `art/scripts/light_study.mjs`, sheets in `art/renders/study/`; `DECISIONS.md`).
   - Done 2026-11-21: Andreas picked dusk c; Contact is rendered at full size, exported and in the stage with its sky (`DECISIONS.md`). Not measured yet: Lighthouse, frame times and memory with three art sets (do it on mains).
   - Andreas chose the landmarks (2026-11-21): Over mij a house with a workshop and an office with someone at work, Contact a lit phone box. First rough pass built in `art/scripts/landmark.py`, sheets in `art/renders/study/landmarks_*.png` (`DECISIONS.md`).
   - Done 2026-11-21: the phone box is approved, rendered at full size and in the stage in place of the Contact sign (it dodges the poles, `landmarkShift`); the office shows a flat silhouette, no modelled person (Andreas).
   - Done 2026-11-21: Over mij is rendered at full size and in the stage with its buildings; the day grades are applied to Over mij and Projecten; the U-turn frames left the initial bundle (`DECISIONS.md`).
   - Done 2026-11-21: a car per art set; Contact shows the dusk car, poses and U-turn (`DECISIONS.md`). Contact lost its poles: every landmark stands in art without poles.
   - 2026-11-21, late evening: LCP is back under budget (2.41 to 2.42 s on Home, Projecten and Contact) after merging the small script files. **Still over: the drive frames**, after three changes that night (art built a layer per frame, the car after its art, loaded art pre-painted at 1% opacity): the fade frame is gone and the worst frame on phones halved, but the count is about the same (medians of three runs: 5 to 6 per 10 drives at 360 and 1440). What is left is the first drive right after load and the frame of a click; next candidates and the measuring caveat (one run is not a measurement) are in `PERF.md` and `DECISIONS.md`.
   - 2026-11-22: second round (turn frames mount in slices, an early hover keeps its preload). The count did not go down; traces show every remaining long frame is on a click: the page change itself (36 to 51 ms at 4x CPU) and, on phone sizes in a fresh profile, one shader compile. Options are in `DECISIONS.md`; the choice is Andreas's.
   - Measured 2026-11-21 evening (`PERF.md`), before that fix: two budgets were over. LCP is 2.58 s on every page in that batch (the morning's commit measured the same then: the local margin of 0.07 s is gone on this machine) and 2.71 s on Projecten (the route split adds two script files); frames over 32 ms per 10 drives went from 1 to 3 up to 5 to 7 at 4x CPU. Options are in `DECISIONS.md`; the choice is Andreas's. Still unmeasured: memory on a drive to or from Contact, HTTP/2, a real phone.
   - Earlier note, now done except where the line above says otherwise: Lighthouse, first view, frame times, memory with four art sets.
   - Then: manifests on demand (JS budget), full-size render and export for Over mij, the day grades for Over mij and Projecten, a sky for Projecten, the landmarks at full size (export must learn `layer_landmark.png`; the phone box must dodge the poles like the sign).
3. **The case model: built 2026-11-21** (`DECISIONS.md`). Cases are `content/{nl,en}/cases/<slug>.md`; the routes are `/nl/projecten/<slug>` and `/en/projects/<slug>`; the car stays parked. Topobinder is the first case and is all `TODO(andreas)` except title, tech and link.
   - Open: real content and media for Topobinder (then judge the template again, also at 1920), and the other cases (section 12).
   - Watch the JS budget: 66.3 KB of 70, and each case adds 0.5 to 1 KB because cases are bundled eagerly.
4. **Then**: real copy, carried-over items 3 and 4, and the M4 screen reader pass.
