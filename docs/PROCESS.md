# PROCESS.md: how this portfolio was made, and who decided what

A Dutch version is `docs/PROCES.nl.md`; change both together.

An overview of the process behind andreas-schellekens.be, written for someone who has to judge it (a teacher) and was not there. It was put together on 2026-12-03 from four sources, so every claim can be checked:

- **The three chat sessions** with Claude Code in which the site was built: "Motion en visual spike planning" (2026-11-17 to 2026-11-20), "M4 project setup" (2026-11-20 to 2026-11-25) and "Site animaties toevoegen" (2026-11-28 to 2026-12-03). Andreas's own messages are quoted as he typed them, in Dutch, typos included.
- **`DECISIONS.md`**: the log of every choice and its reason, written on the day itself (84 dated entries).
- **The git history**: 162 commits between 2026-11-17 and 2026-12-23, on `main` (until 2026-12-04 on branch `m1-motion-spike`).
- **`PERF.md`**: every measurement, with how it was measured.

What this file does not do: it adds no new facts. Where something is my reading (Claude's) and not on record, it says so.

## 1. How the work was organised

- **A written brief before any code.** `CLAUDE.md` holds the concept (a road trip by car, each page a stop), eleven hard UX rules, performance budgets, a list of open decisions that only Andreas may take (section 12) and milestones with exit criteria (section 11). The first commit is that brief (`49fba17`).
- **The first session started without code.** Andreas's first instruction: "Werk in plan mode en schrijf geen code", asking for a plan, a list of what he had to supply, and everything in the brief that did not match the current documentation of SvelteKit, Svelte 5, Tailwind v4 and the View Transitions API, with a source per point. He closed it with "Beslis niets uit sectie 12 zelf." The outcome is `docs/PLAN.md` and the research entry of 2026-11-17 in `DECISIONS.md`.
- **Risk first.** The milestones put the uncertain parts in front: first a motion spike with flat placeholder art (does a car that drives between real pages work at all), then a visual spike (does a rendered landscape with a car look right), and only then the site itself.
- **Variants before a visual choice.** For a visual choice two or three real variants were built and shown side by side on phone and desktop, with a recommendation; Andreas picked. Section 3 lists all of them, with the images that are kept in `docs/variants/`.
- **Measure, then decide.** Budgets are in `CLAUDE.md` section 9. Features that failed a measurement were removed again (section 5).
- **Division of roles.** Andreas set the concept, took every choice in section 3 and 4, supplied the content and tested on his own phone and laptop. Claude Code wrote the code, built the Blender scenes through scripts, ran the tests and measurements, and wrote the logs. Andreas approved each step before the next ("Ja, start M3", "Ja, sluit M3 af", "Commit en deploy").

## 2. Timeline

| Date | What happened | Evidence |
| --- | --- | --- |
| 2026-11-17 | Plan and research without code. Motion spike: a persistent stage that drives between real URLs, interruptible. Visual spike: a Blender scene with a debadged Volvo V60. Colour "Den", type, presentation C. Milestones 1 and 2 closed | `docs/PLAN.md`; commits `49fba17` to `2a8e53c` (16 that day) |
| 2026-11-18 | The car has to roll, not slide: wheels, suspension, motion blur. A calmer ride. Start of a rendered U-turn | `e2a0529`, `7275634`, `933af8c` |
| 2026-11-19 | The U-turn approved; landscape with fog and Kempen landmarks; depth while driving; approved on his phone. Milestone 3 starts: content from Markdown with a schema, English, SEO | `018e3bd`, `a7af848`, `9f87ab1`, `833e904`, `279add1` |
| 2026-11-20 | Route map variants; the first Lighthouse run finds LCP over budget; a static poster as first paint brings it under. Milestone 3 closed. Milestone 4 starts: art per stop, the Topobinder station | `fa8901f`, `f91ddbe`, `e434085`, `1eb5f25`, `3dc26cf` |
| 2026-11-21 | Light study for a day from morning to dusk; own art for Contact and Over mij; landmarks; the case model; a review by a separate session; Projecten per kind | 24 commits, `dd74b6b` to `5d620e0` |
| 2026-11-22 | Route strip; copy taken over from the old site; real roles and tech from Andreas; unslop pass over copy and design; a design system from three looks; the A logo; haze built and removed | 18 commits, `c419d4b` to `b1408a8` |
| 2026-11-23 to 24 | A 404 page; the Schellekens Digital case; hunting long frames in the drive with a bisect | `5ffefd9`, `3be33bc`, `a6e694a` |
| 2026-11-25 | Live on andreas-schellekens.be (Cloudflare), old addresses redirected | `bfc2363`, `2151e11` |
| 2026-11-28 | "Nog een beetje bland": GSAP and looser motion rules, motion on every page, deployed | `85fb683`, `dddf781` |
| 2026-11-29 | Andreas asks whether Three.js would not have been better. Answer and outcome in section 4 | chat 3 |
| 2026-12-03 | Footer and privacy page; a bug he found on the live site fixed; a clickable scene and "Onderweg"; `CONTENT.md`, `docs/VARIANTS.md`, this file | `92db3c8`, `2dbd3fa`, `bd51675`, `c3a2452` |
| 2026-12-10 | The site checked against the minimum requirements of the school assignment: every click zone to 44 px, every loose value in the components to a token in one block, a script that guards it; `CONTENT.md` got the sitemap and its reasons, `AGENTS.md` says where tokens and components are; a design report drafted for him | `DECISIONS.md` 2026-12-10, `docs/ONTWERPVERSLAG.nl.md` |
| 2026-12-23 | Finishing round on his word ("Alle stappen zijn goed begin maar"): his work on Home in three looks, the credit for the car's model, pictures for shared links, the Topobinder story from his own answers, a case about this site. Live the same evening | the commits from `4f3cccb`, `DECISIONS.md` 2026-12-23 |
| 2026-12-24 | The site and the repository laid beside the school assignment, at his request. Pictures of the renders in `docs/renders/`; long titles, missing pictures and the legibility of the 404 fixed; the design report extended. What the git history holds was checked before anything becomes public | `DECISIONS.md` 2026-12-24, `docs/renders/README.md` |
| 2026-12-25 | The Modelmonitor case: his own 3D monitor for AI models, with a demo to play with. Text and demo came from the project itself. Before it went live: the font inside the file instead of at Google, a start that shows something at once, and no day or hour of use on the screen or in the code |

## 3. Choices made from variants

Each row: what was compared, what Andreas answered, and where the image is. The reasons are in `DECISIONS.md` under the date.

| Date | Choice | Variants shown | His answer | Image |
| --- | --- | --- | --- | --- |
| 2026-11-17 | Car | Free, real car models (he asked for "een sation wagon/break een sedan of coupe zou ook nog kunnen, een gratis echt model") | "1 · Volvo V60" | license in `ASSETS.md` |
| 2026-11-17 | Hue of the whole site | Three grades on the real render with real UI on top: mist, den, mos | "ik vind dat groen wel iets hebben", then "Den" | `variants/hue/hue-grades-den-mist-mos.webp` |
| 2026-11-17 | Text face, beside Syne for display | Proposed with the colours he asked for ("kan je me even een kleuren en fonts meegeven") | "Instrument sans" | `DECISIONS.md` 2026-11-17 |
| 2026-11-17 | Where the landscape sits on the page | A a window, B a seamless band, C full screen on Home | "Ontwerp C is prachtig, hier gaan we mee verder" | `variants/presentation/` |
| 2026-11-18 | Speed of the drive | Presets a, b, c | "Ja de standaard is goed" (b, arrival in about 2.4 s) | `PERF.md` 2026-11-18 |
| 2026-11-18 | Driving back | A mirrored car, always driving right, or a rendered turn | "Echte keerbeweging" | commit `018e3bd` |
| 2026-11-19 | Dressing the landscape | The scene as it was, with fog, with Kempen landmarks, with both | "Mist + Kempen" | `variants/landscape/landscape-variants.webp` |
| 2026-11-20 | Route map in the navigation | Three, behind `?map=a\|b\|c` | "c, kronkelweg" | commit `28422a6` |
| 2026-11-20 | The Topobinder landmark at Projecten | a a workshop, b a filling station, c a railway halt | "B is een goede optie ja" | `variants/station/station-a-b-c-desktop.webp` |
| 2026-11-21 | Dusk at Contact | Three ways to make dusk inside one hue | "c, accentgloed" | `variants/light/dusk-a-b-c-desktop.webp` |
| 2026-11-21 | A long project list | Three layouts on sample data | "c, per soort" | `variants/project-list/project-list-a-b-c-1440.webp` |
| 2026-11-22 | Route strip after scrolling | a a bar, b a bar with a strip of the landscape, c a floating pill | "c telefoon, a desktop" | `variants/route-strip/` |
| 2026-11-22 | Design system on top of the render | Looks a, b, c behind `?look=a\|b\|c` | "Ik vind C wel erg leuk" | `variants/design-looks/` |
| 2026-11-28 | More motion | Three options, from CSS only to GSAP with looser rules | "zet gsap er maar in C dus" | `DECISIONS.md` 2026-11-28 |
| 2026-12-03 | Look of "Onderweg" | a a dark dashboard, b light cards | "variant a is goed maar houd ook variant b bij" | `variants/onderweg/` |
| 2026-12-03 | The radio of "Onderweg" as a real car radio | c a head unit, d a tuner, e a screen | "Combinatie van c en d dus het knopje van de eerste en de lijntjes van de tweede" | `variants/onderweg-radio/` |
| 2026-12-03 | What lies in the glovebox | things drawn in line, polaroids of his photos, a mix | "de mix lijkt me erg leuk zoals een foto van men echte pc" | `variants/onderweg-glovebox/` |
| 2026-12-04 | The 404 page | the words beside a framed render, the render as the whole screen | "de 404 zou gaver zijn dat de render echt full screen is voor een 404 kunnen wel iets gewaagder doen" | `variants/notfound/` |
| 2026-12-04 | The screen on Projecten | a monitor rendered for it, his own desk photo with the screen cut out | "De gerenderde monitor is erg nice doe die maar" | `variants/showcase/` |
| 2026-12-11 | The skills on Over mij, after he found the list "saai geworden" | a a signpost with a sign per group, b every skill a number plate, c a large index in the display face | "a wil ik" | `variants/skills/sheet-1440.png` |
| 2026-12-23 | His work on Home, a new section | a billboards along the road, b an index of names, c a dark band with a row that is pushed sideways | "Ik wil c" | `variants/home-work/sheet-1440.png` |
| 2026-12-24 | Cards of his own in the glovebox, in place of three Pokémon cards without a licence | a the site's own renders, b a drawn beetle in three stages, c card backs with the route | "Neem de renders" (a) | `variants/glovebox-cards/sheet-1440.webp` |

Three times, my recommendation and his choice differed. For the design system I read look b as the system and c's band as "the next template" if used everywhere (`DECISIONS.md`, 2026-11-22). He chose c, and c was built. For his work on Home I recommended a, the billboards (`DECISIONS.md`, 2026-12-23). He chose c there too: a was too busy for him, and the site needed calm. For the cards in the glovebox I recommended b (`DECISIONS.md`, 2026-12-24). He chose a: he liked the renders more, and they fit the site.

## 4. Choices and corrections that came from Andreas himself

These were not picks from a menu: he saw something, said what was wrong or what he wanted, and the site changed.

- **The concept.** The car and the road trip are his idea ("de auto is al een idee van mij", 2026-12-03). The reason for a car is in the brief: his clients are garages and transport companies.
- **No flat illustrations.** On the first design sketches: "Want zo svgs is wel echt niet wat ik bedoelde?" (2026-11-17). The site went the photoreal route with Blender renders.
- **Three colours, no monospace.** "ik ben wel een fan van het 3 kleuren idee main,secondary en accent. Ook vind ik mono geen mooi font en wil ik niet dat het aan bod komt" (2026-11-17). Result: Den, Mist and Gloed; the rule "never a monospace font" in `CLAUDE.md` section 4.
- **Desktop counts as much as phone.** "het is voor mij heel belangrijk dat dit er ook gewoon echt goed uitziet op desktop noteer dit ook in claude.md" (2026-11-17). Result: hard UX rule 11, and every check at 1440 and 1920 px as well as 360 and 390.
- **A seamless landscape.** "nu ziet het idee van de render eruit als een soort van venster alleen had ik graag een nadlooze site/overgang gehad" (2026-11-17). This produced variants B and C.
- **The car must drive, not slide.** "de auto rijdt nu niet hij schuift verder dat is wel niet wat ik wil hebben. Ten tweede de auto flipt ineenkeer als je terug begint te rijden" (2026-11-17). Result: rolling wheels, suspension and a rendered U-turn of 24 frames per side.
- **A calm ride.** "nu gaat ie wel best snel ik heb liever een rustige ritje en niet snel snel" (2026-11-18). The arrival time went from 1.0 to 1.5 s to about 2.4 s; `CLAUDE.md` section 3 was changed.
- **The landmarks.** "over mij een huis met werkplaats en dan een soort van kantoor war je ongeveer iemand ik kan zien werken, en contact een verlichte telefooncel" and then "voor dat huis is een silhouet in de raam al genoeg moet niks van persoon gemodeleerd worden" (2026-11-21).
- **Navigation that is clearer.** "ook wil ik die rij naar projecten weg, en gewoon start met rijden ofzo dat je naar de volgende stop gaat, de knop zal er dan altijd zijn dit is wat duidelijker" (2026-11-21). Result: one button per stop that drives on.
- **The facts about his work.** Roles, technology and which project is school, own or client work come from him (2026-11-22, two long messages), as does the correction "binderbase bestaat niet meer, dit is voortaan topobinder.com" (2026-11-20). Where he gave nothing, the site shows nothing: Topobinder has no metric, and placeholders fail the launch check (`npm run check:launch`).
- **Against AI-sounding text and design.** He ran an unslop pass over the copy himself and asked the same for the design: "Kan je ook unslop doen over het design zoals eyebrows onnodige italicized, onnodige opsommingen" (2026-11-22). Result: commits `dd2d3e4` and `388de47`.
- **A logo.** "een logo maken dat ook als favicon gebruikt kan worden gebaseerd op het schellekensdigital logo maar dan met dit kleurenthema en geen S maar een A" (2026-11-22).
- **The car turns at Home.** "als je terugrijdt naar het begin wil ik dat de auto automatisch omkeert als je daar aankomt, want je kan niet links naar home rijden" (2026-11-22).
- **More motion, knowing the cost.** "Ik vind de huidige site nog een beetje bland" (2026-11-28). He was shown what it would cost and decided: "het mag langer duren, van mij mag gsap er gerust bij het budget mag groter zolang de site niet ultra traag wordt". Two rules in `CLAUDE.md` were loosened on his word; two stayed (no scroll hijacking, nothing new moves in the scene during a drive).
- **Three.js, asked and not done.** "had three.js eigenlijk niet beter en spectaculairder geweest" (2026-11-29). The answer given in the chat: more spectacular, not better for this site. A real-time landscape on a phone loses the rendered look, the library alone is larger than the whole site's first load, and the drive would have to be rebuilt. 3D stays an optional experiment at one stop (Tier 2 in `CLAUDE.md` section 5). Nothing was built, and the project has no Three.js dependency. Whether Tier 2 comes is still his open decision.
- **A bug found by using the live site.** "jowww wat is hier aan de hand op de live site", with a screenshot of a block hanging 48 px too low (2026-12-03). The cause was found (positions measured during a slide), fixed, covered by a test and deployed the same day (`2dbd3fa`).
- **Personality, with a limit.** He chose a clickable scene, personal corners and hidden jokes, no sound and not driving the car yourself, and set the tone: "Er mag wel een beetje humor aan de pas maar niet overdrijven" (2026-12-03).

## 5. Things that were built and removed, or considered and dropped

The full list is at the end of `DECISIONS.md` ("Details considered and rejected"). The ones that say most about the process:

- **Drifting haze over the landscape** (2026-11-22): built, measured in two A/B batches, found to add 2 to 8 long frames per 10 drives, removed the same day (`4999ecc` in, `82a394a` out).
- **The View Transitions API for the drive** (2026-11-17): dropped after reading the specification, because a page does not respond to input during a transition and the drive must be interruptible at any frame.
- **A mirrored car when driving back**: the sunlight would be on the wrong side; replaced by a rendered turn.
- **Decorative template habits** (2026-11-22): uppercase labels above headings, numbers on things without an order, rows of three equal cards.
- **A turn on the spot after five quick clicks** (2026-12-03): dropped by me, because it touches the drive logic for a joke.
- **An embedded music player in the radio** (2026-12-03): it would add another party, against what the privacy page says.

## 6. How it was checked

- **Automated tests**: 82 unit tests (`npx vitest --run`) and 92 browser tests with Playwright (`npm run test:e2e`), among them: every page renders its heading without JavaScript, a drive can be interrupted, reduced motion switches it off.
- **Performance, measured and logged** in `PERF.md`. On the live site on 2026-11-25: LCP 1.88 to 2.15 s (budget 2.5 s), Lighthouse Performance 99 to 100, Accessibility, Best Practices and SEO 100.
- **A review by a separate session** (2026-11-21): a second, read-only session reviewed the stage code and reported eleven findings; `DECISIONS.md` lists what happened to each.
- **By Andreas himself, on his own devices**: "Ziet en werkt heel goed op gsm" (2026-11-19), "op mijn S26 voelt het qua performance ook goed" (2026-11-18), and the bug report of 2026-12-03.
- **Honest about what is not done.** Still open, as recorded in `CLAUDE.md` section 13: a screen reader pass, drive measurements on a mid-range Android phone (he has none: "ik heb geen mid range android", 2026-11-22), drive frames over budget on a throttled CPU, the first JavaScript at 71.1 KB against a budget of 70 since "Onderweg", and Lighthouse not re-run after the work of 2026-12-03.

## 7. Where the evidence is

| What | Where |
| --- | --- |
| The brief, the rules and the current status | `CLAUDE.md` (and `AGENTS.md`, its short version: where the tokens and the components are) |
| Every choice with its reason, per date | `DECISIONS.md` |
| The variants and their images | `docs/VARIANTS.md`, `docs/variants/` |
| What the site says and what is still to come | `CONTENT.md` |
| Measurements | `PERF.md` |
| Every image, model and font with its source and license | `ASSETS.md` |
| The first plan and the reference sites | `docs/PLAN.md`, `docs/REFERENCES.md` |
| The design system | `docs/DESIGN-SYSTEM.md` |
| The work itself, step by step | `git log` |

Not in the repository: the Blender scenes (about 380 MB each) and the full-size comparison renders stay on Andreas's laptop; the chat sessions themselves are stored by Claude Code on that laptop and can be exported.
