# Decisions

Log of choices and why. Newest first. Each research entry lists its sources so the next session does not redo the work.

## 2026-11-17: Milestone 0 research (docs checked against current versions)

Versions on npm that day: `@sveltejs/kit` 3.2.0, `svelte` 5.57.3, `@sveltejs/adapter-static` 4.0.1, `@sveltejs/enhanced-img` 1.0.1, `tailwindcss` and `@tailwindcss/vite` 4.3.5, `vite` 8.3.8, `@playwright/test` 1.65.1, `typescript` 7.0.2. SvelteKit 3 requires at least Svelte 5.57.1, Vite 8.0.12, TypeScript 6 and Node 22.17 (migration guide). Re-check at install time.

Status: proposals marked "proposed" wait for Andreas. The rest is confirmed by the docs.

### View Transitions API: confirmed, no VT for the drive or the content swap (proposed)
- While a document-scoped view transition runs, the page is not interactive, and rendering is paused while the update callback is pending. A drive started at click would freeze too.
- Element-scoped transitions (`element.startViewTransition`) keep the rest of the page interactive, but only Chrome 147+ ships them (BCD: Safari and Firefox false, experimental).
- Same-document `document.startViewTransition`: Chrome 111, Safari 18, Firefox 144 (BCD).
- Proposed: no View Transitions API; content swap is a Svelte `in:fade` of about 150 ms with no `out`.
- Sources: https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using_element-scoped , https://developer.chrome.com/docs/web-platform/view-transitions/same-document , https://developer.chrome.com/docs/css-ui/view-transitions/element-scoped-view-transitions , https://svelte.dev/blog/view-transitions , MDN browser-compat-data `api/Document.json` and `api/Element.json`.

### SvelteKit navigation timing (proposed: start the drive in beforeNavigate)
- `beforeNavigate` fires before navigating (on click). The 2023 view-transitions blog says `onNavigate` runs after data loading has completed; the current reference does not restate that. A promise returned from `onNavigate` delays completion.
- Default template preloads data on hover; on mobile preloading starts on `touchstart`. No data preload when `saveData` is true.
- Proposed: drive starts in `beforeNavigate`; stop pages have no fetch in a load function; main nav gets `data-sveltekit-preload-code="eager"`.
- Sources: https://svelte.dev/docs/kit/$app-navigation , https://svelte.dev/docs/kit/link-options

### Svelte 5 state
- Docs: with runes, the use cases for stores have "greatly diminished"; shared state is `$state` in a `.svelte.js`/`.svelte.ts` module. Reassigned state cannot be exported directly; export an object and mutate its properties.
- `$app/stores` was removed in SvelteKit 3; use `$app/state`.
- `svelte/motion` has `Spring` and `Tween` classes (since 5.8.0) but does not expose velocity, so the drive keeps a hand-written spring. `prefersReducedMotion` exists (since 5.7.0) and is not applied automatically.
- Svelte transitions use the Web Animations API, so a CSS `prefers-reduced-motion` rule does not affect them.
- Proposed: car position and velocity are plain variables in the rAF loop, not `$state`.
- Sources: https://svelte.dev/docs/svelte/stores , https://svelte.dev/docs/svelte/$state , https://svelte.dev/docs/svelte/svelte-motion , https://svelte.dev/docs/svelte/transition , https://svelte.dev/docs/kit/$app-stores

### SvelteKit accessibility and i18n
- After navigation SvelteKit focuses `<body>`; move focus with `afterNavigate`. A route announcer reads the `<title>` after each navigation, which conflicts with a tab title that changes during the drive (proposed: only change it while `document.hidden`, or drop the detail).
- Multiple languages: `%lang%` placeholder in `app.html`, replaced in the `handle` hook with `transformPageChunk`.
- Dynamic params are not discovered by the prerender crawler unless linked; use `entries`.
- Sources: https://svelte.dev/docs/kit/accessibility , https://svelte.dev/docs/kit/hooks , https://svelte.dev/docs/kit/page-options , https://svelte.dev/docs/kit/adapter-static

### Images
- `@sveltejs/enhanced-img` is 1.0.1 and the docs no longer call it experimental. It outputs AVIF/WebP in a `<picture>`, generates a `srcset` when `sizes` is set, and only works for `<enhanced:img>`, not CSS backgrounds. Layers will be `<img>` elements.
- `HTMLImageElement.decode()` is widely available; use it so the target stop's layers are decoded before they enter the frame.
- Source: https://svelte.dev/docs/kit/images , https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/decode

### Tailwind v4
- Tokens live in `@theme` in CSS; values can be OKLCH; `--color-*: initial` removes the default palette. `@custom-variant` exists (useful for `data-motion="off"`).
- Browser floor: Chrome 111, Safari 16.4, Firefox 128.
- Docs advise avoiding `<style>` blocks in Svelte components; if used, `@reference "../app.css"` is needed for `@apply`.
- Install for SvelteKit: `@tailwindcss/vite` before `sveltekit()` in `vite.config`.
- Sources: https://tailwindcss.com/docs/theme , https://tailwindcss.com/docs/compatibility , https://tailwindcss.com/docs/installation/framework-guides/sveltekit , https://tailwindcss.com/docs/functions-and-directives

### LCP: the scene can be the LCP element (proposed rule change)
- LCP candidates include `<img>` and `url()` backgrounds. Chrome excludes only elements with opacity 0, elements that cover the full viewport, and low-entropy images. There is no opt-out.
- A 35 to 55 svh band is therefore a likely LCP element. Proposed: the Tier 0 poster may be the LCP element and must land within 2.5 s (one preloaded AVIF, `fetchpriority="high"`); layers load later and swap invisibly.
- Source: https://web.dev/articles/lcp

### Capability check signals are mostly Chromium-only
- `navigator.deviceMemory` (secure context only), `connection.saveData` and `connection.effectiveType`: Chrome yes, Safari no, Firefox no (BCD).
- On iPhone only viewport size and the frame-time probe remain. Proposed: the probe is the primary signal. Phone testing over `http://<LAN IP>` is not a secure context; use USB with localhost forwarding.
- Sources: https://developer.mozilla.org/en-US/docs/Web/API/Navigator/deviceMemory , MDN browser-compat-data `api/Navigator.json` and `api/NetworkInformation.json`.

### Other points raised in milestone 0 (open, for Andreas)
- Memory during a drive: stops A and B are both on screen, and C too after a retarget. Proposed: sky as a CSS gradient, low-res short strips for far layers, and a decoded-memory budget in section 9 after measuring in M2.
- Motion blur: `filter: blur()` is not directional and is not transform/opacity. Proposed: pre-rendered blurred near layers, crossfaded with opacity.
- Side-on camera versus the mood photos: all three photos look down the road or from above. Proposed: keep side-on, add side-on tracking-shot references.
- "Warmth without new hues": warmth is a hue shift. Proposed: allow a small hue drift (about 10 to 15 degrees OKLCH) across the day, or carry dusk with the accent. Decide in M4.
- Driving back (Contact to Home): a mirrored sprite puts the sunlight on the wrong side. Proposed: test "always drives right" versus "turns around" in M1.

## Details considered and rejected

(none yet)
