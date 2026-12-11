# AGENTS.md

For any coding agent working on this project. The full brief is [CLAUDE.md](CLAUDE.md): read it before a larger task. This page is the short version: where things are and the rules that are checked.

## What this is

The portfolio of Andreas Schellekens, [andreas-schellekens.be](https://andreas-schellekens.be): a road trip by car through one landscape, where every page is a stop. SvelteKit (Svelte 5), TypeScript, Tailwind v4, prerendered, on Cloudflare. Dutch and English, each under its own prefix (`/nl`, `/en`).

## Design tokens: one place

All tokens are in the `@theme` block at the top of [`src/app.css`](src/app.css). Nothing else defines a colour, a font size, a width or a breakpoint.

| Kind | Tokens | Use |
| --- | --- | --- |
| Colour, palette | `--color-den-50` to `--color-den-950`, `--color-ember`, `--color-white` | only inside `app.css` |
| Colour, roles | `paper`, `ink`, `heading`, `muted`, `line`, `line-strong`, `edge`, `surface`, `panel`, `accent`, `on-accent`, `dusk`, `night`, `glass`, `on-night`, `highlight`, `metal-*` | `text-ink`, `bg-accent`, `var(--color-night)` |
| Type | `--font-sans`, `--font-display`; sizes `--text-label`, `--text-lead`, `--text-title-page`, ...; `--tracking-*`, `--leading-*` | `font-display text-title-page tracking-title` |
| Spacing | Tailwind's scale (`--spacing`, 0.25rem a step), `--spacing-header` | `mt-6`, and `--spacing(6)` in a `<style>` block |
| Widths | `--container-page`, `--container-measure`, `--container-lead`, `--container-statement` | `max-w-measure` |
| Radius, line, shadow | `--radius-*`, `--radius-pill`, `--hairline`, `--shadow-beacon` | `var(--radius-xl)`, `calc(var(--hairline) * 2)` |
| Breakpoints | `2xs` 360, `xs` 380, then Tailwind's `sm`, `md` 768, `lg` 1024, and `wide` 1104 (the header) | `md:`, `max-xs:`, `@media (width >= theme(--breakpoint-md))` |

Rules:

- No loose value in a component: no hex or `oklch()`, no `px` or `rem`, no `text-[17px]`, no `den-700` or `ember`. Take a token; if none fits, add one to `@theme` with a name that says what it is for (`--color-accent`, not `--color-orange`).
- A component's style block is `<style lang="postcss">` and starts with `@reference` to `app.css`, so `--spacing()`, `--alpha()` and `theme()` work there.
- `npm run check:tokens` fails on a loose value. Run it after touching a component.
- The parts built from the tokens (road marking, plate, band, panel, card) and when to use each: [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md).

## Where the components are

- `src/lib/components/`: everything a page is made of. Shell: `SiteHeader`, `SiteNav` (the route map), `RouteStrip`, `SiteFooter`, `MotionToggle`. Pages: `HomeHero`, `HowIWork`, `StopPage`, `AboutSections`, `Offroad` (the dashboard with radio and glovebox), `ProjectIndex`, `Showcase` (the screen), `CaseCard`, `CaseFacts`, `ContactLinks`, `DriveOn`, `NotFound`. Head: `PageMeta`. Titles: `RisingTitle`.
- `src/lib/stage/`: the landscape and the car. `Stage.svelte` draws it, `drive.ts` and `controller.ts` move it, `scene.ts` says what each stop shows. `art/` is generated; never edit it by hand.
- `src/lib/motion/` (GSAP, loaded after the first view) and `src/lib/play/` (clicks on the scene): only the layout loads them. No page or component imports them.
- `src/routes/`: the pages. `[locale=locale]/` holds the stops, `[projects=projects]/[slug]/` a case.
- `content/{nl,en}/`: all text, as Markdown with frontmatter, checked against `src/lib/content/schema.ts` at build time. A new case or page is a content file, not code.
- `src/lib/i18n.ts`: the interface strings per language.

## Rules that are not negotiable

- Navigation never waits for the drive; scroll is native; landing on a URL shows the car parked there.
- With reduced motion, the motion toggle off, save-data or no JavaScript: nothing moves and every page still works.
- Animate `transform` and `opacity` only. Text meets WCAG AA; every control is at least 44 px and reachable by keyboard.
- One language per page, first person singular, no em dashes, no emojis. Never invent a fact: a gap is `TODO(andreas): ...`.
- Every image, model and font has a row in [ASSETS.md](ASSETS.md) before it ships.
- Commit, push and deploy only when Andreas asks.

## Commands

| | |
| --- | --- |
| `npm run dev` | work on it |
| `npm run check` | types |
| `npm run check:tokens` | no loose values outside `@theme` |
| `npx vitest --run` | unit tests |
| `npm run test:e2e` | smoke tests (builds first, port 4174) |
| `npm run deploy` | launch check, build, upload |

After a change to the interface: look at it at 360x800, 390x844, 1440x900 and 1920x1080, by clicking through, before calling it done.

## The paper trail

[CONTENT.md](CONTENT.md) (what the site says and what is still to come), [DECISIONS.md](DECISIONS.md) (choices and why), [docs/VARIANTS.md](docs/VARIANTS.md) (variants tried, chosen or not), [docs/PROCESS.md](docs/PROCESS.md) (the process and who decided what; in Dutch: [docs/PROCES.nl.md](docs/PROCES.nl.md)), [ASSETS.md](ASSETS.md), [PERF.md](PERF.md).
