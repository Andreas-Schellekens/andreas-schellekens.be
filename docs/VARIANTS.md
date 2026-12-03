# Variants: every variant that was tried, also the ones not chosen

Andreas hands this project in as an assignment (2026-12-03), so the variants he was shown stay on record: what was compared, what he picked and why. A variant that was not chosen is not deleted. Add an entry in the same commit that builds or shows variants; screenshots that belong to an entry go in `docs/variants/<topic>/` (the `captures/` folder is not in git).

Variants from before this file (2026-12-03) were added afterwards from `DECISIONS.md`; their comparison sheets were converted from the full-size files on Andreas's laptop on 2026-12-03 (WebP, at most 1800 px wide). Where no image is listed, none was kept. How the choices fit in the whole process: `docs/PROCESS.md`.

| Date | What | Variants | Chosen | Where the others live |
| --- | --- | --- | --- | --- |
| 2026-12-03 | The look of "Onderweg" on Over mij | a: a dark dashboard (den-900 panel, glovebox closed). b: light cards on the page, glovebox open | a (Andreas: "variant a is goed maar houd ook variant b bij") | Both stay in `src/lib/components/Offroad.svelte`; `look: b` in `offroad` of `about.md` shows b. Screenshots with sample content: `docs/variants/onderweg/offroad-{a,b}-{390,1440}.png` |
| 2026-11-22 | Design system on top of the render | a: the page takes the light of the stop. b: a, plus a road marking and road signs. c: b, plus material from the scene (a dark band with the stop's building) | c ("Ik vind C wel erg leuk") | Behind `?look=a\|b\|c` in commit `dcb6308`. `docs/variants/design-looks/` |
| 2026-11-22 | Route strip after scrolling | a: a bar across the top. b: a bar with a strip of the landscape. c: a floating pill | c on phones, a on desktop ("c telefoon, a desktop") | Behind `?strip=a\|b\|c` in commit `96fa83f`. `docs/variants/route-strip/` |
| 2026-11-21 | A long project list on Projecten | Three layouts on sample data | c, one section per kind ("c, per soort") | Commit `3e9709f`. `docs/variants/project-list/` |
| 2026-11-21 | Landmarks at Over mij and Contact, first pass | His own idea, shown as a rough pass | Phone box approved; the office gets a flat silhouette, no modelled person | `docs/variants/landmarks/` |
| 2026-11-21 | Dusk at Contact, and the light of the day across the four stops | Three ways to make dusk within one hue | c ("c, accentgloed") | `docs/variants/light/` |
| 2026-11-20 | The Topobinder landmark at Projecten (then still called Binderbase) | a: a workshop. b: a filling station. c: a railway halt | b ("B is een goede optie ja") | `VARIANT=a\|b\|c` in `art/scripts/station.py`, commit `ef3f177`. `docs/variants/station/` |
| 2026-11-20 | Route map in the navigation | Three, behind `?map=a\|b\|c` | c, the winding road ("c, kronkelweg") | Commit `28422a6`. No image kept |
| 2026-11-19 | Dressing the landscape | As it was, with fog, with Kempen landmarks, with both | Both ("Mist + Kempen") | `docs/variants/landscape/` |
| 2026-11-18 | Driving back to an earlier stop | A mirrored car, always driving right, a rendered turn | The rendered turn ("Echte keerbeweging") | `?dir=turn\|forward` still works (`src/lib/stage/variants.ts`). No image kept |
| 2026-11-18 | Speed of the drive | Presets a, b, c | b ("Ja de standaard is goed") | `?drive=a\|b\|c` still works. Numbers in `PERF.md` |
| 2026-11-17 | Where the landscape sits on the page | A: a window. B: a seamless band. C: full screen on Home | C on Home, B on the other stops ("Ontwerp C is prachtig") | The scripts are in commit `66e8cd9`. `docs/variants/presentation/` |
| 2026-11-17 | Hue of the whole site | Three grades on the real render with real UI: mist, den, mos | den | `docs/variants/hue/` |
