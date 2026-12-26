# andreas-schellekens.be

The portfolio of Andreas Schellekens, student of Applied Computer Science at Thomas More and founder of [Schellekens Digital](https://schellekensdigital.be).

**Live: [andreas-schellekens.be](https://andreas-schellekens.be)**

![The Home stop: the car parked in the morning landscape](docs/readme/home.jpg)

## The idea

The site is a road trip through one landscape. Every page is a stop, and going to a page makes the car drive there. The trip is also a day: early morning at Home, late morning at Over mij, afternoon at Projecten, dusk at Contact.

The drive is decoration, never a gate:

- The address and the content change at once on a click; the car catches up.
- Scrolling is native, and a second click mid-drive steers the car from where it is.
- Opening any address directly shows the car already parked there. No intro, no loader.
- With reduced motion, the motion toggle off or no JavaScript, the site is a still picture per stop and plain links.

![The Projecten stop: the Topobinder station and a monitor that shows the sites](docs/readme/projects.jpg)

## How it is built

- **SvelteKit** (Svelte 5, TypeScript) with the static adapter: every route is prerendered, there is no backend.
- **Tailwind v4**, with one palette defined once as OKLCH tokens.
- **The scene is not WebGL.** It is layered images moved with CSS transforms, with the car as composited sprites, driven by a small hand-written spring in one `requestAnimationFrame` loop that only runs while something moves.
- **The landscape is rendered in Blender**, one scene per stop, every depth layer as its own pass from one camera under one sun. Scripts in `art/scripts/` render the passes and cut them into the tiles the site loads. Pictures of the scenes, the layers and the car: [`docs/renders/`](docs/renders/README.md).
- **GSAP** for motion in the content, loaded after the first view.
- **Content is Markdown** with frontmatter in `content/nl` and `content/en`, checked against a schema at build time: a missing field fails the build. A new case or project is a content file, not a code change.
- **Hosting**: Cloudflare Workers static assets.

Measured on the live site with Lighthouse mobile (December 2026): Performance 98 to 99 depending on the page, Accessibility, Best Practices and SEO 100, LCP 2.0 to 2.3 s. The numbers and how they were measured are in [`PERF.md`](PERF.md).

## Run it

Needs Node.js 22.17 or newer.

```sh
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on http://localhost:5173 |
| `npm run build` | Prerender the site to `build/` |
| `npm run preview` | Serve `build/` on http://localhost:4173 |
| `npm run check` | Type-check |
| `npm run test:unit -- --run` | Unit tests |
| `npm run test:e2e` | Playwright smoke tests (builds first) |
| `npm run size` | First JS of `/nl` after a build |
| `npm run check:launch` | Fails while content placeholders remain |
| `npm run deploy` | Launch check, build, upload to Cloudflare |

The Blender scenes and their source assets are too large for git and are not in this repository. The rendered tiles the site uses are, in `static/stage/`, and pictures of the renders are in [`docs/renders/`](docs/renders/README.md).

## Where things are

| Path | What |
|---|---|
| `src/lib/stage/` | The scene: the drive, the frame loop, the art per stop |
| `src/lib/components/` | Pages' building blocks |
| `src/lib/content/` | Loading and checking the Markdown content |
| `src/lib/motion/`, `src/lib/play/` | Motion in the content, and the things in the scene that answer a click |
| `content/` | Every text on the site, per language |
| `art/scripts/` | The Blender and export scripts |
| `tests/` | Playwright smoke tests |

## The paper trail

This is also a school project (UI/UX, individual assignment), so the process is written down. What is handed in:

- [`docs/ONTWERPVERSLAG.nl.pdf`](docs/ONTWERPVERSLAG.nl.pdf): the design report, in Dutch. Its source is [`docs/ONTWERPVERSLAG.nl.md`](docs/ONTWERPVERSLAG.nl.md); `node scripts/export-report.mjs` makes the PDF again.
- [`CONTENT.md`](CONTENT.md): the content plan. The pages and why they stand in this order, the goal and message per section, what is missing, the sources.
- [`AGENTS.md`](AGENTS.md): the working agreements, for people and AI tools.

Behind it:

- [`docs/PROCESS.md`](docs/PROCESS.md) ([Dutch](docs/PROCES.nl.md)): how the site came about and which choices were made.
- [`docs/VARIANTS.md`](docs/VARIANTS.md): every variant that was built and shown, chosen or not, with pictures in `docs/variants/`.
- [`DECISIONS.md`](DECISIONS.md): the log of choices and why.
- [`docs/renders/`](docs/renders/README.md): the renders from Blender, and how a stop is built.
- [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md): colour, type, spacing and components.
- [`PERF.md`](PERF.md): measurements per milestone.
- [`ASSETS.md`](ASSETS.md): every asset with its source and licence.
- [`CLAUDE.md`](CLAUDE.md): the brief the site was built from, with [Claude Code](https://claude.com/claude-code) as pair programmer.

The site this one replaced, in Next.js, is kept in a private archive.

## Rights

There is no open-source licence on this repository: the code, the texts and the renders are Andreas's. Third-party assets (the car model, fonts, textures and others) keep their own licences, listed in [`ASSETS.md`](ASSETS.md).
