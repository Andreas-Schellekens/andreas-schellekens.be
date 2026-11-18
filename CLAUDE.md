# CLAUDE.md: Andreas Schellekens portfolio (road trip)

Read this fully before doing anything. It is written so that any model (Opus, Sonnet, or other) can pick up the project cold.

How to use this file:
- Sections 1 to 9 are SETTLED. Do not reopen them silently. If you think one is wrong, say so with evidence, propose the alternative, and wait for Andreas.
- Section 12 lists OPEN decisions. Never decide those yourself. Prepare options and ask.
- Section 10 is the working method. It is not optional and applies to every session.
- Companion files: `docs/REFERENCES.md` (reference sites, read before visual work), `DECISIONS.md` (log of choices and why), `ASSETS.md` (every asset with source and license), `PERF.md` (measurements per milestone). Create them if missing.
- Talk to Andreas in informal Belgian Dutch. Code, comments, commits and docs in English. Never use em dashes in copy.

## 1. What this is

- A personal show-off portfolio for Andreas Schellekens (andreas-schellekens.be). It must prove craft: motion, transitions, polish, performance.
- It is NOT the client-facing business site. Clients arrive via Schellekens Digital (calm, professional) and click through to see what Andreas can build. This site may be bolder but must feel like the same person: same name, logo, brand anchor.
- Two audiences, one test: a recruiter/teacher and a garage or transport owner must both understand what Andreas built within 30 seconds, on a phone, without touching the scene.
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
  - Projecten: `/nl/projecten`, `/en/projects` (Binderbase is the big "station")
  - Contact: `/nl/contact`, `/en/contact` (final destination)
- Case pages (`/nl/projecten/<slug>`) belong to the Projecten stop. The car stays parked; only content transitions. No drive for sub-pages.
- The journey doubles as a day: light progresses from early morning at Home to golden hour or dusk at Contact. This is done with lightness and warmth inside the palette, not with new hues. It gives every stop its own mood for free.
- Why a car: Andreas's clients are garages and transport companies. The car is a story, not a gimmick. Use an unbranded or debadged car to avoid trademark trouble.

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
- UI motion 150 to 300 ms, standard ease-out. The drive is the only long animation on the site.
- Every animation has a job (orientation, feedback, or delight at a stop). If you cannot name the job, remove it.

## 5. Rendering tiers

The site must be excellent at Tier 1. Tier 2 is a bonus that may never ship.

- Tier 0: static poster per stop (AVIF, with WebP fallback) plus plain navigation. Used for no JS, reduced motion, motion toggle off, save-data, and as the instant first paint for everyone.
- Tier 1 (the product): layered parallax built with plain DOM elements and CSS transforms on the compositor, plus the car as composited sprites. No Three.js, no WebGL, no canvas required. This keeps Tier 1 JS tiny and is why it runs on cheap phones.
- Tier 2 (optional, after launch quality is reached): one Gaussian splat scene at one stop (the Binderbase station), rendered with Spark on Three.js via Threlte, loaded lazily on capable devices after idle, with a splat budget per device class and silent fallback to Tier 1. Splats only earn their cost if the camera actually moves in 3D (a slow orbit or dolly at the station). If the result is not clearly better than Tier 1, cut it.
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
- Motion: CSS and Svelte transitions first. The drive is a small hand-written spring/tween in the rAF loop. Add GSAP only if that proves insufficient, and write down why.
- 3D (Tier 2 only, dynamic import, never in the initial bundle): Threlte + Three.js + `@sparkjsdev/spark`. Spark is MIT licensed and moves fast (2.x in 2026) with strict Three.js version requirements. Check the current docs and the required Three.js release at install time; do not rely on memory.
- i18n: both locales URL-prefixed, locale from a route param, UI strings in one typed dictionary per language, content in per-language Markdown files. No i18n library unless the string count outgrows this; if so, propose Paraglide and justify it. Emit `hreflang` and `<html lang>` correctly.
- Content: Markdown with frontmatter, validated at build time by a schema so a missing field fails the build. MDX is React-only; the Svelte equivalent is mdsvex. Use mdsvex only if components inside Markdown are really needed, and verify its Svelte 5 status first. Otherwise plain Markdown.
- Images: build-time resizing to AVIF and WebP with correct `sizes` (for example `@sveltejs/enhanced-img`, verify current status).
- No backend, no Rust, no server framework. Contact approach is an open decision.
- Dependency rule: every new dependency needs one line in `DECISIONS.md`: what it replaces, its size, its license, when it was last released.

## 8. Content model

Case frontmatter (required unless marked optional): `title`, `slug`, `year`, `status`, `role`, `summary` (one sentence), `problem`, `approach`, `tech[]`, `result`, `metrics[]` (label, value, source), `links[]`, `media[]`, `featured` (bool), `order`. One file per language, same slug key.

- Every case page answers, above the fold: what is it, what did Andreas do, with what, and what came out of it.
- Never invent metrics, quotes, client names or outcomes. Missing data becomes a visible `TODO(andreas): ...` placeholder that also fails a pre-launch check.
- Copy is written by Andreas in Dutch first. Then an unslop pass, then a manual Dutch read-through. English follows the final Dutch.
- Known candidate cases: Binderbase (certain; the Rust + Svelte rebuild and its speed are the story), spuddy.be, Poutrel, client work via Schellekens Digital once clients agree. The final selection is an open decision.

## 9. Budgets and quality gates

Starting targets, on a mid-range Android over throttled 4G. Adjust only with measurements written to `PERF.md`.

- LCP under 2.5 s, CLS under 0.05, INP under 200 ms. The scene never counts toward LCP.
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
- Which 3 to 4 cases besides Binderbase. Needed per case: four sentences (problem, role, tech, result), real numbers with a source, screenshots or screen recordings, and for client work written permission.
- Hosting, contact approach (form endpoint or mailto), and whether analytics are wanted.
