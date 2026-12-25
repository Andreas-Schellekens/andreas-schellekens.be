# Design system

Chosen by Andreas on 2026-11-22 (look C; `DECISIONS.md`). Read this before adding a page or a component.

The rule behind every part: **it comes from the site's own world** (the road, the road sign, the buildings at the stops, the light of the day). Decoration from outside that world is out: no uppercase letter-spaced labels, no pills for words, no numbered cards, no counts beside headings (rejected 2026-11-22).

## Tokens (`src/app.css`, `@theme`)

Every token is in the `@theme` block at the top of `src/app.css`, and nowhere else. A component never holds a loose value: no hex or `oklch()`, no `px` or `rem`, no arbitrary Tailwind value such as `text-[17px]`, no palette step. `npm run check:tokens` fails when one slips in (Andreas's assignment asks for this, 2026-12-10; `DECISIONS.md`).

- **Colour, the palette**: one hue, Den, in steps `den-50` (Mist) to `den-950`, plus one accent, Gloed (`ember`), and white. Only `app.css` uses these names.
- **Colour, the roles**: what a component uses.

  | Role | Is | For |
  |---|---|---|
  | `paper` | Mist, or the light of the stop | the page |
  | `ink`, `heading`, `muted` | den-900, den-700, den-600 | body text, titles, labels. They turn light on the dark page of Contact and in a band |
  | `line`, `line-strong`, `edge` | den-200, den-300, den-400 | a hairline between rows; a rule on a panel or the dashboard; the border of an outlined control |
  | `surface`, `panel`, `note` | white, den-100, Mist | a card or icon disc; a block a step darker than the page; a slip of paper (glovebox, speech bubble) |
  | `accent`, `on-accent` | Gloed, white | the primary action, the focus ring, light sources; text on Gloed |
  | `dusk`, `night`, `glass` | den-800, den-900, den-950 | the dark surfaces that do not change with the stop: Contact's page and a band; the footer, the dashboard, the 404; a display |
  | `on-night`, `on-night-soft`, `on-night-muted` | Mist, den-100, den-200 | text on those |
  | `highlight` | white | the brightest text: a title on a photograph, the selected tab on the screen |
  | `brand` | den-700 | Den where it must not change with the stop (the pole of the road sign) |
  | `unlit` | den-400 | an unlit number or lamp; decorative, never text to read |
  | `metal-*` | den-100 to den-600 | drawn car parts only: the radio's knob and grille, the glovebox handle |

  - Gloed is for light sources and the primary action only: the car's light on the route, the main button, the focus ring. On the dark surfaces (Contact, a band, the 404) the focus ring is Mist: Gloed on den-800 is 2.5:1, under the 3:1 a ring needs (Andreas, 2026-12-04).
  - `edge` is den-400 on the light pages, den-500 on the dark ones. `line` stays the hairline between rows.
  - The primary button answers the pointer with a glow in Gloed (`lamp` in `app.css`), which also works with motion off. On Contact the mail row's disc is lit the same way: mail is that page's action.
  - A colour at part strength is `--alpha(var(--color-night) / 30%)`, never a second literal.
- **Type**: Syne for display (`font-display`), Instrument Sans for text (`font-sans`). Never a monospace face; numbers use tabular figures.
  - Fixed steps beside Tailwind's: `text-tiny` 12, `text-label` 13, `text-caption` 15, `text-body-lg` 17, `text-intro` 19, `text-intro-lg` 21 (px at the default root size; they are set in rem).
  - Fluid sizes, one per kind of title or lead: `text-title-page`, `text-title-case`, `text-title-hero`, `text-title-404`, `text-title-legal`, `text-title-statement`, `text-title-section` (the `title-2` utility), `text-title-figure`, `text-title-card`, `text-title-track`, `text-title-link`, `text-lead`, `text-lead-statement`, `text-lead-404`, `text-list`, `text-wordmark`.
  - Tracking: `tracking-title` (-0.02em, page titles), `tracking-hero`, `tracking-sign`, `tracking-snug`, `tracking-wordmark` and `tracking-wordmark-wide`. Leading: `leading-lead` 1.55, `leading-statement` 1.45, `leading-body` 1.6, `leading-sign` 0.92.
  - Small label: `text-sm text-muted`, sentence case.
- **Spacing**: Tailwind's scale, 0.25rem a step (`mt-6`; in a `<style>` block `--spacing(6)`). `--spacing-header` is the header's height from 768 px.
- **Widths**: `max-w-page` (90rem, the widest the content gets), `max-w-measure` (38rem, a line of text), `max-w-lead` (40rem), `max-w-statement` (44rem).
- **Radius, line, shadow**: Tailwind's `--radius-*` plus `--radius-pill`; `--hairline` (1 px: borders, rings and ticks are multiples of it); `shadow-beacon`, the glow of the car's light.
- **Breakpoints**: `2xs` 360 px and `xs` 380 px for narrow phones, then Tailwind's (`sm` 640, `md` 768, `lg` 1024), and `wide` 1104 px, from where the header's one row holds the wordmark beside the route (under it, from 768 px, the mark stands alone). In a `<style>` block: `@media (width >= theme(--breakpoint-md))`.
- **In a `<style>` block**: write `<style lang="postcss">` and start with `@reference '../../app.css';` (the path to `app.css`), which makes `--spacing()`, `--alpha()` and `theme()` work there without adding any CSS. The `lang` keeps `npm run check` from warning about an at-rule it does not know.

## The light of the stop

The page under the stage takes the light of its scene (`data-light` on the content under the stage and on the stage's bottom fade, `app.css`; never on an element the stage sits in). The header and the sky above the stage stay Mist.

| Stop | Light | Page |
|---|---|---|
| Home | early morning | Mist |
| Over mij | late morning | a shade lighter than Mist |
| Projecten (and its cases) | afternoon | a shade warmer |
| Contact | dusk | dark (`dusk`, den-800), text in Mist |

On the dark page the role tokens change (`ink`, `heading`, `muted`, `line`, `surface`), so a component that uses the roles works on both. Contrast on `den-800`: Mist 13.6:1, `den-300` 7.2:1.

## Parts

| Part | What it is | Where it comes from | How to use it |
|---|---|---|---|
| Road marking | three dashes above a section title | the centre line of the road | `class="title-2 marking"` on every section's `h2` |
| Plate | a small sign with a dark border | the road sign in the landscape | `class="plate"` for a year, a period, the name of a group. Not for running text, not for controls |
| Road | a pale line with a dashed centre and a ring per stop | the route map in the navigation | a sequence that has happened: the journey on Over mij, the steps on Home |
| Road ahead | a dashed line with a ring per item | the road not yet driven | things that lie ahead: the ambitions |
| Band | a dark strip across the whole window, with the stop's building on its lower edge | the buildings at the stops | `class="band"` with `--band-image`. **At most one per stop.** The image shows after the page has loaded |
| Panel | a block a step darker than the page | the concrete of the forecourts | `class="panel"` for reference material |
| Signpost | a pole with a dark sign per group, each as long as what it says, with a point at its far end | the direction signs along the road | `Skills.svelte`: the skills of Over mij. A sign is not a link: no arrow, no hover |
| Demo | a page of its own in a frame, in place of the cover of a case; from 1280 px with a mouse and motion on, else the cover with a link (`CaseDemo`) | the work can be tried | at most one, at the top of a case |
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
- No sideways scrolling: the band is as wide as the window, and `main` clips it. So a title that runs off the page is cut, not scrolled to: `h1` to `h3` break a word that is longer than the line (`app.css`, `RisingTitle.svelte`).
- It holds without its picture: the picture's box keeps its size and a surface of its own, on which the description can be read.
- Every control is at least 44 px high and wide, for a finger (a link inside running text is exempt). A row that is one link counts as the row. The six radio keys keep 44 px down to 320 px: under 380 px the faceplate loses padding, under 360 px the dashboard runs from edge to edge.
- `npm run check:tokens` passes: no loose value in the component.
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

- **The scene answers a click** (`src/lib/play/scene.ts`). A reaction is small and short (under a second), happens where the click was, and never during a drive. A speech bubble is `note` (Mist) with a `night` edge, the text face at 600, and pops in (it does not fade while it is read). A new landmark gets a rectangle in `HOTSPOT` and a reaction that says something about the stop.
- **Onderweg** (`Offroad.svelte`): the glovebox is a `<details>` whose summary is the lid with a handle; the radio is a display (`glass`) over six preset keys, the checked one in Gloed (a light source). Both are plain controls styled as car parts: keyboard and no-JS first, the costume second.
- **Humour**: at most one wink per screen, in the playful spots only (`CONTENT.md`, "Tone").

