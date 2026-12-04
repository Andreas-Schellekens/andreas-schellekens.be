# Design system

Chosen by Andreas on 2026-11-22 (look C; `DECISIONS.md`). Read this before adding a page or a component.

The rule behind every part: **it comes from the site's own world** (the road, the road sign, the buildings at the stops, the light of the day). Decoration from outside that world is out: no uppercase letter-spaced labels, no pills for words, no numbered cards, no counts beside headings (rejected 2026-11-22).

## Tokens (`src/app.css`, `@theme`)

- **Colour**: one hue, Den, in steps `den-50` (Mist) to `den-950`, plus one accent, Gloed (`ember`).
  - Roles: `paper` (page), `ink` (body text), `heading`, `muted` (labels), `line` (rules), `surface` (cards and icon discs).
  - Gloed is for light sources and the primary action only: the car's light on the route, the main button, the focus ring. On the dark surfaces (Contact, a band, the 404) the focus ring is Mist: Gloed on den-800 is 2.5:1, under the 3:1 a ring needs (Andreas, 2026-12-04).
  - `edge` is the border of an outlined control (a button, a tab, a chip): den-400 on the light pages, den-500 on the dark ones. `line` stays the hairline between rows.
  - The primary button answers the pointer with a glow in Gloed (`lamp` in `app.css`), which also works with motion off. On Contact the mail row's disc is lit the same way: mail is that page's action.
- **Type**: Syne for display, Instrument Sans for text. Never a monospace face; numbers use tabular figures.
  - Page title: `clamp(2.75rem, 7vw, 6.5rem)`, tracking -0.02em.
  - Section title: the `title-2` utility, `clamp(1.875rem, 3.1vw, 2.75rem)`.
  - Lead under a page title: `clamp(1.125rem, 1.7vw, 1.5rem)`, in `muted`.
  - Small label: `text-sm text-muted`, sentence case.

## The light of the stop

The page under the stage takes the light of its scene (`data-light` on the content under the stage and on the stage's bottom fade, `app.css`; never on an element the stage sits in). The header and the sky above the stage stay Mist.

| Stop | Light | Page |
|---|---|---|
| Home | early morning | Mist |
| Over mij | late morning | a shade lighter than Mist |
| Projecten (and its cases) | afternoon | a shade warmer |
| Contact | dusk | dark (`den-800`), text in Mist |

On the dark page the role tokens change (`ink`, `heading`, `muted`, `line`, `surface`), so a component that uses the roles works on both. Contrast on `den-800`: Mist 13.6:1, `den-300` 7.2:1.

## Parts

| Part | What it is | Where it comes from | How to use it |
|---|---|---|---|
| Road marking | three dashes above a section title | the centre line of the road | `class="title-2 marking"` on every section's `h2` |
| Plate | a small sign with a dark border | the road sign in the landscape | `class="plate"` for a year, a period, the name of a group. Not for running text, not for controls |
| Road | a pale line with a dashed centre and a ring per stop | the route map in the navigation | a sequence that has happened: the journey on Over mij, the steps on Home |
| Road ahead | a dashed line with a ring per item | the road not yet driven | things that lie ahead: the ambitions |
| Band | a dark strip across the whole window, with the stop's building on its lower edge | the buildings at the stops | `class="band"` with `--band-image`. **At most one per stop.** The image shows after the page has loaded |
| Panel | a block a step darker than the page | the concrete of the forecourts | `class="panel"` for reference material (the skills) |
| Card | a white (`surface`) block with a thin border, the cover on top | the work itself | featured cases only |
| The car's light | a small disc in Gloed with a glow | the car | marks where the visitor is: on the route, on the journey |

## Motion

- Transform and opacity only; UI motion 150 to 300 ms, ease-out.
- `reveal`: a block rises 28 px into place as it enters the screen. It does not fade (a half-faded block fails contrast).
- Under the pointer a card lifts 2 px, its picture moves in to 1.03 and its arrow steps forward.
- With motion off, reduced motion or save-data, nothing moves and the stage is the poster.

## Checks before a part ships

- Looked at on 360x800, 390x844, 1440x900 and 1920x1080.
- Lighthouse accessibility 100 on the page that uses it (contrast is computed, not judged by eye).
- No sideways scrolling: the band is as wide as the window, and `main` clips it.
- An image below the first view must not load before the first paint: give an `<img>` the class `late` and its parent an aspect-ratio (the card covers), or show a background through `:root.loaded` (the band).

## Motion in the content (2026-11-28)

Set up by `src/lib/motion/page.ts` from the layout, with GSAP, after the first view. A page asks for it in its markup:

| markup | what it does |
| --- | --- |
| `<RisingTitle text>` inside the h1 (with `aria-label`) | the main heading rises letter by letter (CSS) |
| `.follow`, `--step` | what stands under the main heading comes up after it (CSS) |
| `.title-2`, an h2 in a Markdown body | the road marking draws, the lines rise from a mask |
| `data-rise` | a text rises line by line from a mask |
| `.reveal` | a block comes up; neighbours one after the other |
| `data-pop` | a small thing pops up |
| `data-draw` | a line draws; its CSS reads `--drawn` (0 to 1) |
| `data-magnet` | a button leans toward the pointer |

Rules: text is masked or moved, it does not fade while it can be read half way. Nothing new moves in or above the stage. With motion off, reduced motion or no JS everything stands in place. Eases: `expo.out` for what comes in, `back.out` and `elastic.out` only for small things (a ring, a number, a plate).

## Play (2026-12-03)

- **The scene answers a click** (`src/lib/play/scene.ts`). A reaction is small and short (under a second), happens where the click was, and never during a drive. A speech bubble is Mist with a den-900 edge, the text face at 600, and pops in (it does not fade while it is read). A new landmark gets a rectangle in `HOTSPOT` and a reaction that says something about the stop.
- **Onderweg** (`Offroad.svelte`): the glovebox is a `<details>` whose summary is the lid with a handle; the radio is a display (den-950) over six preset keys, the checked one in Gloed (a light source). Both are plain controls styled as car parts: keyboard and no-JS first, the costume second.
- **Humour**: at most one wink per screen, in the playful spots only (`CONTENT.md`, "Tone").

