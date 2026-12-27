# Decisions

Log of choices and why. Newest first. Each research entry lists its sources so the next session does not redo the work.

## 2026-12-25: The design report as a PDF in the house style (Andreas)

The assignment takes the report as Markdown or PDF; he asked for a PDF in the house style. The Markdown stays the source and the words are the same. He read it on 2026-12-26 and found it good, except for his own chat messages quoted in it: those are now said in plain, tidy Dutch, because it has to stay professional. The same day the quotes went from `docs/PROCESS.md` and `docs/PROCES.nl.md`, which the report points to. Do not quote him word for word in any of the three; this log and `docs/VARIANTS.md` keep his words.

Also on 2026-12-26: the documents for the assignment say "a client of Schellekens Digital", not which trade his clients are in ("niet te specifiek [...] want het gaat hier niet om dat bedrijf"). The reason for the car in the report was that trade; it now says what the car does: it ties the four stops together. `CLAUDE.md` sections 1 and 2 and this log say it the same way, at his word. On 2026-12-27 the sample projects behind `/nl/projecten?list=sample` went too (`src/lib/spike/sampleProjects.ts` and its switch): two of them named such a trade, and the real projects have taken their place. He confirmed that Fieldcast is from 2026 and that spuddy.be and Hyperdrive Festival are school work, and the list of open points in `CONTENT.md`, which named things long done, became a short list of what can still be added.

- **The four questions are the four stops**: each opens with the scene of its hour, from morning to dusk, and the route in the foot of a page says where you are. The colours and faces are read from the `@theme` block, so the report cannot drift from the site.
- **Printed by Chromium** (Playwright, already here), no new library. The script fills the pages itself: a title stays with its text, a picture with the line that announces it, and it stops with an error when a block would be lost or is too tall.
- **Sheets with variants above each other are cut apart**, so the variants stand side by side, as the assignment asks. The hue sheet shows only its desktop half; the whole sheet is in `docs/variants/hue/`.

## 2026-12-25: The Modelmonitor case, with a demo in a frame (Andreas)

Asked for by another session of his, which built the monitor and handed over the text, the demo and its picture. He looked at it locally and said it may go live.

- **A case can have a `demo`** (`schema.ts`, `CaseDemo.svelte`): a page of its own under `static/`, in an iframe in place of the cover, so its styles and scripts stay apart. The cover stands in for it, with a link, where the frame would be a nuisance or cannot work.
- **The frame shows from 1280 px, not from 1000** as in the code that came with it: in a window of 1024 and 1100 px the gauges lay over the 3D picture. Also only with a mouse (a finger on it turns the demo instead of scrolling the page), with JS and with motion on.
- **It is fetched when it comes into view**, by an observer and not `loading="lazy"`: a browser fetches a lazy frame more than a screen early, which here is with the first view and during the drive that leads to the page. Scrolling past it costs nothing measurable beside the case about this site (`PERF.md`).
- **The text is taken over as it is.** The template asks for a problem and an approach: his first paragraph and the one about the prototypes are those, so the heading "Van drie ontwerpen naar één" became "Mijn aanpak"; the list "Gemaakt met" is the case's `tech`.
- **Not on the screen of Projecten**: that shows sites that scroll past, and it is full at six. It is the one featured card under it.
- **A second export the same morning** (at Andreas's word, asked of the session that makes the demo; no model was run for it). The first one loaded its font from Google, while the privacy page and the report say nothing comes from another party: the font is now inside the file, and a smoke test fails when the demo asks for anything outside. The recording now starts 44 seconds later, five seconds before the model writes instead of 49; compared with the first export, every measurement and request is the same. Dragging no longer selects the text of the gauges.
- **No day or hour of use in the demo** (Andreas: he let it be censored before it went live). A third export: times count from the start of the recording, older requests keep only their order, and the lists, charts and picture show no day or hour. The date of the recording itself stays. Speeds, counts and measurements are the same as before; a smoke test fails when a later export holds a real time.
- **The privacy page names what the demo keeps** in the browser: the period on view and the sound.

## 2026-12-24: Why these colours, this type, this space, and why look c on Home (Andreas)

His own reasons, asked for the report. Use them when something new is designed.

- **The green**: "het idee was eigenlijk voor een sereen gevoel te gaan [...] het ging om een mistige herfstwandeling in een naaldbomenbos".
- **Space**: "ik vond dat gunstige witruimte professionaliteit en rust uitstraalde".
- **No monospace**: "ik vind dit niet mooi en dit zie je overal toch al het was om uit te blinken".
- **Look c for the work on Home, not a**: "ik vond A te druk er was echt al heel wat op de site, c was een stuk rustiger en dat had de site nodig naar mijn mening".
- **The renders on the cards, not the beetle**: "ik vond de renders leuker paste echt bij de site en we hadden die toch al".

## 2026-12-24: No contact form; the test with people is done (Andreas)

- "contact formulier niet". Contact keeps the mail address, LinkedIn and GitHub. The privacy page already says there is no form. Claude had noted that a form would show an error state better than anything on the site does; do not propose it again.
- "testen is al gebeurd en dat was in orde ik heb dit in de les gedaan een goede feedback van mede studenten gekregen". Asked what came out of it, he wrote: "ik heb de skills pagina anagepast want die was nog rommelig, en heb het naar de wegwijzers, ze vroegen ook of de radio liedjes kon spelen maar dit is niet het geval copyright enzo". Both points are in the report, without names.
- Rejected: a line under the radio that says it makes no sound ("ne die zin hoeft niet"). The radio stays as it is.

## 2026-12-24: Cards of his own in the glovebox (Andreas)

- The three Pokémon card scans had no licence, and the school assignment asks to check every picture that is not one's own. Claude proposed cards made for this site; he asked for variants ("Teken varianten"). Three looks, drawn by one script (`art/scripts/cards.mjs`) and shown in the real glovebox on desktop and phone (`docs/VARIANTS.md`): a, the site's own renders; b, a drawn beetle in three stages (Bug, Feature, Legacy); c, card backs with contour lines and the route. Claude recommended b. **He picked a ("Neem de renders").**
- At the width of a thumb the two dark pictures were hard to read: they are a little lighter on the cards than in the scene, and the phone box is cut closer.
- The names on the cards (404, Topobinder, Contact) are the same in both languages, so one set of files serves both pages. The caption is now "Kaarten: Ik verzamel Pokémonkaarten. Daar komt Topobinder vandaan.": the fact is his, a heading "Pokémonkaarten" over other cards would be untrue.
- New file names, so no browser keeps the old pictures. The pictures of this site in its own case that showed the old cards or the old 404 were taken again (`scripts/export-self.mjs`).
- Still there: card pictures in the screenshots of Topobinder, which show his own app (`ASSETS.md`), and the old scans in the git history.

## 2026-12-24: The site and the repository beside the school assignment, before handing in (Andreas)

He gave the assignment (7 pages) and asked to check that everything for it is in order: "de repo bv die gaan we denk ik even public moeten zetten de renders staan daar niet maar daar dienen we fotos van in".

- **A public repository of its own** ("Maak de openbare repo"): `Andreas-Schellekens/andreas-schellekens.be`, with `main` only. The repository used until now stays private as the archive, because a public one shows every branch with its whole history, and the old site's branch was never meant for that. Every version of every file on `main` was searched for keys, tokens and contact details first. The working notes about his CV left `CLAUDE.md` for `cv/NOTES.md`, outside git, and were taken out of the few commits that held them, so the commits from 2026-12-23 on have another hash there than in the archive.
- **Pictures of the renders** are in `docs/renders/` with a page that explains how a stop is built: the four stops, the layers of one, the scene from above in Blender, the U-turn, the 404, the monitor, the controller. `art/scripts/previews.mjs` makes them (under 1 MB together), `overview.py` the view from above. Workbench with object colours crashes Blender 5.2 on this scene; with material colours it renders in a second.
- **The 404 could not be read on small screens, and is fixed** (`NotFound.svelte`). Its words stand on a photo, so no tool that reads colours measured them. Measured now from the pixels behind the words, at twelve sizes: on the live site the white title was at 1.1:1 on the pale mist at 200 % zoom and on a phone on its side, 2.0:1 at 320x640; the wordmark 2.4 to 3.4:1 on wide screens, and 1.2:1 everywhere below 1024 px when the photo does not come. The scrim was tied to the height of the screen, not to the words.
  - Upright it now hangs on the words and grows with them; on its side it comes from the left at every width, denser under the wordmark. Without the photo the page is sky above and night below. All text passes AA at the twelve sizes, with and without the photo (lowest: the title at 1024x768, 4.5:1 where 3:1 is asked).
  - At 390x844 it looks as it did; on wide screens the left side is a little darker. Four smoke tests measure the same way; on the old page all four fail.
- **Two edge cases failed, and are fixed.** Asked for by the assignment (long titles, missing pictures, long content, 200 % zoom), tested on the live site at 320 px, at 200 % zoom and at 1440 px.
  - A word longer than the line ran off the page in every title, and because `main` clips what sticks out it could not even be scrolled to. `h1` to `h3` have `overflow-wrap: anywhere` (not `break-word`: that one does not count for the width a grid gives a column, and the text under the monitor grew with the word). The letters of the main heading (`RisingTitle`) may break inside a word when the word is longer than a whole line.
  - A picture that does not come left an empty place on Home, and on the monitor its description was dark on black. The tile has a surface of its own now, the description on the screen is light.
  - With today's text nothing moved: every heading, paragraph, link and picture on seven pages stands at the same place as on the live site at 320, 390 and 1440 px. Five smoke tests keep both.
- **The interactive element** of the assignment is the screen on Projecten; its states are written down in `CONTENT.md`. A contact form would show an error state better than anything on the site does now, but how Contact works is his decision (`CLAUDE.md`, section 12), so it was not built.
- **The report** has the reasons for type, colour and space, look c for Home (against Claude's advice), the skills, the two faults he found himself on 2026-12-11, and the two edge cases. Still his: his own words, the test with one or two people.
- **Checked and in order** on the live site, eight pages: no sideways scroll at 320 px, 200 % zoom and 1440 px, one `h1` per page, every picture with an `alt`, every control 44 px, contrast of text on plain surfaces, a visible focus and a logical order with the Tab key on Home.

## 2026-12-23: Finishing round: the work on Home, the credit, share pictures, a case about this site (Andreas)

He asked to spice the site up a little and get it ready for the final upload; from the audit he approved the whole plan: "topobinder: traag door een slechte api, moeilijkste de data, trots de price refresh case over de site mag zeker, klanten ja de site is openbaar de monitor blijft dat ding is kei cool. Alle stappen zijn goed begin maar".

- **Home shows what he built** (`HomeWork.svelte`, between the landscape and "Hoe ik werk"). Until now Home showed no work, while a visitor has to understand within 30 seconds what he builds. Topobinder, Schellekens Digital and Skolio, from the `work` block in `home.md`, so it needs no list of projects in Home's scripts. Three looks were shown: billboards along the road, an index of names, a dark band pushed sideways (`docs/VARIANTS.md`). Claude recommended a. **He picked c ("Ik wil c")**; the other two left the code, their source and pictures are in `docs/variants/home-work/`.
  - Three equal cards were avoided on purpose (`docs/DESIGN-SYSTEM.md` rejects them). The band is the one band Home may have.
  - The row is an ordinary scroller, no script moves it: a finger, a trackpad, a thin scrollbar in the band's colours (without it a mouse had no way to the third project on a wide screen), or the Tab key. On Tab the whole tile is brought into view, not the name alone; a smoke test found that at 1440 px the name already showed while its picture was cut off.
- **The credit for the car** stands in the footer of every page (`CAR_CREDIT` in `site.ts`): the licence of the Volvo model (CC BY 4.0) asks for it on the site, `ASSETS.md` said so, and it was nowhere on the site. The licence also asks to say that the model was changed.
  - **Moved to the privacy page the same day**, at his question ("kan dit in de privacy pagina? [...] of mag dat niet?"). It may: section 3(a)(2) of the licence (https://creativecommons.org/licenses/by/4.0/legalcode.en) allows any reasonable manner and names a link to a page that holds the credit as an example. It is the section Credits of `privacy.md` now, and the footer's link on every page says "Privacy, cookies en credits", so that the credit can be found. Keep both. `CAR_CREDIT` left `site.ts`. Committed, pushed and deployed on his word ("Zet maar live"), Cloudflare version `2f1e670a`; Lighthouse not run again (two lines of text moved).
  - `export-self.mjs` waits until every picture is decoded: it had caught the 404 without its photo once.
- **A picture for a shared link** (`og:image`): the stops had none. Per stop the scene itself with his name in the sky (`scripts/export-share.mjs`, 1200x630 JPEG, because link previews do not read AVIF); per case its own cover, cut while the site is built (`routes/share/cases/[slug].jpg`), so a new case still needs a content file only.
- **Topobinder** got the story from his own words (slow through a bad API, the data was the hardest, proud of the price refresh), filled in with what topobinder.com says about its sources, and three numbers with a source. "Razendsnel" now has a number beside it: the server answers in 30 to 40 ms. The page itself scored 93 to 97 for performance with an LCP of 2.6 to 2.9 s on Lighthouse's simulated phone (three runs), so it is the server that is fast, not every phone.
- **A case about this site** (`roadtrip.md`, the sixth tab on the screen, which holds six at most: `MOST` in `Showcase.svelte`). It says plainly that Claude Code wrote the code and what was his. Its pictures come from the built site (`scripts/export-self.mjs`): run it again when Home changes. Wording by Claude, for him to read. Its numbers were measured again on the live site that evening.
- **The journey on Over mij** has four stops: "Voor 2024, Nieuwsgierigheid eerst" stood before "2018 tot 2024" while it covers the same years. Its sentence moved into the stop of 2024, in his own words.
- **His photo on a phone** left a dark strip of 46 px beside it. It now fills the dashboard as a square, and stands beside the radio from 640 px instead of 768.
- **The route bar on a tablet**: between 768 and 1104 px the wordmark ran into "Home" (an older fault, seen while looking at the band). It is the mark alone there now, as in the header.
- **A missing script was remembered for a year; now an hour.** Clicking through the live site right after a deploy, four new script files answered 404; about two minutes later all 52 answered 200, so it was the new version still spreading over Cloudflare. `static/_headers` gave everything under `/_app/immutable/` a year of `immutable`, and Cloudflare sends that header with a 404 too (there is no rule per status), so a browser that visited in that minute could keep the 404. The page still read, because it works without JavaScript, but the motion could be missing.
  - He agreed to a shorter time ("Inkorten en live zetten"): `max-age=3600`. After that hour the browser asks again and gets a 304 without content when nothing changed, so a returning visitor pays a round trip, not a download. The scenes (`/stage/*`) keep their year: their files hardly ever change. If a scene is exported again, the same can happen to it.
  - Tested on `wrangler dev` first, then deployed as version `ef4b58d1`; there every file answered 200 within three seconds. Still wise: click through the site after a deploy.
- **Client work: still open.** He said yes to showing clients, but no client is named in the project or on schellekensdigital.be. Nothing was filled in.
- Checked: types, tokens, the launch check, 82 unit tests, 83 smoke tests (four new), and by eye at 360, 390, 768, 1440 and 1920. First JS on Home 73.7 KB (was 72.7). **Committed, pushed and deployed the same evening** at his word ("Zet maar live je mag commit push en deploy"), Cloudflare version `842284bb`; the numbers are in `PERF.md`. **Not measured**: drive frames (the laptop was on battery with Firefox, Discord and Steam open; nothing in `src/lib/stage/` changed this round); Safari, Firefox, a real phone, a screen reader.

## 2026-12-11: The motion toggle, the screen on Projecten, the header on tablets, three looks for the skills (Andreas)

He wrote: "de beweging aan uit knop werkt niet meer, ook de skills moeten anders dit is saai geworden en past niet meer bij de site, als je op de projecten pagina komt staan ze eigenlijk verstopt het is niet duidelijk dat ze er zijn en onder de monitor minder duidelijk dat je kan wisselen [...] en als je van project wisselt gaat je view ineens omhoog naar de pagina wat niet nice is". Committed and deployed on 2026-12-11 on his word ("Commit en deploy"), Cloudflare version `ba22e677`; the numbers are in `PERF.md`. Pushed that day on his word.

- **The motion toggle** changed its label, `data-motion` and the stored choice, but the car kept driving until a reload. Cause: the effect in `Stage.svelte` read `stageState.motion` only behind `controller?.`, and the controller does not exist when the effect first runs, so Svelte never tracked the value and the effect never ran again. It reads the value first now. Not from the token work: the effect is from November. A smoke test turns motion off without a reload and counts the frames of the next click.
- **The jump when changing project**: the radio inputs stood at the top of the section; a click on a tab focuses its input and the browser scrolls a focused input into view (990 to 367 px at 1440). Each input is inside its own tab now. The tabs are a `fieldset` with a legend and no longer hidden from a screen reader behind a second set of names.
- **That there are five projects, and that they change**: a line above the monitor ("Op het scherm: 5 projecten, kies er een"), the tabs above the monitor so their names are in the first view on a phone and on a desktop, and under the monitor two arrows and a count ("3 / 5") beside the project's name. The arrows are buttons that check the neighbouring input without focusing it; they need script and are hidden without it (the tabs work without). `?tabs=below` shows the tabs under the monitor as before, to compare; the choice is his (`docs/VARIANTS.md`).
- **The header between 768 and 1095 px** was wider than the window: Contact, the language link and the motion toggle stood off the screen, reachable only by scrolling sideways (279 px at 768, 23 px at 1024). It was so before the token work (the language link's 44 px added 16 px to it). Found while measuring the skills. Between 768 px and a new breakpoint `wide` (1104 px) the wordmark is the mark alone (the name stays for a screen reader), the route is 26 rem wide and the row's gap is smaller. Rejected: the phone's two rows up to 1104 px (a laptop of 1024 px would get the phone header). Four smoke tests hold it (768, 834, 1024, 1103).
- **The skills**: three looks beside the list, behind `?skills=a|b|c` on Over mij (`Skills.svelte`): a, a signpost (a pole, each group a dark sign with a point, as long as what it holds); b, number plates (every skill a plate, a row per group, on the panel); c, a large index (the group small and numbered, the skills in the display face). No look shows a level or a bar: there is no source for one. **He picked a ("a wil ik documenteer over de rest")**: the signpost is what Over mij shows and what is prerendered. Why a over the others, as put to him: it is the only one that belongs to the road trip, and the shortest on a desktop (645 px against 804 and 1123); b stays a list in another coat, c runs long on a phone, most of all in the soft skills. b, c and the list as it was are in commit `218be13` behind `?skills=b|c|list` (the variants are part of his assignment); the commit after it, `b401f06`, took them out of the code. Rejected for the signpost: an arrow on each sign (it reads as a link), signs as cards in columns (dark cards, not signs, and a hole in the middle column).
- **Checked**: types, the token check, 82 unit tests, 79 smoke tests (six new). The screen at 320, 360, 390, 768, 1440 and 1920: no sideways scroll, every tab and arrow 44 px, the page stays where it is after a tab or an arrow. The three looks at the same six sizes: no sideways scroll.
- **What it cost**: first JS 72.7 KB on Home and Over mij and 73.1 KB on Projecten (were 72.5; budget 70, which he allowed to grow). With the three looks in the code it was 73.3 KB.
- **After the deploy**: Lighthouse on the live site, on battery (95 to 99/100/100/100, LCP 1.99 to 2.30 s), and the fixes checked there. **Not checked**: Lighthouse on mains, drive frames, a real phone, a tablet, Safari and Firefox, a screen reader on the new tabs.

## 2026-12-10: Click zones of 44 px and no loose values, for the school assignment (Andreas)

Andreas hands the site in for "UI/UX, individuele opdracht" (deadline 10 January 2027). Checked against its six minimum requirements, two fell short: click zones under 44 px, and loose values in the components where the assignment wants every colour, size and spacing as a token in one place with a semantic name. He said: "Ja, begin eraan". Committed that day on his word and deployed that day on his word ("deploy maar"), Cloudflare version `1e28f3a2`; the numbers are in `PERF.md`.

- **Click zones**: every control is now at least 44 px high and wide: the language link and the motion toggle in the header (the toggle keeps its 32 px pill, inside a 44 px button), the route links, every footer link, the tabs and the link on the screen of Projecten, the wordmark in the route bar, the links on the 404, the privacy page and the back link of a case.
  - Exempt: a link inside running text (WCAG 2.5.8 allows it). A project row is one link that covers the whole row, so the row is the zone.
  - The radio's six keys share the faceplate's width. Under 380 px the faceplate loses padding and under 360 px the dashboard runs from edge to edge, which keeps each key at 45 px down to 320 px. Hiding the empty sixth key was not an option: the dial and the needle count six slots.
  - What it changed to the eye: the footer's rows are taller, the tabs on the screen are 44 px high (were 40), and on a phone the language link's box reaches 8 px into the empty end of the wordmark's row so the header stays two rows.
- **Tokens**: everything is in the `@theme` block of `src/app.css`. 238 lengths in rem, 108 in px, 17 literal colours and 58 arbitrary Tailwind values left the components.
  - Colour: components use roles (`accent`, `night`, `glass`, `panel`, `line-strong`, `on-night`, `highlight`, `metal-*` ...), never a palette step. The palette (`den-50` to `den-950`, `ember`, `white`) is for `app.css` only. A colour at part strength is `--alpha(token / n%)`.
  - Type: six fixed steps between Tailwind's and fifteen fluid sizes, each named after what it is for (`text-title-page`, `text-lead`). Sizes that were in px are in rem now, so they follow the reader's font size.
  - Lengths in a `<style>` block are `--spacing(n)`, radii `--radius-*`, borders multiples of `--hairline`, media queries `theme(--breakpoint-md)`; the block is `<style lang="postcss">` and starts with `@reference` to `app.css` (without the `lang`, `npm run check` warns about an at-rule it does not know).
  - New breakpoints `2xs` (360 px) and `xs` (380 px); widths `page`, `measure`, `lead`, `statement`.
  - The values did not change: the same number under a name. The fifteen fluid sizes are many for a type scale; merging them would change the approved design, so that is Andreas's call and not done.
- **Checks that keep it so**: `npm run check:tokens` (`scripts/check-tokens.mjs`) fails on a px or rem length, a literal colour or a palette step in any Svelte file's markup or style; it found 192 in five of the old files and none now. Three smoke tests measure every control on seven pages at 320, 390 and 1440 px; with one footer link made 32 px high they fail.
- **`AGENTS.md`** is no longer a pointer only: it says where the tokens and the components are, as the assignment asks. **`CONTENT.md`** got the sitemap with its order and why, the goal, audience and message per page, and the sources; drafted from his logged choices, for him to read.
- **Checked**: the token move changed no pixel. Full-page pictures of every page and state (ten pages, the open glovebox, a tab of the screen, the route strip) at 320, 360, 390, 768, 1440 and 1920 px, taken after the click zones and again after the tokens: 76 of 78 are identical on the dev server and 48 of 50 on the build (320, 360, 390, 1440); the others are the privacy page, where a heading sits 1 px higher or lower from run to run, also between two runs of the same code. Types without warnings, 82 unit tests, 73 smoke tests, the launch check. The radio keys measure 45 px or more at every width from 320 to 390. No sideways scroll at 320.
- **What it cost**: the CSS grew, because `calc(var(--spacing) * 3)` is longer than `.75rem`: the main sheet from 46.0 to 50.8 KB raw (10.7 KB gzip), Over mij's from 15.8 to 22.3 KB (3.6 KB gzip). First JS is 72.5 KB, as before.
- **After the deploy**: Lighthouse on the live site, on battery (98 to 99/100/100/100, LCP 1.99 to 2.29 s), and no sideways scroll at 200 % zoom there. **Not checked**: Lighthouse on mains, drive frames, a real phone, Safari and Firefox, a screen reader.
- Rejected: a second token file or CSS variables outside `@theme` (Tailwind v4's `@theme` is the one place); a lint dependency for this (a 50-line script does it).
- Sources: Tailwind v4 functions and directives (`--spacing()`, `--alpha()`, `theme()`, `@reference`), https://tailwindcss.com/docs/functions-and-directives , checked against the installed 4.3.5 by compiling.

## 2026-12-04 (afternoon): An unslop pass and an Impeccable review by two subagents; all proposals built (Andreas)

Deployed the same day on his word ("Dit is goed het mag live", Cloudflare version `0af315d3`; numbers in `PERF.md`). He asked for two subagents, one for `/unslop` and one for `/impeccable:impeccable`, and then said: "Je mag van mij alle voorstellen oplossen en mist op donker is goed".

- **Unslop** (the pass section 8 asks for): 27 lines in 9 content files, mostly CV language on Over mij and English that had drifted from the Dutch. No fact, name or number changed; the dictionary was left alone. Left for him because it needs his facts: a number behind "razendsnel" for Topobinder and its thin problem and approach, the generic soft skills, "sociale activatie" (spuddy.be), "dynamische content" (Hyperdrive), the generic steps on Home. His Dutch read-through is still owed.
- **Impeccable** (v4.11.1; audit 18/20, critique 29/32, both run in one context): it fixed four defects. A pale hairline between the stage and the dark page of Contact on phones 390 and 412 wide (the stage is 42svh, a fraction of a pixel); the focus ring on dark surfaces; a jump on Projecten that landed under the route bar; "Alle projecten" on a case page that looked like plain text.
- **Focus ring on dark is Mist** (his decision): Gloed on den-800 is 2.49:1. On Contact, in a band and on the 404 the ring is den-50 (13.6:1); elsewhere it stays Gloed.
- **The proposals, all built**:
  - The primary button glows in Gloed on hover (`lamp`), so it answers with motion off too. No new colour: the glow is the accent as a light.
  - `text-wrap: balance` on section titles and `pretty` on running text, against a word alone on a last line.
  - A role token `edge` (den-400, den-500 on dark) for the border of outlined controls, which was the hairline colour (1.33:1).
  - Over mij from 1024 px: the title of the journey and of the ambitions stands left and stays in view, the road and the list run on the right. It used only the left half before.
  - Projecten's closing band runs down to the footer.
  - The footer keeps room for the route strip only where there is one (not on the 404 or the privacy page); its links are taller on a phone.
  - A case's pictures: a strip takes a row of its own and the others close up round it, three in a row when that leaves none alone.
  - Contact: the mail row's disc is lit in Gloed, and "Terug naar het begin" comes after the three rows instead of before them, also in the tab order. This moves the last stop's button away from where every other stop has its own; the other stops are unchanged.
  - The privacy page's link back says "Terug naar het begin", not the 404's tow line.
  - Topobinder's cover is the whole window at 1600x1000.
- Checked: four sizes by screenshot, types, 82 unit tests, 70 smoke tests. Lighthouse was run on the live site after the deploy (`PERF.md`). Not checked: a real phone, Safari and Firefox, a screen reader. First JS 72.7 KB on Home, 72.6 on Projecten.
- The Impeccable skill writes a cache file in `.impeccable/`; it is not in git.

## 2026-12-04: A monitor on Projecten that looks at his sites (Andreas)

Deployed the same day on his word ("deploy maar", Cloudflare version `adcfedc4`; numbers in `PERF.md`). He found Projecten too still and proposed a real computer screen that looks at web pages, with his own monitor (a curved ultrawide).

- **What it is** (`Showcase.svelte`): a picture of a monitor with a hole where its picture is; behind the hole the site of a project, one long screenshot, scrolls down and back (one CSS animation of a transform, off with motion off). A tab per project, as radio inputs with `:has()`, so it works without script; under it the name, one sentence, the role, the tech and the way on. A project is on the screen when its content file has `screen` (src, alt, width, height): no code change for the next one, up to six.
- **Pictures, not the live sites**: an embedded site is another host, which the privacy page rules out.
- **The frame**: from two real variants (a monitor rendered for it, his desk photo with the screen cut out) he chose the render (`docs/VARIANTS.md`). The sites are almost twice as large in it, and the purple of the photo fought the Den palette. The model is his monitor's proportions without a brand (`art/scripts/monitor.py`).
- **The list under it** (his word: it felt superfluous): a project on the screen is no longer in the list, so the featured cards and the "own" section are gone and the list is the school projects. The cards carried role, tech and result; role and tech now stand under the screen, the result only on the case page. `CaseCard.svelte` stays for a featured case without a screen.
- **First paint**: the monitor and the sites take the class `late`; a site's picture loads when its tab is first shown. Projecten's first JS is 72.5 KB (budget 70, which he allowed to grow).
- **Flavor Chef** (his word: a school project that may join the screen): a short project with a picture of its site, the fifth tab; summary and tech from its own site, role and year from him. The site is on a teammate's domain; whether the team agrees to the picture is his to confirm (`ASSETS.md`).
- Not checked: a real phone, a screen reader on the tabs.

## 2026-12-04: The 404 with the stuck car; Home's hero shorter; fresh pictures of his sites (Andreas)

Deployed the same day on his word (Cloudflare version `a5f3cec3`, commit `ea7a7e4`); checked on the live site by clicking through at 390 and 1440, numbers in `PERF.md`.

- **404**: he gave the go for his idea. `art/scripts/stuck.py` runs headless on `home.blend` (never saved): the car stands on the near verge, nose down and leaning, its wheels 0.23 m in a patch of mud that lies as a fine grid just over the verge; the grass scatter drops its points near the mud; a camera of its own. `export_stuck.mjs` grades it like Home and sets it on Home's sky. The picture takes the place of the turn-round sign, whose hidden joke goes with it (one decoration, not two). Button: "Takel me terug naar huis" (his line); the sentence above it is my proposal. Known weak spot: the edge of the mud reads a little like a sheet lying on the grass.
- **404, the same day, bolder** (his word: the render should fill the screen, a 404 may dare more): the picture is the page, one screen tall and as wide as the window, with the words in white on the grass over a Den 950 scrim. Two renders, wide and upright, the car's lights on. The first form (text beside a framed picture) is in `docs/VARIANTS.md`.
- **Glovebox, a fourth thing**: from four proposals he picked the till receipt ("Een kassabon is goed"). A new kind of item, `receipt` (shop, lines, total), drawn in CSS as a slip torn off at the foot; the figures are the text face's tabular ones, no monospace. What is on it is a joke by Claude for him to read: "Tankstation Topobinder", two coffees and a sandwich.
- **More pictures of his sites** (his word): Topobinder got four on its case page (catalogue, a card, price movers, grading). They show card artwork, which has no licence; his decision, recorded in `ASSETS.md`. Schellekens Digital got two more (prices, about). Pictures on a case page are AVIF only, as the page asks for nothing else.
- **Over mij, the light on the road**: at rest it lay half a rem above the first ring (his screenshot). It now rests on the ring and ends on the end of the road.
- **Home**: "Ik ontwerp en bouw websites en webapps." left the hero (his word). The meta description keeps it: it is what a search result shows.
- **Projecten**: Schellekens Digital stays a featured case, Broodkast stays a row (it already was).
- **Pictures**: both sites were redesigned, so the covers were taken again, same crops as before (Topobinder still without card images). Schellekens Digital got two pictures on its case page: the steps and the golden seam of its closing section.

## 2026-12-03 (night): Deployed; the drive frames are an open question

Andreas asked for the deploy. Live as Cloudflare version `ae891403` (commit `ca53287`): Onderweg first on Over mij, the radio with a knob that turns, the glovebox with the controller, the cards and the polaroid. Checked on the live site by clicking from Home to Over mij at 390 and 1440; Lighthouse there 99/100/100/100 on the four stops, LCP 2.0 s (`PERF.md`).

The drive frames measured far over budget before the deploy (48 to 78 frames over 32 ms per 10 drives). The build that was already live measures the same (58 to 71), so the deploy does not make it worse and went ahead. The cause is not found: GSAP page motion since 2026-11-28, or a noisy machine. To do first: interleaved runs of this build, the previous one and one from before 2026-11-28, on a quiet machine.

## 2026-12-03: The polaroid of his PC (Andreas)

- Andreas sent a photo of his desk and PC: "voorlopige foto van de pc mag erin". Hardware is a polaroid now (`static/about/pc.{avif,webp}`, `ASSETS.md`); the print takes the shape of its photo (16:9 here) instead of a fixed 4:3, so nothing of the desk is cut off. The drawn things (`object`) are no longer used by the content but stay as the fallback for an item without a picture.

## 2026-12-03: The hover effects leave the glovebox; the retro pad stays (Andreas)

- Andreas, on the turning controller and the cards: "ja dit is wel tof ook haal die hover effects hier dan maar weg want nu word het echt onnodig veel op de pagina de fan van de kaarten mag blijven."
- **Removed**: the tilt toward the pointer, the lift, the light sliding over a thing, the contents standing above it, and the straightening of a thing under the pointer. Rejected for good in this box: do not re-propose a hover tilt here.
- **Kept**: the card fan spreading under the pointer (Claude's reading of "de fan mag blijven": the fan with its spread), the things turning up out of the box when it opens, the controller that turns by dragging, the pull on the drawer's front.
- The retro pad stays ("dit is wel tof"); no search for a modern model unless he asks.
- Checked at 390 and 1440 px: hovering an item changes nothing but the fan, the controller still turns; types and unit tests. The full smoke suite ran green on the build before this removal, not after.

## 2026-12-03: A controller that really turns, his three cards, a polaroid to come (Andreas)

- Andreas: "ik bedoel niet per se 3d effect maar echt 3d items voornamelijk die controller op de andere twee is een parallex al goed voor mijn part en bedek dan het logo dus optie 2 dit voelt nu een beetje scuffed aan", with three card pictures by URL.
- **The controller is a real 3D model, rendered from every side** (`art/scripts/controller.py`, `export_controller.mjs`, `turn` in `schema.ts`): 24 turntable frames in one sheet; `motion/dash.ts` shows another cell while the visitor drags it round (across its width is half a turn), it keeps some speed when let go and spins round once when the box opens. Sideways on a phone turns it, up and down still scrolls. No 3D library: Three.js stays out of Tier 1 (CLAUDE.md section 5), and rendered frames match how the car is done. The one thing this cannot do is tilt it freely on two axes.
- **The model is not the one in his picture.** The only free controller found is Poly Haven's "Gamepad" (CC0): a retro pad, no brand on it, its cable cut off in the render. A modern controller like his needs another model (Sketchfab, CC BY, through the Blender add-on, which is out of date on this laptop: `uvx mcp-for-blender install-addon`) or a model made for it; swapping is a re-render, the page does not change. His call whether the retro pad stays.
- **The cards are the three he named**, from Scrydex and TCGdex, as a fan. Claude flagged that the artwork is The Pokémon Company's and that there is no licence; he chose them anyway, which is his to decide. `ASSETS.md` says so plainly. The page shows them 92 px wide in a fan, fetched only when the glovebox opens.
- **The PC**: a polaroid as soon as his photo is there; until then the drawn memory module.
- The whole thing does not tilt while a button is held on it (he is turning the controller then).
- Checked: types, unit tests; at 390 and 1440 px the pictures are fetched only on opening, the spin on opening, the drag and the run-out, no overflow, no page errors. Not checked: the full smoke suite, Lighthouse, frames (before a deploy, his word), a real phone.

## 2026-12-03: Real things in the glovebox: the form is built, the pictures wait for a licence answer (Andreas)

- Andreas, with a product photo of an Xbox controller: "ik ben niet tevreden van de kaartjes het zou erg leuk zijn als er echt een controller in lag en echt pokemon kaarten fotos van kaarten zijn terug te vinden op https://topobinder.com/cards en dan voor de pc een polaroid." Dexys Midnight Runners is confirmed. No fourth item for now ("ik weet zelf niet goed wat").
- **Built** (`Offroad.svelte`, `schema.ts`): an item can lie in the box as the thing itself, `cutout` (a picture with a transparent background, no paper under it, a shadow in its own shape), or as a hand of up to three cards, `fan` (fanned, each higher than the one under it, spreading under the pointer); `photo` stays the polaroid, `object` the drawn thing. The tilt and the turning out apply to all.
- **Stop: no clear licence for the pictures he named** (section 10.1). The controller picture is a manufacturer's product photo with its logo. The card pictures on topobinder.com/cards are served by TCGdex (`assets.tcgdex.net`) and show artwork owned by The Pokémon Company; Topobinder itself says "Fan-project, niet gelieerd aan Nintendo, Creatures, GAME FREAK of The Pokémon Company", and this project already cropped the card pictures out of the Topobinder cover (`ASSETS.md`). Neither is in the site or the repo: the look was checked with local placeholders (his controller picture cut out, three blank cards, his portrait in the polaroid) that are not committed; the committed content still shows the drawn things.
- **Options put to him**: his own photos (his controller, his cards or binder, his PC), which Claude cuts out; a Blender render of a debadged controller from a CC0 or CC BY model, like the Volvo; drawn card backs instead of real cards. His call.
- Checked: types, unit tests; the open glovebox with placeholders at 390 and 1440 px, no overflow, no page errors. Not checked: the full smoke suite, anything measured.

## 2026-12-03: The glovebox in depth; one item for games, Pokémon cards added (Andreas)

- Andreas: "Ik vind het nog niet helemaal nice zoals games beter een vakje, pcs bouwen mag zo blijven, ik verzamel ook pokemon kaarten waarvan topobinder komt en ik zou het graag met nog iets aanvullen, je moet ook niet per se al die measures opnieuw runnen beter voor een deploy dat doen [...] het zou echt leuk zijn als er een 3d effect zou komen."
- **Items** (`about.md`): Games (one item, his two sentences joined), Pokémonkaarten ("Ik verzamel ze. Daar komt Topobinder vandaan.": his facts, Claude's wording), Hardware as it was. The drawn thing `cog` made way for `cards` (two plain cards; the name only, no logo or card art). He wants one more item: not filled in, his to name.
- **Depth** (`Offroad.svelte`, `motion/dash.ts`): the list has a perspective; what is on a thing stands 2rem above it. On opening the things turn up out of the box round their top edge, one after the other (from -95 degrees, a small overshoot). Under a mouse a thing tilts toward the pointer (up to 18 degrees), lifts, and the light on it follows: bright at the pointer, shade toward the far edge. Not under a finger, where a touch is a scroll: on a phone the depth is the turning out. Transforms and one opacity only. With motion off the things lie flat.
- **Measuring** (his word, saved as a working rule): Lighthouse, first view and drive frames wait for the moment before a deploy; while iterating, types, the quick tests and screenshots.
- Checked: types, unit tests, the smoke tests of Over mij and the radio; the turn-out sampled per item at 390 and 1440 px, the tilt and its return at both, no overflow, no page errors. Not checked: the full smoke suite, Lighthouse, frames, a real phone; how it feels is his to judge.

## 2026-12-03: Onderweg moves to the top of Over mij; the glovebox holds things and polaroids (Andreas)

- Andreas: "3 de mix lijkt me erg leuk zoals een foto van men echte pc, de radio wil ik wel vanboven op die bepaalde pagina want nu zit ie lekker verstopt."
- **Onderweg is the first section of Over mij** (`AboutSections.svelte`), above the journey. Claude's reading of "de radio vanboven": the whole dashboard moves (photo, radio, glovebox), because the radio is part of it; it starts just under the first screen on a phone and on desktop. If he meant the radio alone, apart from the photo and the glovebox, that is a different layout and his call.
- **The glovebox is a mix** (`Offroad.svelte`, `GLOVEBOX_OBJECTS` in `schema.ts`): an item with `object` (`controller`, `cog`, `memory`) lies there as that thing, drawn in line in Den with one lit lamp in Gloed; an item with `photo` is a polaroid (white frame, 4:3, tilted, straightens under the pointer); one with neither stays a note. Items keep their own height. A new thing needs one drawing in `Offroad.svelte`; a photo needs a file, the content field and a row in `ASSETS.md`.
- **No photo yet**: the three items are things for now (Hardware is the memory module). The polaroid was checked with his portrait as a placeholder, not committed in the content; the sample is in `docs/variants/onderweg-glovebox/`. Waiting for his photo of his PC, and for his wording of the items.
- Rejected for now: dragging the things about (more script for little; say so if wanted).
- Checked: types, 82 unit tests, 70 smoke tests; 360, 390, 1440 and 1920 px, top of the page and the open glovebox, no overflow, no page errors. First JS on Over mij 71.8 KB (was 71.3; budget 70, Andreas allowed it to grow).
- **Lighthouse on battery, so not a measurement**: Over mij 2.4 to 2.7 s LCP (performance 88 to 97, the other categories 100, CLS 0); Home, unchanged, read 2.7 s in the same batch, so the machine and not the move. Redo on mains before deploying.

## 2026-12-03: The knob really turns; five presets with two GTA V stations; the lines are approved (Andreas)

- Andreas: "ja voor de voorgestelde zinnen, extra liedjes: [...] come on eileen, banger hart van rob de nijs, dit kunnen bv presets zijn en dan wil ik ook een verwijzing daar naar gta 5 met echte radiozenders west coast classics, en non stop pop fm ook zou het leuk zijn als je echt met de knop kan draaien en op klikken. Dat joggen kan wel weg opzich."
- **The lines are approved**: the four `asides` at Over mij, "Tuut" / "Toot" and the console line may go live as they are.
- **Presets** (`about.md`): Southern Nights, Come On Eileen (Dexys Midnight Runners: the band's name is Claude's addition, he named only the song), Banger hart (Rob de Nijs), and as stations 4 and 5 West Coast Classics and Non-Stop-Pop FM, each with the line "Radiozender uit GTA V". Names only, no logo. Jogging left the glovebox.
- **The knob turns** (`motion/dash.ts`): the angle of the pointer round the knob's centre is the knob's angle, 48 degrees a station; the needle follows, the station under it shows while turning, and on release the knob settles on it. It stops a quarter station past the first and the last. A turn under 6 degrees is a click, which still tunes to the next station. `touch-action: none` on the knob (only once the script runs) so a finger on it does not scroll the page. Without the script or with motion off the knob is the label it was; the numbers and the arrow keys work everywhere.
- The display keeps room for a title on two lines on phones, so tuning never moves the dial; the letters are split per word so a title cannot break inside a word while it writes.
- **The glovebox**: he finds its wording and contents not right yet and the box dull ("misschien met wat fotos of iets anders stel maar iets voor"). Proposed in chat, nothing built; the text is his to adjust.
- Checked: types, 82 unit tests, 70 smoke tests (two new ones for the radio); turning at 390 px (touch) and 1440 px, past both ends, click, number keys, arrow keys, no overflow, no page errors. First JS 71.3 KB, unchanged (the radio's code is a chunk of its own). Not checked: a real finger on a real phone.

## 2026-12-03: The glovebox slides open; the looks not used leave the code (Andreas)

- Andreas, on the chosen radio: "Als ik het handschoenen kastje openklik is het nog niet zo nice, het is isntant ineens groeit heel dat vakje, dus kan je dit ook nog wat verbeteren de niet gebruikte designs mogen uit de code."
- **The drawer slides** (`motion/dash.ts`): a click on its front no longer flips `open`; the wrapper `.inside` goes from height 0 to its own height in 0.6 s while the papers drop out one after the other, and back to 0 in 0.4 s before `open` is taken away. Measured at 390 and 1440 px: the height and the dashboard's height grow in steps (0, 229, 355, 424, 442 px on a phone), by click and by Enter. With motion off or without JavaScript it is the plain `<details>`.
- **An exception to "animate only transform and opacity"** (CLAUDE.md section 4), on purpose: the dashboard has to grow with the drawer, and a transform cannot do that without the jump he objected to. It is one tween per click, in the content, never in a loop and not in or above the stage.
- **Looks a to e are out of the code.** `Offroad.svelte` is the chosen design only, `Dashboard.svelte` and the `look` field are gone, as is the `?onderweg` switch. All of them are in commit `e1741c6` (`docs/VARIANTS.md`). The first JS is 71.3 KB on every stop (72.1 with all looks; budget 70).
- The radio and the glovebox no longer stretch to the photo's height on desktop: the radio keeps its own height when the drawer opens.
- Checked: types, 82 unit tests, 68 smoke tests. Not checked: a real phone; the feel of the motion is his to judge.

## 2026-12-03: The radio is the tuner with the knob of the head unit (Andreas: "het knopje van de eerste en de lijntjes van de tweede")

- His pick from the three looks below: "Combinatie van c en d dus het knopje van de eerste en de lijntjes van de tweede dat is wat ik wil, het handschoenen kastje van d wil ik wel gewoon." Built as look **f** in `Dashboard.svelte` and set in `about.md` (`look: f`): d's light faceplate, dial, needle, speaker grille and drawer, with c's knob beside the line; the knob tunes to the next preset.
- **My reading, for him to correct**: he named the knob and the lines; the rest of the radio (the light faceplate, the numbers under the dial instead of six keys) I took from d, because the drawer he chose is light too.
- Found on the way: with the face's items centred, the speaker grille had no height at 1440 px; it stretches again.
- Checked at 360, 390, 1440 and 1920 px with his content: no overflow, no errors. Looks c, d and e are still in the code until this is committed; then c and e go (they stay in that commit).

## 2026-12-03: The radio of Onderweg as a real car radio, three looks to choose from (Andreas picked a combination, entry above)

Andreas filled Onderweg (photo, hobbies, "Southern Nights" by Glen Campbell) and then found the radio and the glovebox dull: "ik zou graag een soort van echte auto radio maar dan wel netjes in de stijl van de site met de nodige animaties uit gsap, geef me hier drie handschoenkast en radio designs", with a photo of a single-DIN head unit.

- **Borrowed from his photo** (ideas, no brand): the knob at the left, the dark display with a lit number, six preset keys in pairs, the glovebox lid with a ridged grip under the radio.
- **Three looks** in `Dashboard.svelte`, beside a and b which stay: **c** the head unit (closest to the photo; the knob tunes to the next preset), **d** the tuner (a light faceplate, a dial whose needle slides to the station, a speaker grille on wide screens, a drawer whose contents lie loose), **e** the screen (a turning record, level bars, presets as keys with their names, a shelf). `?onderweg=a` to `e` in the address shows a look while he chooses (read after hydration, so on a direct load).
- **Still no script in the component**: radio inputs and a `<details>`. The checked input sets `--at` (the preset's index) on the face in CSS; the knob's angle and the needle's place are computed from it, with a CSS transition. Works with the keyboard, without JavaScript and with motion off.
- **GSAP** (`src/lib/motion/dash.ts`, imported by `page.ts` only on a page that has `[data-dash]`, so it is in no first load): the radio switches on when it comes into view (the dial sweeps in from the far end, the keys light up one by one, the display writes its line), a preset makes the knob and needle swing and settle (elastic, on `--at`; `data-live` on the face turns the CSS transition off meanwhile), the letters of the display flip in from behind a mask, the record and the level bars move only while the radio is on screen, and what is in the glovebox drops out one after the other.
- **Contrast, computed**: Mist on den-950 16.9:1, den-300 on den-950 9.5:1, the preset number in Gloed on den-950 3.4:1 (large and bold, and repeated on its key), den-700 on den-100 8.3:1, den-600 on den-100 6.0:1, white on Gloed 5.6:1. Keys without a preset are unlit (den-400): not text to read.
- **Checked**: types, 82 unit tests, 68 smoke tests; each look at 360, 390, 1440 and 1920 px with his content, no overflow, no console errors; tuning to preset 4 with placeholder presets (not committed) in all three. Not checked: a real phone, reduced motion by eye, the `?onderweg` switch after a click from another page (the motion may be set up before the look changes).
- **Cost while three looks exist**: the first JS is 72.0 KB on Home, Over mij and Contact (71.1 before, budget 70) and 71.3 KB on Projecten. It drops when two looks go; the ones not chosen stay in this commit (`docs/VARIANTS.md`).
- **Found on the way**: the grip in the middle of the lid ran over the title at 390 px; on phones it stands beside the title.

## 2026-12-03: Onderweg is look a, variants are kept, and an idea for the 404 (Andreas)

- **Onderweg**: look a, the dark dashboard ("variant a is goed maar houd ook variant b bij"). Look b stays in `Offroad.svelte` behind `look: b`.
- **Variants are kept**: Andreas hands the project in as an assignment and needs a `CONTENT.md`, a `CLAUDE.md` or `AGENTS.md`, and a record of the variants he tried. From now on every variant shown to him gets a row in `docs/VARIANTS.md`, with its screenshots in `docs/variants/`, and the ones not chosen are not deleted. `AGENTS.md` points to `CLAUDE.md`, so there is one set of instructions.
- **404, an idea, not built** ("begin nog niet meteen met de rest te maken"): a Blender render of the V60 gone off the road and stuck in the mud, with a line like "Takel me terug naar huis" on the button to Home. Open before building: the wording, the light, and how it sits on phone and desktop (variants first).

## 2026-12-03: Play and personality (Andreas: "Ik wil de site nog wat interactiever, dynamischer en wat meer eigen maken")

His choices: a clickable scene, personal corners, hidden jokes; not driving the car himself. Of himself: hobbies and games, music, a photo. No sound. "Er mag wel een beetje humor aan de pas maar niet overdrijven." The plan is `CONTENT.md` plus the three parts below.

- **The scene answers a click** (`src/lib/play/scene.ts`): the parked car dips on its springs, flashes its headlamp and says "Tuut" in a bubble; the sign on Home swings; the office at Over mij speaks a short line (`asides` in `about.md`); the station leads to the Topobinder case by the page's own link; the phone box rattles and the page moves to the contact links. Once per visit the car dips by itself, as the hint that it can be clicked.
  - An extra (hard UX rule 9): the stage stays `aria-hidden`, nothing in it takes focus, whatever a click leads to is also a normal link on the page.
  - Only while parked (`window.__stage.running` is false): a drive that starts cancels everything, so nothing new moves in the stage during a drive. Web Animations on the element itself, transform and opacity only; the body is animated on top of its resting transform (`composite: 'add'`). One `click` listener on the document; the hit test is by rectangles (`BODY`, `HOTSPOT`, read from the exported sprites), because the stage's bottom fade lies over everything.
  - Nothing stored, nothing fetched: the privacy page stays true.
- **Hidden things** (`src/lib/play/eggs.ts`): the key H sounds the horn, the turn sign on the 404 makes its turn, a line in the console.
- **Loading**: `src/lib/play/` is one chunk, fetched by the layout after the first view (`firstView()` of `motion/gsap.ts`), only with motion on. No page or component imports it. It must not import `$app/navigation`: `goto` alone pulled 1.2 KB into the first load, which is why the station clicks the page's own link.
- **"Onderweg" on Over mij** (`Offroad.svelte`, `offroad` in `about.md`): a photo, a glovebox (`<details>`) with hobbies and games, a car radio whose preset keys (radio inputs, CSS only) show a song each. No script, no sound, no embed. Optional as a whole and per part: it shows only once Andreas supplies the content. Two looks, `a` a dark dashboard (my recommendation: it reads as part of the car) and `b` light cards; `look` in the content picks one until Andreas has chosen, then the other goes.
- **Humour**: in the playful spots only, short and dry, at most one per screen; the factual copy stays. The lines so far (the four asides, "Tuut", the console line) are proposals that wait for his yes.
- **Sizes**: first JS Home 69.9 KB after the play part. With `Offroad.svelte` 71.1 KB on Home, Over mij and Contact (they share one route node, so Over mij's sections ride along) and 71.3 KB on Projecten: over the 70 KB budget, which Andreas allowed to grow (2026-11-28). The way back under it is a route node per stop.
- **Not measured**: drive frames (the machine was not quiet: Firefox, Discord and another Claude session ran), Lighthouse, a real phone.
- **Left out**: a turn on the spot after five quick clicks. It needs a public turn on the controller and touches the drive logic; not worth the risk for a joke.

## 2026-12-03: Blocks at the end of a stop stayed 48 px low after a click from Home (Andreas, a screenshot of the skills on the live site)

- Cause: a page change from or to Home slides the page into place with a transform (the FLIP in `+layout.svelte`), and the scroll triggers of the new page were measured during that slide, up to the hero's height too low. The last blocks' start then lay past the end of the page and they never came in. Only after a click, never on a direct load, which is why the checks of 2026-11-28 (direct loads) missed it. Reproduced on the live site: Over mij (skills), Contact (the links), Projecten (the band).
- Fix: `remeasure()` in `motion/gsap.ts`, called when the slide has finished; and every enter start is clamped, so what stands at the very end of a page comes in when the page ends.
- Lesson for checks of motion: walk the pages by clicking, not only by loading each address. A smoke test does that now.

## 2026-12-03: A footer with a privacy and cookie statement (Andreas: "Ik heb ook nog een privacy en cookie disclaimer nodig in de footer")

- First built as a paragraph in the footer; Andreas the same day: "kan dit op een andere pagina met gewoon een linkje in de footer en zet maar wat meer info in de footer maar niet hele teksten". So:
  - **The statement is a page**: `/nl/privacy` and `/en/privacy` (route `[locale=locale]/privacy`), its text in `content/<locale>/privacy.md` (the plain stop-page schema: title, description, lead, body). Not a stop: no landscape and no route, its own small head like the 404 (wordmark, language link). In the sitemap, with hreflang. `pages.ts` now globs only the four stops, so the privacy text is in no other page's bundle.
  - **The footer** (`SiteFooter.svelte`, rendered by the layout after `<main>` on every page, also the 404) holds short lines only: the name and one line on who Andreas is (from Home's lead), the four stops, mail, LinkedIn, GitHub and Schellekens Digital (`PROFILES` in `site.ts`; `site.spec.ts` keeps them equal to `contact.md`), the year and the link to the privacy page.
- What it claims, and what each claim was checked against on 2026-12-03:
  - No cookies: the responses of the live site set none, and no code writes `document.cookie`.
  - No analytics or trackers: the build makes no third-party requests (the only outside addresses are links to LinkedIn, GitHub and schema.org).
  - The browser remembers the motion choice: `localStorage` key `motion`. (`sessionStorage` holds only the spike switches from the URL, `variants.ts`, which a visitor never sets.)
  - Cloudflare hosts the site and processes technical data such as the IP address: it serves the site and sends its own `NEL` and `Report-To` headers.
  - Mail is used only to reply: contact is `mailto` only, there is no form.
- **The text must change with the site**: analytics, a contact form, a font or script from another host, or a new stored value each make it untrue.
- It is copy written by Claude, not legal advice. Andreas reads it through. The page ends with the date it was last updated: change it with the text.
- First JS after this: Home 69.6 KB, Projecten 70.8 KB (budget 70; Andreas allowed it to grow, 2026-11-28), the privacy page 66.8 KB. Lighthouse not re-run.
- `body` is a flex column of at least the screen's height, so a page shorter than the screen (the 404 at 1920) ends on the footer.
- Contrast on den-900: Mist 15.1:1, den-200 11.4:1 (computed).

## 2026-11-28 (later): Motion on every page (Andreas: "Dit voelt al erg goed kan je de rest ook doen?")

He approved the first slice (the hero, the journey). The same language now runs through the whole site.

- **One module sets up a page's motion, from the layout** (`src/lib/motion/page.ts`, run by `+layout.svelte` after every page change and undone with motion off). No page or component imports GSAP: a module that the layout and a page share is split off as a script file of its own (the entry below). `motion/journey.ts` is merged into it.
- **It finds its targets by the markup**, so a new page gets motion without code: a section title (`.title-2`, an h2 in a Markdown body) draws its road marking and its lines rise; `[data-rise]` text rises line by line from a mask; `.reveal` blocks come up 48 px, neighbours 90 ms apart (the CSS reveal of `app.css` steps aside for them and stays the fallback before GSAP is there); `[data-pop]` pops; `[data-draw]` draws a line (the element's CSS reads `--drawn`): with the scroll when it runs down the page, once when it runs across; `[data-magnet]` leans toward the pointer (fine pointers only); `.road` is the journey.
- **The main heading of every page rises letter by letter** (`RisingTitle.svelte`, used by Home's hero, every stop and a case page), and what stands under it follows (`.follow` in `app.css`, `--step` apart). CSS, so it runs at the first paint and at every page change alike. The h1 has the text as `aria-label`.
- **Lines are split when the page is set up and the split is undone when they have risen**, so the DOM is plain text again afterwards (a mask left in place clips descenders at a line-height of 1.05). The loader waits for the fonts first. Known gap: a text split but not yet risen keeps its line breaks if the window is resized before it comes into view.
- **Hovers**: the arrow of the drive button steps forward, a Contact row's icon grows and its text shifts, a Projecten row with a link shifts its title. The case card's own hover (lift, picture, arrow) is unchanged.
- **Where**: Home (intro rises, the road of the steps draws, the numbers pop, the steps come up), Over mij (the journey, the why text and the skills intro rise, ambitions and skills come up), Projecten (cards and rows come up, staggered), Contact (the note rises, the rows come up), a case page (picture, metrics, sections).
- **Considered and left out**: a parallax scale on the covers (GSAP writes `transform` and sets `scale: none`, which would end the card's hover on the picture), pinned sections (scroll hijacking), a pop on the ambitions' rings (they are pseudo-elements).
- **Not done**: frame times of a drive with GSAP's ticker running, a real phone, the deploy. Projecten's first JS is 69.9 of 70 KB; Andreas allowed the budget to grow, the next thing there needs it.

## 2026-11-28: More motion, with GSAP (Andreas: "het mag langer duren, van mij mag gsap er gerust bij")

Andreas found the site neat but bland and pointed at gsap.com. He chose, from three options, GSAP in the project and looser motion rules. CLAUDE.md sections 4 and 7 are changed to match.

- **What changed in the rules** (his words, my wording in CLAUDE.md): UI motion may run longer than 300 ms; GSAP is allowed and the JS budget may grow "as long as the site does not get ultra slow"; no text fading and the LCP margin stay the aim but are not binding where it is solved neatly. Unchanged: nothing new moves in or above the stage during a drive, no scroll hijacking (so no pinned sections), motion off and reduced motion show everything in place.
- **Borrowed from gsap.com** (ideas, not copies): text that rises from behind a mask letter by letter or line by line; a line that draws with the scroll; elastic and back eases on small things. Not taken: pinned sections, the loose playful shapes.
- **New dependency**: `gsap` 3.15.1 (GSAP's standard no-charge license; released 2026-11-11). Replaces nothing. Used: core, ScrollTrigger, SplitText: 27.2 + 17.4 + 3.4 KB gzip, in chunks of their own.
- **GSAP is never in a page's first load** (`src/lib/motion/gsap.ts`): it is imported after the event `firstview`, once per visit. What has to move at the first paint is CSS. `motion(scope, build)` runs a builder in a GSAP context and returns the teardown for an `$effect`; when GSAP arrives late, what is already on screen is left standing instead of vanishing and coming back.
- **First slice, for Andreas to judge on his phone and desktop**:
  - Home's hero (`HomeHero.svelte`, CSS): the title's letters rise from behind a mask with a small turn (900 ms, 28 ms apart), then the lead and the buttons come up (these two do fade: it is over within 1.4 s of the first paint). The h1 carries the title as `aria-label`; the letters are `aria-hidden`.
  - The journey on Over mij (`motion/journey.ts`): the road fills behind the car's light with the scroll (scrub), a stop's ring closes with an elastic pop when the light passes it, and a stop's plate pops and its lines rise from a mask when it comes into view. `.reveal` is gone from those stops.
- **Found on the way**:
  - A selector inside a GSAP context is looked up inside the scope, so the scope itself is not found by its class: pass the element.
  - ScrollTrigger measures its triggers once; a `ResizeObserver` on the body refreshes it when the page changes height.
  - Importing the stage's state into a page component made the bundler split it off as a script file of its own (two entries share it): one more request before the first paint, 0.15 s of LCP on every stop. The motion preference now reaches pages through Svelte context (`'motion'`, set in `+layout.svelte`).
  - The browser pane of the desktop app does not advance animations while it is hidden (the document timeline stays at 0): judge motion from Playwright captures, not from that pane.
- **Open**: Home's LCP reads 2.56 s locally (was 2.41), see `PERF.md`; measure on Cloudflare after a deploy. Not deployed. The rest of the site (section titles, Hoe ik werk, Projecten, Contact, hovers, the page change) waits for his judgement of this slice.

## 2026-11-25: Deployed to Cloudflare; the domain waits for four DNS records to go (Andreas: "andreas-schellekens.be staat nu bij cloudflare de site mag daarheen")

- **How it is hosted**: Cloudflare Workers static assets, not a Pages project: it is what Cloudflare now recommends for a static site, with the same `_redirects`, `_headers` and 404 behaviour. `wrangler.jsonc` points at `./build` with `not_found_handling: "404-page"`. Deploy with `npm run deploy` (launch check, build, `wrangler deploy`). No git remote is needed: the build is uploaded from this laptop.
- **New dependency**: `wrangler` 4.168.0 (dev only, nothing of it ships), Cloudflare's deploy tool, MIT or Apache-2.0, released 2026-11-24. The newer `cf` tool was not used for the upload: on a project without its own config it reconfigures the framework (it would have swapped the static adapter); it is used for account commands (DNS).
- **Redirects** (`static/_redirects`): `/` to `/nl` (302), and 301s for the old site's addresses: `/nl/about`, `/nl/projects`, `/about`, `/projects`, `/contact`, and the CV pages to Over mij (the new site has no CV page; Andreas did not answer whether he wants one, so this is my default). Checked on the test address: every one answers as written, an unknown address gives 404 with the 404 page.
- **Headers** (`static/_headers`): a year of caching for the hashed files (`/_app/immutable/*`, `/stage/*`) (scripts and styles an hour since 2026-12-23), `nosniff` and a referrer policy for everything.
- **Placeholders**: the four `TODO(andreas)` lines left asked for more images; they are out of the public pages and stay on the list in `CLAUDE.md`. `npm run check:launch` passes.
- **Stage images renamed** from `@1x`/`@2x` to `_1x`/`_2x` (files, manifests, the export script): Cloudflare redirected every address with an `@`.
- **The domain is not connected yet.** The zone holds A records for `andreas-schellekens.be` and `www` that point to the old host (Vercel): apex 216.198.79.1 and 216.198.79.65, www 216.198.79.1 and 64.29.17.65. Cloudflare refuses a custom domain while they exist, and deleting them was blocked for me by the app's permission check. Once they are gone: uncomment `routes` in `wrangler.jsonc`, set `workers_dev` to false, `npm run deploy`. Left alone on purpose: the wildcard A records and `_domainconnect` (Vercel's), and the CAA records.
- Until then the old site keeps answering on the domain and the new one is on the test address.
- **Live on 2026-11-25.** Andreas deleted the four A records in the dashboard; `routes` went back into `wrangler.jsonc`, `workers_dev` is false (the test address answers 404). `andreas-schellekens.be` and `www` serve the new site; every page, redirect and the 404 were checked on the domain. Lighthouse there: LCP 1.88 to 2.15 s, Performance 99 to 100 (the very first request after connecting took 10 s once, then never again).
- **Set on the zone on 2026-11-25, on Andreas's "Ja, stel in"**: "Always Use HTTPS" is on, and a redirect rule (the zone's `http_request_dynamic_redirect` ruleset, "www to the bare name") sends `www.andreas-schellekens.be` to the bare name with a 301, path and query kept. These live in the Cloudflare zone, not in this repo. Checked: `http://www.../nl/about` reaches `https://andreas-schellekens.be/nl/over-mij` in two hops.
- Before that, as found (they are account settings): plain `http://` answers 200 instead of redirecting to https ("Always Use HTTPS" is off), and `www` serves a second copy instead of redirecting to the bare name (the canonical links point to the bare name, so search engines are told). Still in the zone: Vercel's wildcard A records and `_domainconnect`; the old Vercel project can be removed. (2026-12-04: both wildcard A records and `_domainconnect` deleted on his word, with the `cf` CLI; the zone now holds the three CAA records and the two AAAA records of the Worker. 2026-12-08: his Vercel account (`andreas-schellekens`) holds no project and no domain for this site any more, only three unrelated projects, which were left alone. The Vercel CLI, plugin and MCP server that were set up that day were removed again on his word.)

## 2026-11-24: Drive frames: the light of the stop moved off the stage's ancestor; launch prep still to do (Andreas: "regel alles wat je nu zelf nog kan regelen")

- Bisect on a quiet laptop (`PERF.md`): the design system (look C) took the frames over 32 ms from 10 and 7 to 16 and 14 per 10 drives. Fix `a6e694a`: the light is set by `data-light` on the content wrapper (`.light`) and on the stage's fade, not by `data-stop` on `main`. Confirmation is still owed: the batch for it was disturbed.
- How to measure: check out a commit, wait until no foreign `chrome-headless-shell` runs and the CPU load is under 15%, run `npx playwright test --project capture-gpu -g "(360x800|1440x900) frame times"`, note the load before and foreign browsers after; interleave the commits per round. A commit that measures far from its earlier number marks the batch as disturbed.
- Andreas allowed stopping unimportant processes that get in the way of this test only. Nothing was stopped: in the quiet batches nothing was in the way, and what disturbed the last one was not identified.
- Still to do from his request, not started (he had to shut the laptop down): room in Projecten's JS budget (68.1 of 70 KB; the other stops' manifests on demand), Cloudflare Pages files (`_redirects` for the old addresses, `_headers` for caching), a share image per stop, then the full test round and Lighthouse three runs per page.
- The old site's addresses, from its sitemap on 2026-11-24: `/nl`, `/en`, and under each `/about`, `/projects`, `/contact`, `/cv`; `/`, `/about`, `/projects` and `/contact` redirect to `/nl/...` there. The new site has no CV page: send `/cv` to Over mij unless Andreas wants one.

## 2026-11-23: The 404 page (Andreas: "Nu nog een 404 pagina"); late loading follows the real first paint

- CLAUDE.md section 9: the car took a wrong turn, keep it short. One component, `NotFound.svelte`: a plate with the status, the heading "Verkeerde afslag" / "Wrong turn", one sentence, the button back to Home, a U-turn road sign (decoration, inline SVG) and the four stops as links. No stage and no header: the page is not a stop.
- How it is served: the route `/404` is prerendered to `build/404.html`, real HTML that works without JS. Cloudflare Pages serves that file with status 404 for every unknown address. The adapter's `fallback` option was not used: it writes an empty shell that needs JS (hard UX rule 7).
- Language: the server cannot know the language of an unknown address, so the file is Dutch; after hydration an address under `/en` turns it English (and sets `<html lang>`). Without JS an English visitor reads Dutch. Accepted: the alternative is two languages on one page.
- `kit.paths.relative` is now `false`: the 404 file is served at any depth (`/nl/x`), and with relative addresses it looked for its scripts beside that address. Every page now links its scripts and styles from the root. `scripts/measure-js.mjs` follows.
- `+error.svelte` (a broken link inside the site, or any other error) shows the same component, imported on demand. SvelteKit loads the error node with every page; a static import added a script and a stylesheet ahead of every first view.
- Late loading (`loaded` on `<html>`, the event `firstview`): now when the page has loaded and the browser has reported its first paint, plus 300 ms; without a paint report, 3 s after loading. The fixed "two frames and 300 ms after load" of the day before was too early on Home when the first paint came late (26 requests before the paint instead of 20).
- Preloading ahead of a click is one moment now (`firstview`): the code of the four stops, the page bodies and Projecten's list. The list and the bodies used to wait 3 s; a click on Projecten between the first paint and those 3 s waited for the list.
- Correction to the entry of 2026-11-22 (night): "the smoke test that allows 100 ms stays green" was wrong on a busy machine (104 ms, three runs of four). The test clicked before the code had been fetched, which no visitor can do; it now waits for `loaded` and a quiet network first.
- Not done: the 301 redirects of the old site's addresses (section 1) and Cloudflare's own redirect file; they belong to the launch (M7).

## 2026-11-23: The Schellekens Digital case is filled from schellekensdigital.be (Andreas: "je kan eventueel op de site van schellekensdigital kijken")

- Andreas confirmed the skills I had filled in (Rust, Astro, Flutter, "Antigravity") and the turn at Home ("dit is goed").
- Problem, approach, result and a short story ("Goud in de naden", kintsugi) of the case are taken from the home and Over pages of schellekensdigital.be, rewritten in the first person, both languages. Nothing was added that the site does not say: no client names, no numbers. The result says plainly that client sites follow once they are live. The prices on the site (from 950 euro, 29 euro a month) are left out: they would go stale here.
- Still his: more images of the agency site (one `TODO(andreas)` per language), and the manual Dutch read-through of this text.
- The body of a case file can now carry `##` headings: `.story h2` in `app.css` gives them the section title and the road marking.

## 2026-11-23: The covers on Projecten load after the first paint (Andreas: "Ja, doe maar")

- Option 1 of the entry below, built with CSS instead of a script: `.late` in `app.css` keeps a lazy image out of the layout until `<html>` has the class `loaded`; without a box the browser does not fetch it. The `<picture>` holds the place with an aspect-ratio. Without JS the class `js` is absent and the cover is an ordinary lazy image, so no `<noscript>` copy is needed.
- `loaded` now comes two frames and 300 ms after the load event (`app.html`). At the load event itself it was before the first paint on a fast connection, so the band's image on Over mij and Projecten still counted against the LCP.
- Result (`PERF.md`): Over mij 2.41 s, Projecten 2.57 s, a case page 2.57 s. Projecten and the case page are still 0.07 s over. Left for them: one script file fewer on Projecten (merge the chunk the Projecten and case nodes share), a smaller cover for phones on the case page, or measure on Cloudflare Pages and decide there. Andreas's call.
- Visible effect: on a wide screen the covers appear about a third of a second after the page.
- **Decided by Andreas, 2026-11-23 ("Meet later op Cloudflare")**: the last 0.07 s on Projecten and the case page is not chased locally. Measure both on Cloudflare Pages (HTTP/2, brotli) once the site is deployed there, and act only if they are still over 2.5 s.

## 2026-11-22 (night): The LCP cause is found: code requested before the first paint; Projecten and the case page still over (waiting for Andreas)

- Found while running every check (`PERF.md`): the navigation's `data-sveltekit-preload-code="eager"` (proposed in milestone 0, so a click never waits for code) asked for the other route node while the page hydrated. Lighthouse's simulation counts every request that starts before the first paint; those two files cost Home and Over mij 0.14 s.
- Changed: the attribute is gone; `+layout.svelte` calls `preloadCode` for the four stops two frames and 300 ms after the load event. A click in that first fraction of a second waits for one small file, unless the link was hovered or touched first (`preload-data="hover"` fetches it then). The smoke test that allows 100 ms from click to heading stays green.
- Result: Home 2.42 s, Over mij 2.49 s, Contact 2.41 s. Still over: Projecten 2.64 s (the covers and the station load before the first paint) and a case page 2.71 s (its cover is in the first view).
- Options for those two, not chosen:
  1. Projecten: give the covers their address only after the load event, as the band's image has (with a `<noscript>` copy so they show without JS). Expected: about Home's number. Cost: the covers appear a moment later.
  2. Case page: a smaller cover for phones (it is one 1200 px file now), or show it under the facts instead of above them so it leaves the first view.
  3. Accept both: on HTTP/2 with brotli the same pages measured 1.8 s on 2026-11-20, and section 9 says to adjust only with measurements. Then re-measure on Cloudflare Pages before launch and decide there.
- Drive frames: 15 to 22 per 10 drives over 32 ms at 4x CPU, against 5 to 6 a day earlier; three commits measured in one batch do not differ beyond the noise, so the rise is older than the design system. Next step would be a bisect over the content commits of 2026-11-22 with three runs each (about 40 minutes on mains). Not started: Andreas's call.

## 2026-11-22: The car turns round when it arrives at Home; skills updated (Andreas)

- Andreas: "als je terugrijdt naar het begin wil ik dat de auto automatisch omkeert als je daar aankomt, want je kan niet links naar home rijden, contact mag zo blijven met de neus naar rechts".
- `drive.ts`: a car that reaches the first stop facing left makes a second U-turn where it stands (the `lr` frames, `TURN_TIME`), once it has all but stopped; the spring keeps easing it onto the stop meanwhile. A click during that turn finishes the turn and drives on. `snap()` (motion off, hidden tab) leaves the car facing right at Home. Stops in the middle keep the car as it arrived; Contact is always reached facing right.
- Cost: arriving at Home from the right takes 1.3 s longer before the stage is at rest. The content is there at the click, as always.
- Checked: four unit tests and one smoke test (two turns, facing right, near-lane pose shown); captures `captures/system/home-turning-*.png` and `home-arrived-*.png` at 390 and 1440. Not measured: frame times of the second turn (same frames as the first, already in the DOM by then).
- Skills on Over mij, from Andreas's message and his projects: Svelte and SvelteKit, Astro, Flutter and Rust added; "Data and databases" became "Data and AI" (machine learning, training his own models); tools now list Visual Studio, the JetBrains IDEs, Claude Code, Codex and Antigravity. My assumptions, for him to correct: Astro, Flutter and Rust (from the project pages), "PhpStorm" folded into JetBrains, the spelling "Antigravity".

## 2026-11-22: Look C is the design system (Andreas: "Ik vind C wel erg leuk")

- **The system is in `src/app.css` and described in `docs/DESIGN-SYSTEM.md`**: the light of the stop (a tint per stop, Contact dark), and the parts `title-2`, `marking`, `plate`, `band`, `panel` as Tailwind utilities, with a `surface` colour role so cards work on the dark page. The spike file and its `?look` switch are gone.
- **Applied to every page**: road markings above every section title; plates for the periods of the journey, the skill groups and the year of a case; Over mij has its band ("why", with the house and workshop) and the skills on a panel; Projecten closes with its band (the last words beside the station); case pages and Home take the titles and markings; Contact is the dark page.
- **One band per stop**, as agreed when he picked: Over mij and Projecten have one, Home and Contact none (Contact is dark as a whole).
- **The band's image waits for the load event** (`.loaded` on `<html>`, set by the inline script in `app.html`). As a plain CSS background it was fetched with the page, before the poster had landed and also without JS; a smoke test caught it. After load the stage has usually fetched the same file already.
- `main` clips sideways overflow: the band is `100vw` wide, which on Windows includes the scrollbar.
- **Favicon** (Andreas: "pas ook de favicon van de site aan"): the A mark was already the favicon, but under the old address, which browsers keep cached; it is now `/icon.svg` with a 32 px PNG beside it, so the old placeholder goes. My reading of his words; if he meant a different drawing or colour, that is a small change.
- The e-mail address on Contact breaks before its @ now, not in the middle of a word.
- Checked: all five page types at 360x800, 390x844, 1440x900 and 1920x1080, no sideways scrolling; Lighthouse accessibility 100 on Home, Over mij, Projecten, Contact and a case page. Initial JS 66.2 KB on Home, 67.5 KB preloaded on Projecten.
- Not measured since: Lighthouse performance (LCP was over budget this afternoon) and drive frames.

## 2026-11-22: A design system that comes from the render: three looks to choose from (Andreas picked c, entry above)

Andreas: the site is tidy but he wants it livelier, with a real design system that takes the render into account. My condition, which he accepted: no generic decoration (he had just had eyebrows, pills and numbered cards removed); the character must come from what the site already owns.

Looked first (CLAUDE.md 10.3): rivian.com (borrowed: the page takes its tone from the photograph above it), lucidmotors.com (borrowed: a dark page under dark footage, large editorial type), koenigsegg.com/about (borrowed: one strong band across a quiet grid), and the site's own road sign and route map.

- **Built behind `?look=a|b|c`, off by default** (`src/lib/spike/looks.css`, CSS only, no JS beyond the switch), shown on Over mij and Contact:
  - **a, the light of the stop**: the page under the stage takes the stop's light. Over mij a shade lighter; **Contact dark**, in the dusk of its scene, with text in Mist (contrast on den-800: Mist 13.6:1, den-300 7.2:1). The header and the sky stay light. Headings a step larger.
  - **b, a plus the road and the sign**: a road marking (three dashes) above each section title; the periods of the journey and the skill groups as small road signs, like the one in the landscape; the ambitions as the road ahead, a dashed line with a ring at each.
  - **c, b plus material from the scene**: "why" as a dark band across the whole window with the stop's own building standing on its lower edge (the landmark image the stage has already loaded, so no new bytes); the skills on a panel.
- **My reading**: b is the system. Its three parts (marking, sign, dashed road) are few, belong to this site only, and work on every page. a alone is too quiet on a light stop, though its dark Contact is the strongest single move and I would keep it in any case. c's band is striking once; on every page it would become the next template, so I would use it at most once per stop.
- Not built yet: Home, Projecten and the case pages in each look; the tokens and a page that documents the system. That follows the pick.
- Known flaw, older than the looks: on a 360 px phone the e-mail address on Contact breaks in the middle of a word.

## 2026-11-22: The same pass over the design: template tells removed (Andreas: eyebrows, needless enumerations)

- **Eyebrows are gone.** Every small uppercase, letter-spaced label is now plain small text in sentence case (`text-sm text-muted`), and the ones that stood above a title moved below it or went: the line above the name on Home ("Stop 1 van 4 · vertrek") is deleted with its content field, year and status stand under a card's and a case's title, "Uitgelicht" and "In cijfers" are ordinary headings like their neighbours.
- **Decorative numbering is gone.** The ambitions were three cards numbered 01 to 03 though they have no order: now a plain list. The steps on Home keep their numbers (they are a sequence) as 1, 2, 3.
- **Pills are gone where they held plain words.** Skills are a label with its items as a line of text (the soft skills were sentences squeezed into pills); a card's technology is a line of text, still a list in the markup. The section links on Projecten on a phone stay pills: they are buttons.
- **Counts beside headings are gone** ("School 4"); the section index keeps them, where the number tells how much there is.
- There was no italic text to remove.
- **Rejected for this site, so they are not proposed again**: uppercase letter-spaced labels, zero-padded numbers on things without an order, a row of three equal cards for three sentences, pills for anything that is not a control.
- Left alone, his call: the second button on Home ("Contact" beside "Start met rijden"), which repeats the navigation.
- Checked at 360x800, 390x844, 1440x900 and 1920x1080 on all five page types. Initial JS: 66.5 KB on Home, 67.8 KB preloaded on Projecten.

## 2026-11-22: Unslop pass over the copy (CLAUDE.md section 8; Andreas ran it)

- Edited in both languages, each change a vague phrase swapped for what the site already states elsewhere, or a filler word cut: the intro and the three steps of "Hoe ik werk" (a "not X but Y" opener, "moderne webtechnologie" now names SvelteKit and Astro, two adjective triads), the 2026 stop of the journey (now names Topobinder, Skolio and the Schellekens Digital site with their stacks, instead of "moderne webtechnologie, performance en schaalbare architectuur"), "past perfect", the skills intro (a defence against office software nobody asked about), "Teamwork en samenwerking", the closing question on Projecten, and the sentences of spuddy.be and Hyperdrive Festival.
- **The two lead lines, changed after he agreed** ("je mag die twee openingszinnen wel veranderen"): Home now says who he is and what he builds (student Toegepaste Informatica, founder of Schellekens Digital, websites and web apps); Over mij names Thomas More and Schellekens Digital. Before that they were left alone: Both would fit any developer's site ("de precisie van engineering en de energie van een creatief merk", "technologie met echte impact"); what would replace them is a choice of what he leads with.
- **Gaps found, not filled** (nothing is invented): "razendsnelle" for Topobinder has no number; the soft skills are generic and have no example behind them; the skills list does not contain Rust, SvelteKit, Astro or Flutter, which his projects are built with.
- Still his: the manual Dutch read-through.

## 2026-11-22: The haze is removed; the reveal no longer fades; content and hosting from Andreas

- **The drifting haze is out** (it was in for one commit). Two A/B batches on mains (`PERF.md`): it added 2 to 8 long frames per 10 drives as built, and the variant that creates it only at rest was no better and at times far worse. The drive budget is already over; a decoration may not add to it.
  - **Rejected, so it is not proposed again in this form**: haze as large CSS gradient layers over the stage, whether drifting through drives, paused during them, or created only at rest.
  - What could still work, untested: fog rendered as a layer of the art itself (it then costs what any layer costs), or a much smaller layer scaled up. Either needs its own A/B on mains.
- **The reveal on scroll only rises now, it does not fade** (`app.css`): a block half in view was half transparent, which failed the contrast check on Projecten. Decorative numbers on Over mij went from den-300 to den-500 for the same check.
- **Hosting: Cloudflare Pages** (Andreas, 2026-11-22: the old site is on Vercel, which he no longer uses; he has Cloudflare Pages and Railway). My reading, for him to correct: this static site goes to Cloudflare Pages; Railway is not needed for it. Redirects will go in Cloudflare's `_redirects`. Section 12 is updated.
- **The domain** is registered at Combell and expires next year: renew or transfer it before launch (M7).
- **Content from Andreas**: Topobinder (he made all of it; a slow app he did not use though he wanted to, rebuilt in Rust and SvelteKit into a very fast web app with many functions), Schellekens Digital (founder, made all of it, the site is built in Astro; its story comes later), Broodkast (a Discord bot in Rust; now a row under own work, no case page, its cover removed), Skolio (co-founder, front end and back end, Flutter and .NET; the sentence is from skolio.be), Fieldcast (the machine learning: built and trained the models), Poutrel and Hyperdrive Festival (full-stack), spuddy.be (an analytical role, not development).
  - **My assumption**: spuddy.be lists "Analyse" where a project lists its technology; he does not know what it was built with, and the field may not be empty.
  - Topobinder has no metric: he gave none, and the field may be empty. A number with a source would still help the card.
  - 10 placeholders are left: the story of Schellekens Digital and more media for Topobinder.

## 2026-11-22: Idle life (haze), the A mark, icons on Contact, Fieldcast (Andreas)

- **Haze drifts over the tree line at every stop** (`.haze` in `Stage.svelte`): two bands of soft patches, CSS gradients in Mist (in the dusk horizon colour at Contact), sliding at one frame width per 75 s and per 130 s in opposite directions. Transform only, no script. Behind the landmark and the car, in each art set's own group. Its job is delight at a stop (section 4, idle life).
  - It fades in 1.5 s after its layers: the layered frame replaces the poster unseen, and haze popping in at that moment showed (a smoke test caught it).
  - It holds still during a drive and while the stage is off screen (`pauseIdle` in `controller.ts` sets `data-idle-paused`), and does not exist with motion off or in Tier 0.
  - No mask: a first version masked the two moving bands, which is drawn again every frame; now every patch fades out inside its band.
  - **Not measured: frame times.** One batch ran, but the laptop went onto battery during it and other work ran beside it; its numbers (9 to 63 long frames per 10 drives) are not a measurement and are not in `PERF.md`. That batch had the masked version, drifting during drives. Measure on mains before calling this done; if it costs frames, the haze goes or gets one band.
  - Considered and not built: engine idle vibration and a pulsing light at the phone box (both need the controller to hand over to CSS and back), grass movement (needs layers of its own).
- **The mark** (Andreas: after the Schellekens Digital mark, in this site's colours, an A): a high-contrast serif A over a short bar, Mist on Den with the bar in Gloed. Own drawing, built from straight segments by a script (the parameters are in `ASSETS.md`); no font is involved. `static/logo.svg` is the fine version; `static/favicon.svg` the same drawing with heavier strokes on a rounded tile, so it holds at 16 px; `static/apple-touch-icon.png` 180 px. It stands beside the wordmark in the header from 768 px (a CSS background as a data URI, so no request and no JS); on a phone that row has no room.
- **Icons on Contact** (`icon: mail | linkedin | github` in the content file): the envelope is an own drawing; the LinkedIn and GitHub marks are the paths of Simple Icons, used only to point at his profiles there (`ASSETS.md`).
- **Projects**: Portfolio Webdesign and Bed and Breakfast Chez Natalie are removed (Andreas: they no longer exist). Fieldcast is added as school work, from its own page: a web app around three models (mushroom edibility, Citi Bike), year 2026 assumed from the site, role `TODO(andreas)`.
- Initial JS: 66.8 KB on Home, Over mij and Contact (the two brand paths cost 1 KB there), 68.1 KB preloaded on Projecten.

## 2026-11-22: The same on Projecten and the case pages; the project list loads per language (Andreas: "Ja, ga zo door")

- **Cards**: under the pointer a featured card lifts 2 px, its picture moves in to 1.03 and its arrow steps 4 px; a row's arrow steps too. The job is feedback: the whole card is the link. 200 to 300 ms, ease-out, nothing with motion off (checked: `translate` and `scale` read 0 and 1 then). Tailwind v4 writes these as the `translate` and `scale` properties, which is the transform the motion rules mean.
- **Rows and cards rise in on scroll** (`.reveal`), like the other stops.
- **Case page**: the cover of the work stands full width under the title and the facts (those stay above the fold on a phone); metrics, problem, approach and media rise in.
- **The project list is a chunk per language** (`src/lib/content/lists/<locale>.ts`). `projectsFor` is async; the layout preloads Projecten with `preloadData` three seconds after load, which fetches its code and the list. A first attempt imported the list code into the layout and cost every page 1 KB; and a glob of every language's short project files put each file in a chunk of its own (eight requests): both undone. That short projects exist in both languages is now a unit test, not a build failure (`cases.spec.ts`).
- **Honest JS figure for Projecten** (`PERF.md`): 68.0 KB preloaded, plus 1.6 KB (the list and the body) fetched at hydration, 69.6 KB in all against the 70 KB budget. Before this change it was 69.8 plus 0.3. The gain is half a KB: real room has to come from the optimizing round Andreas put after the content work.
- Not done: idle life in the stage (drifting haze, light), the third candidate. It is stage work and needs frame-time measuring on mains.

## 2026-11-22: Livelier content under the stage: the journey as a road, steps, skills, contact links (waiting for Andreas's reaction)

Andreas: first the content and "hoe het er nog wat leuker en dynamischer kan uitzien", tests and optimizing after. The LCP comparison is parked: seven builds were made but not measured (the laptop was on battery); its temporary server and worktree are removed. To redo it: build `b6d2e93` and each later commit in a worktree, serve them the same way, run Lighthouse interleaved on mains.

Looked first (CLAUDE.md 10.3): the site's own route map (borrowed: the pale road with a dashed centre, rings for stops, the ember light for the car), and the journey sites in `docs/REFERENCES.md` (borrowed: a story told as stops along one line).

- **One idea, used three times: the road.** Over mij shows the journey as a road with five stops, earliest first (the old site listed them newest first; a road reads from where it starts). Home shows how Andreas works as three numbered stops on a stretch of road. The light on the journey is CSS only: `position: sticky` keeps it at mid-screen while the road scrolls, so it travels the road as the visitor reads. No script, no scroll listener, native scroll untouched (hard UX rule 2).
- **Reveal on scroll** (`.reveal` in `app.css`): a block rises 18 px and fades in as it enters the screen, driven by the browser's scroll timeline (`animation-timeline: view()`), transform and opacity only. Its job is orientation: what just came into view. Without support, with reduced motion or with motion off, the block is simply there.
- **Over mij on wide screens**: the road on the left, "why" beside it and sticky, so the width is used and the text stays while the road passes. Then the ambitions as three numbered cards and the skills as groups of labels.
- **Contact**: the three ways to reach him as large rows, each one link, across the column.
- **The content is structured frontmatter now**, not Markdown prose: `steps` on Home, `journey`, `why`, `ambitions` and `skills` on Over mij, `note` and `links` on Contact (`schema.ts`; a link takes only `https:` or `mailto:`). A page still needs its content file only. Only the heading, lead and hero lines of each page are in every page's bundle (`META_FIELDS`); the sections load with the page.
- Skills: "Front-end development: React, HTML, CSS" became a group with three labels. Same words, regrouped.
- Initial JS: 65.7 KB on Home, Over mij and Contact (was 63.7; the three section components share one route node), 69.6 KB on Projecten.
- Checked at 360x800, 390x844, 1440x900 and 1920x1080, and Over mij mid-scroll with motion on. Without JS the sections are in the HTML. Not checked: the reveal and the travelling light in motion on a real phone; Firefox and Safari (the reveal needs scroll timelines, the light does not); Lighthouse.
- Not done, and candidates if he wants more: the same treatment for a case page; hover motion on the project cards and covers; idle life in the stage (section 4).

## 2026-11-22: Covers on the featured cards; two cases added; LCP over budget again (waiting for Andreas)

- **Andreas**: spuddy.be and Hyperdrive Festival are school work; Topobinder is personal (kind `own`, as it was); featured cards should show real pictures of the sites; Schellekens Digital (his own web agency) and Broodkast are new.
- **Built**: an optional `cover` on a case (an AVIF under `static/cases/<slug>/` with a WebP beside it), part of the card fields, shown at the top of the card (`CaseCard.svelte`). CLAUDE.md section 8 lists it.
- **Covers are screenshots of his own live sites**, taken 2026-11-22 at 1440x900, 2x, Dutch locale, reduced motion, scaled to 1280x800 (`ASSETS.md`). Topobinder's is the left part of its home page only: the right part shows Pokémon card images and set logos, which are not his to republish here.
- **Schellekens Digital and Broodkast are featured cases**, my call: he named them with the pictures, and a featured card is where a picture goes. Year 2026 and status live, and one sentence each, come from the sites themselves; role, technology, problem, approach and result are `TODO(andreas)`. If he would rather have them as rows, they become short projects.
- **Topobinder**: year 2026 and the sentence from topobinder.com and schellekensdigital.be ("WEBAPP · 2026 · LIVE"), replacing the old Binderbase line.
- Three featured cards stand two and one from 1280 px; a fourth fills the row.
- **Measured (`PERF.md`): LCP is 2.56 s on Home, Over mij and Projecten, over the 2.5 s budget; Contact is 2.41 s.** The body chunk per page is ruled out by an A/B build; the cause is not found. Options, Andreas's call:
  - (a) A/B yesterday evening's commit against today's in one batch (a worktree), to see whether it is today's code or the machine; about ten minutes.
  - (b) Cut bytes ahead of the poster regardless: the two font files are 65 KB at high priority (subset Syne to the glyphs the headings use, or drop its preload), and the poster's front part could wait for the back part.
  - (c) Measure over HTTP/2 with brotli, as the host will serve it (1.8 s there on 2026-11-20), and treat the local HTTP/1.1 figure as the pessimistic one.
- Also open: Projecten's JS is at 69.6 of 70 KB. The next case goes over unless the cards load per language (about 1.5 to 2 KB back); proposed as the next small step.

## 2026-11-22: Copy taken over from the live site (Andreas: "neem het gewoon over van andreas-schellekens.be")

Read from the live site on 2026-11-22: `/nl`, `/nl/about`, `/nl/projects`, `/nl/contact` and the `/en` pages. Both languages come from there, so English is not a fresh translation.

- **Taken over as written**: the hero line, "Hoe ik werk" (Home's body), the whole Over mij page (journey, why, ambitions, skills), the projects with their year, sentence and link, the contact lines.
- **Changed, and why** (the old site's mistakes, CLAUDE.md section 1):
  - "We finetunen" and "We turn your idea" became "Ik" and "I": always first person singular. Poutrel's "We werken met Scrum en Jira om ... te groeien" became one sentence without "we".
  - Left out: the mixed-language labels above the three steps ("IDEE -> PLAN", "BUILD + TEST", "LAUNCH-READY"), the typed-out line under the hero ("Ik bouw ervaringen die ..."), the tag words that are not technology ("WEB APP", "FRONTEND", "PLATFORM", "STARTUP").
  - Left out because the new site has no such thing yet: the CV page and PDF, and the contact form ("Gebruik dit formulier"). Contact shows the e-mail address, LinkedIn and GitHub; the contact approach is still an open section 12 decision.
  - The lead of Projecten is the line above the featured projects on the old Home; the old Projecten lead described a scroll stack that does not exist here.
- **Projects**: Topobinder (the old site still calls it Binderbase) got its year (2025), status (live) and one-sentence summary. The other five are short projects: spuddy.be and Hyperdrive Festival under own work; Poutrel, Bed and Breakfast Chez Natalie and Portfolio Webdesign under school.
  - **My assumptions, for Andreas to correct**: the kind of spuddy.be, Hyperdrive Festival and Portfolio Webdesign (the old site does not say; Portfolio Webdesign is on the school's student hosting), and that the old Binderbase line still describes Topobinder after the rebuild.
- **Never invented**: the old site names no role for any project and no technology for spuddy.be, so those stay `TODO(andreas)` (28 placeholders left in `npm run check:launch`: 16 for Topobinder, 12 for the short projects).
- Not done: the unslop pass and the manual Dutch read-through that section 8 asks for. This is the old copy moved over, not the final copy.
- **Bodies load per page.** With real copy, the bodies of all stop pages in both languages cost every page 2.5 KB gzip and put Projecten at 71.1 KB (budget 70). Now the frontmatter stays in the bundle and each body is a chunk (Over mij: 1.3 KB gzip), loaded with its page, on hover or touch of a link, and for the current language 3 s after load (`pages.ts`). The stop's own body chunk is fetched at hydration and is not in the "initial JS" figure, which counts preloaded modules.
- The body of a stop page now styles headings and lists (`StopPage.svelte`).

## 2026-11-22: Route strip: the pill on phones, the bar on desktop (Andreas: "c telefoon, a desktop")

- **Decided and built**: below 768 px the strip is the floating pill at the bottom (variant c), from 768 px the bar across the top with the wordmark (variant a). It is on for every stop and case page; `RouteStrip.svelte`.
- Removed: variant b (the letterbox of the landscape), the `?strip` switch and `--strip-h`. The sticky section index on Projecten sits 5.5 rem from the top, below the bar.
- The strip is in the server's HTML, hidden and `inert`; without JS it never shows.
- Considered and rejected, so it is not proposed again: the landscape in the strip (84 px on a phone, 200 KB on first scroll), and the pill on desktop (it covers headings).
- Checked at 360x800, 390x844, 1440x900 and 1920x1080, at the top of the page and scrolled. Not checked: the slide in motion, a real phone, a screen reader with two navigations on the page (add to the M4 screen reader pass).

## 2026-11-22: Route strip, three variants (Andreas picked: entry above)

Looked first (CLAUDE.md 10.3): nio.com (borrowed: a quiet bar that takes the header's place) for a; the stage itself for b (CLAUDE.md section 3: "the stage may shrink to a slim strip with a mini route map"); phone apps with the navigation under the thumb for c.

- **Built behind `?strip=a|b|c`, off by default** (`RouteStrip.svelte`, `variants.ts`). The strip shows once the header has left the screen (an IntersectionObserver, no scroll listener), slides in with transform and opacity, is `inert` while hidden, and only fades with motion off. It holds the same route map as the header in a compact size (`SiteNav` with `compact`), as a second navigation named "Route"; the marker follows the car in both. A click scrolls to the top as any navigation does, so the visitor sees the drive.
- **a**: a bar across the top with the route; from 768 px the wordmark at the left. 44 px on a phone, 56 px on desktop.
- **b**: a, with a letterbox of the stop's landscape (the road and the car, rows 64% to 94% of the stop's poster): a 40 px band above the route on a phone (84 px in all), at the left of the bar from 1180 px. It loads the stop's wide poster the first time the strip shows: about 200 KB, also on a phone, where the phone crop is too narrow for a band this low.
- **c**: a floating pill: at the bottom on a phone, top centre on desktop.
- **My reading of the screenshots** (360, 390, 1440 and 1920, Projecten with the sample list): a is the calmest and costs nothing. b is the only one that carries the landscape along, at the price of 84 px on a phone and 200 KB. c is good on a phone (under the thumb, the content keeps its top edge) and poor on desktop, where it covers headings. A mix of c on phones and a on desktop is possible.
- The sticky section index on Projecten leaves room below a bar (`--strip-h`, set for a and b).
- Not done: the car moving in the letterbox during a drive (the visitor is at the top of the page then, where the strip is hidden).

## 2026-11-22: Tier 0 is the poster only (carried-over item 3; CLAUDE.md section 5)

- **Built**: with motion off at load (the toggle, reduced motion, save-data) the stage mounts no layers, no car and no controller. It shows the poster of the stop. A page change loads the next stop's poster in a group at opacity 0 on top, then fades it in over 180 ms (the existing CSS for motion off) together with the sign; the route map jumps at once. `showPoster` in `Stage.svelte`.
- **Save-data counts as motion off** (inline script in `app.html`), unless the visitor stored "on" with the toggle. Assumption, mine: section 5 names save-data for Tier 0 but not how the toggle should read; this way the toggle shows "uit" and one tap gets the full stage. Andreas can overrule.
- **Turning motion on in Tier 0** mounts the layered stage at the stop the poster shows. Turning motion off after the layers are in keeps them (they are downloaded already); that path is unchanged.
- The debug hook `window.__stage` exists in Tier 0 too, with the same shape and nothing moving, so the smoke tests wait on one signal.
- Considered: keeping the controller and giving it a poster mode. Not done: the controller is about layers and a car, and Tier 0 needs neither.
- Measured in `PERF.md`. Looked at 360x800, 390x844, 1440x900 and 1920x1080 for every stop after a swap: the poster fills the frame, the landmark or the sign sits where the layered stage has it.

## 2026-11-22: Long drive frames, second round: what is left is the page change at the click (Andreas: no mid-range phone, go on)

- **Built**: U-turn frames mount in slices of six, in idle time, while parked (`attachTurn`, an attachment on the car's group, so they go and come with the car); an early hover is remembered until the first view's images are through (`pointed`).
- **Measured (`PERF.md`)**: the count of frames over 32 ms did not go down. Every remaining one is on a click frame. The slices did not change the numbers; they stay because a car that returns to the DOM mid-drive (the dusk car) otherwise gets all 96 frames in one frame, but that case was not measured on its own.
- **Diagnosis from traces**: a click frame is the SvelteKit page change (36 to 51 ms at 4x CPU, 9 to 13 ms unthrottled), plus, on phone sizes in a fresh browser profile, one shader compile in the GPU process (58 ms, a cold cache that a visitor's browser does not have on later visits).
- **Reading**: the budget line in section 9 is for a real mid-range phone. The 4x stand-in now reports the page change itself hovering around 32 ms, and a test artefact. Neither is the drive loop, and neither shows at a first click, where the car stands still. A second click mid-drive is where it can show.
- Considered and not done: moving the stage's work at the click (new placement, landmark) one frame later, which would split the frame without making it cheaper; changing the test to wait longer or to skip click frames, which would hide the number instead of improving it.
- **Open, Andreas's call**: (a) accept this for now and judge the second click by eye on his own phone; (b) profile the page change and trim it (which code runs in those 36 to 51 ms, and how much of it is the stage); (c) let the frame test report click frames and moving frames separately, both in `PERF.md`, so the budget for the drive itself can be read.

## 2026-11-21 (night): Long drive frames: three changes, budget still not met (Andreas: "Ja, doe maar")

- Broken down first (`PERF.md`): the long frames were the second click of an interrupted drive (a whole art set, and for Contact a second car, created in one frame), the click frame of a drive, and on desktop sizes the first frame of the art fade. The drive loop itself costs 1 to 2 ms a frame.
- **Built**: an art set that mounts after the first view is built a layer per frame; a car mounts in a frame of its own after its art; a car's turn frames mount only while it stands still; a loaded art set waits at 1% opacity so the browser paints it before its fade (it does not draw a group at opacity 0).
- **Result, medians of three runs**: the fade frame is gone and the worst frame on phones roughly halved, but frames over 32 ms per 10 drives are about where they were (5 to 6 at 360 and 1440, 3 at 390, 1 at 1920). What is left sits in the first drive right after load and on the frame of a click.
- Considered for the 1% opacity: `content-visibility` or `will-change` hints (they do not force a paint of a hidden group), and showing the set at full opacity under the current one (the back groups are opaque, so that needs a different stacking order). One percent of an opaque group over the shown one is below what a display shows.
- **Open, Andreas's call**: whether to keep going. The next candidates are (a) the first drive after load: mount the first car's turn frames in slices, or after a pause, so they do not land on an early click; (b) the click frame: measure what the page change itself costs with the stage out of the picture, to know whether the stage can do anything about it. A real mid-range phone would tell more than another round at 4x CPU.

## 2026-11-21 (late evening): Shared modules go into one chunk (Andreas: "Doe de js bestanden maar")

- **One setting, no new dependency**: `environments.client.build.rolldownOptions.output.codeSplitting.groups` in `vite.config.ts` gets a group `common` with `minShareCount: 3`. Left alone, Rolldown makes a chunk for every set of entries that share a module; with SvelteKit's entries (start, app, one per route node) that gave 21 files for 65 KB, most under 1 KB.
- **Why three and not two**: what exactly two entries share is a route and its sub-route (Projecten and a case page share the case cards). At two, that code would join the common chunk and every page would load it, undoing the route split.
- **SvelteKit sets `groups` itself** (its manifest group, `kit/src/exports/vite/build/index.js`), and a user value replaces the list, so that group is repeated in ours. Read from the installed source (kit 3.2.0), not from memory; check it again when kit is upgraded.
- Considered and not used: `kit.output.bundleStrategy: 'single'` (one file, so every page loads every route's code), a group on the `$initial` tag (the same), and `experimentalInlineCommonChunks` (experimental, copies shared code into each importer and turns on `strictExecutionOrder`, which adds wrappers).
- Result (`PERF.md`): 10 or 11 script files per page instead of 21 or 22, 2 KB less gzip, and LCP 2.41 to 2.42 s on Home, Projecten and Contact against 2.58 to 2.76 s for the commit before in the same batch. Projecten's LCP question from the entry below is settled by this: the split stays.
- Still open from that entry: the long frames during drives.

## 2026-11-21: Projecten has its own route node; measured, and two budgets are over (waiting for Andreas)

- **Route**: `[locale]/[projects=projects]/+page` serves Projecten (SvelteKit tries it before the optional `[[stop=stop]]`, which no longer serves or prerenders it); both use `StopPage.svelte` for the heading, the drive button and the body. The layout preloads the route's code 3 s after load.
- **Valibot was in the browser bundle** through a value import from `schema.ts`; the kinds moved to `kinds.ts`. Values the app needs must not live in `schema.ts`.
- Numbers in `PERF.md` (2026-11-21, evening). In short: initial JS 64.7 KB on three stops and 68.8 KB on Projecten; first-view images within budget; LCP 2.58 s everywhere in this batch (the morning's commit measures the same now: the measurement moved, not the code) and 2.71 s on Projecten because of the split; 5 to 7 frames over 32 ms per 10 drives at 4x CPU, up from 1 to 3.
- **Open, Andreas's call:**
  - Projecten's LCP: keep the split (0.13 s in the HTTP/1.1 simulation, probably nothing over HTTP/2, not verified), undo it (all pages about 67 KB, even LCP), or keep it and merge the many small script files (21 files for 65 KB; fewer requests could lower LCP on every page; needs a look at the bundler's chunk options).
  - The long frames: break down where they fall (art mount on an unpreloaded second click, the second car's 96 turn frames) and fix the largest first.

## 2026-11-21: Projecten as one section per kind, built on the content model (Andreas: "c, per soort")

- **Layout c is built** (`ProjectIndex.svelte`): featured cases as large cards with role, tech and result; then one section per kind, every other project a row (year, title and one sentence, role and tech; an arrow when it leads somewhere). The sections are an index: a sticky column beside the list from 1024 px, a row of links above it on a phone. With fewer than two sections there is no index (today: only Topobinder, featured).
- **Content model, extended, approved by Andreas the same day ("Ja, akkoord"); section 8 of CLAUDE.md now says so:**
  - every case has a `kind`: `client`, `own` or `school` (Topobinder: `own`, an assumption);
  - a **short project** is a new, lighter file, `content/<locale>/projects/<slug>.md`, frontmatter only: title, slug, year, kind, role, summary, tech, optional `link`, order. For work that earns a line but not a case page. Role stays required, so no row lacks what Andreas did (section 1: no cards without role and tech). There are none yet: none are invented.
  - A featured case shows only in the featured section, not again under its kind.
- **The list can grow.** Only what Projecten shows of a case is bundled with the pages (`?card` in `markdown.ts`, `CARD_FIELDS`); the rest of a case is a chunk of its own, loaded with its page. SvelteKit fetches it when the link is hovered or touched (`data-sveltekit-preload-data="hover"`), so a click on a case can now wait for that chunk on a slow connection, where before it could not. That is the price of a list of twenty: whole cases bundled with every page did not fit the budget. A click on Projecten itself still waits for nothing.
- **Initial JS is 69.1 KB gzip of 70**: the list and the drive button are code on every stop page (one route node serves all four stops). A further project costs about 0.1 to 0.2 KB. Next step when room is needed: give Projecten its own route node.
- `/nl/projecten?list=sample` fills the real component with fifteen sample projects (`src/lib/spike/sampleProjects.ts`, imported on demand), to judge the page at length until real projects exist; the three-variant spike is removed.
- Seen at 360, 390, 1440 and 1920 with real and sample data, no horizontal overflow (`captures/list/final_*`). 72 unit tests (four new, on the card fields and short projects), 45 smoke tests.
- Not verified: a case page on a throttled connection (the wait for its chunk), the index with a screen reader, short projects with real files.

## 2026-11-21: One button that drives on, and three variants for a long project list (Andreas picked c, entry above)

- **Drive on** (Andreas: the jump "Rij naar projecten" goes; start driving to the next stop, with a button that is always there). `DriveOn.svelte`: on Home the hero's primary button is "Start met rijden" and leads to Over mij; every other stop has "Rij naar <next stop>" beside its title (under the lead on a phone); at Contact it is a quiet outlined link back to the start, because there the page's own action comes first. The words are in the dictionary (`drive`), Home's label in its content file. Home's secondary "Contact" link stays for now. Case pages have no such button (they keep "Alle projecten").
- **Projecten will be a long list** (school work on top of client and own work). Spike on sample data, `/nl/projecten?list=a|b|c` (`src/lib/spike/ProjectsSpike.svelte`, imported on demand; the switch is read on the client because the pages are prerendered):
  - a: featured cases large, then every project as a row in one index (year, title and line, kind and tech).
  - b: filter chips by kind over a grid of compact cards.
  - c: one section per kind (client work, own work, school), the sections as a side index on wide screens and as chips on a phone.
- Recommended: c. It answers the actual worry: seven school projects do not bury four client projects, each kind is found at a glance, and the side index uses a wide screen on purpose. a is the calmest and the shortest on a phone but one undivided list; b is three times as long on a phone (15 cards) and its grid leaves holes beside featured cards.
- Sheets: `captures/list/sheet_390.png` and `sheet_1440.png`; all three checked at 360, 390, 1440 and 1920 without horizontal overflow.
- Open with the pick: a lighter content type for short projects next to full cases (section 8 defines only cases), the kinds and their names, and moving cases out of the initial bundle (67.1 KB of 70 with the spike switch in).

## 2026-11-21: A car per art set: the dusk car at Contact (Andreas: "Ja, bouw in")

- **The car is in the light of its stop.** `CARS` in `scene.ts` holds the morning car and the dusk car (lamps on, rendered in Contact's scene: two poses and 96 U-turn frames); `ART_CAR` says which art set shows which. Both come from the same camera, so their geometry matches and one fades into the other in place.
- **In the DOM a car is two groups: its shadows, and its bodies.** All shadow groups lie under all body groups. While the art crossfades, the shadows crossfade evenly and the bodies lie over each other (the lower one stays opaque until the upper one is fully in), so the car never turns see-through and its shadow never doubles. Considered and rejected: one wrapper per car with a plain crossfade (the car goes 25% see-through halfway), and one wrapper with the lower car kept opaque (the two shadows stack, then pop).
- **A car is in the DOM only while an art set that uses it is** (`cars` in `Stage.svelte`, derived from `mounted`), so its images come and go with the art. Its U-turn manifest (`art/<car>.turn.ts`) is imported once the deferred images are through.
- The controller runs the same pose logic per car in the DOM (`renderPose`); the pose shadow is now an element of its own (`PoseElements.shadow`).
- **Contact has no telephone poles any more, and the pole dodge for landmarks is gone.** After some drives the phone box moved aside for a pole and ended up half behind the car, cramped against the pole. Every stop with a landmark now stands in art without poles (unit-tested), which is the rule the station and the buildings already followed; `landmarkShift` and `clearSpot` are removed.
- **Hairlines at slice boundaries, fixed.** After a drive the layers stood at a fractional pixel offset; the edges of two neighbouring slices were then each drawn part see-through and a light vertical line showed where they met, plain in the dark dusk art. At the rendered framing (dolly scale 1, the car at rest) `layerTransform` now snaps the offset to whole device pixels. A first attempt, letting each slice reach one pixel under the next, doubled the see-through parts of the front layer and drew the line itself. Measured on screenshots after drives at 390 (2x), 1440 and 1920: no column lighter than both neighbours over most of the height; the same check finds the line in the shot from before the fix. During a drive the offsets stay fractional (the camera dolly scales the layers anyway).
- Initial JS 65.8 KB gzip (budget 70). 68 unit tests, 45 smoke tests (one new: the dusk car at Contact, the morning car after driving away).
- Decoded image memory on the Home to Projecten drive is unchanged (38 MB parked, 62 MB peak at 1x; 71 and 115 MB at 1440 with 2x images).
- Not verified: memory and frame times on a drive to or from Contact, where two cars and their turn frames are in the DOM (the laptop was on battery); Lighthouse and first-view weight with four art sets; a retarget mid-fade between the two cars; a real phone.

## 2026-11-21: Over mij has its own art and buildings in the stage; the day grades are applied (Andreas: "Ja, werk uit")

- **Every stop now has its own art set.** Over mij is rendered at full size (late morning, no poles) with the house, the workshop and the office with the silhouette as its landmark; exported with `--car=home`. Only Home still has a road sign.
- **Room in the JS budget: the U-turn frames left the initial bundle.** They were 4.7 KB gzip of the manifest and no first view needs them. `export_stage.mjs` writes them to `art/<stop>.turn.ts`; the stage imports that module when the deferred images are let through (`loadDeferred`), and until it arrives the car swaps poses without the turn, as it already did while the frames loaded. Initial JS: 68.0 to 63.6 KB, and 65.1 KB with the fourth manifest (budget 70). Loading whole manifests on demand, the earlier plan, was not needed and would have touched every place that reads `ARTS`.
  - `art/home.ts` and `art/home.turn.ts` were split by a script from the existing manifest, not by a new export of Home (same data; a re-export will write the same two files).
- **The day grades of the light study are applied**: Over mij 0.34 and Projecten 0.28 (Home 0.4), each with its own horizon colour as a token (`--color-horizon-late-morning`, `--color-horizon-afternoon`). Projecten was re-composited and re-exported for this.
- **Scenery wider than 2048 px is scaled down by the export** (the buildings are 1.73 frame heights wide), and the scenery box grew to 1.1 H each side (`SIGN.halfWidth`): the buildings reach 1.07 H left of the car.
- Tests: the smoke test for stops that share art is gone (none do); the pattern for "no layer image fetched without JS" matched only Home's folder and passed for nothing on other stops, it now matches any stop. 68 unit and 44 smoke tests pass. One smoke test failed once while a render held the GPU and passed on the next run; which one was not recorded.
- Seen in the built site at 360, 390, 1440 and 1920 (`captures/stops/`).
- Running: the 96 U-turn frames for Contact with the lamps on (Andreas did not answer the car question twice; the recommended option was announced as the default). They are not in the stage: that needs a car per art set.
- Not verified: Lighthouse, first-view weight, frame times and memory with four art sets; the U-turn when the turn module arrives late on a slow connection; a real phone.

## 2026-11-21: The phone box is in the stage; the office gets a flat silhouette (Andreas: "Telefooncel is goed", "een silhouet in de raam al genoeg")

- **Phone box approved by Andreas**, rendered at full size and exported: `export_stage.mjs` now takes a stop's scenery from `layer_station.png` or `layer_landmark.png`. `LANDMARK.contact` replaces the Contact road sign; like the station it is part of the poster until the layers mount.
- **Contact keeps its poles.** The road layer stops at another phase at every stop, so a pole can end up where the box stands. The box then moves aside, up to 0.14 H, the way the sign does (`landmarkShift` in `scene.ts`, sharing `clearSpot` with `signPost`); it stands on its own pad, so it can. On a direct landing it is where the poster has it. Both are unit-tested over 81 grid positions. Wide landmarks (station, later the buildings) stand in art without poles and never move.
- **No modelled person** (Andreas): the figure of simple parts in the office is replaced by one flat dark cutout of someone seated at the desk, against the lit back wall (`silhouette()` in `landmark.py`). The chair stays as furniture.
- Seen in the built site at 360, 390, 1440 and 1920, after drives and without JS (`captures/contact/box_*.png`). Initial JS 68.0 KB gzip.
- Seen and not looked into: one faint vertical hairline (about 12 of 255) in the ground layers at 1440 after a drive, at a slice boundary.
- Still open: the car at Contact (asked twice, no answer yet), Andreas's judgement of the buildings with the silhouette, and everything Over mij needs (manifests on demand, full-size render, export).

## 2026-11-21: Landmarks for Over mij and Contact, first rough pass (for Andreas to judge)

Andreas: at Over mij a house with a workshop and a kind of office where you can more or less see someone working; at Contact a lit phone box.

- **`art/scripts/landmark.py`** builds the stop's landmark and renders `art/renders/<stop>/layer_landmark.png`, headless, after `stop_scene.py` in the same Blender process (nothing saved). The helpers are copies of `station.py`'s; the station keeps its own script.
- **Contact: a phone box** on the far verge, right of the car where the sign stands now: dark frame, glazed on three sides, a phone on the back wall, a lit name band (TELEFOON, Syne Bold) and a ceiling light. It stands on a small pad of dark paving that starts flush with the asphalt; pale concrete caught the low sun and read as a white patch.
- **Over mij: three volumes on one concrete yard**, left to right: a brick house under a pitched roof, a dark workshop with its door rolled up (bench, tool board, tyres), and a glazed office nearest the car with a desk, a screen and a seated figure made of simple parts (no recognisable person). On a phone the office and the workshop are in frame, the house mostly out of it. No lettering on the buildings: a name there would be a brand choice, which is Andreas's.
- **Light**: emission and lamps are far lower than the station's. Both are seen in shade (the sun stands behind the buildings at every stop) or at dusk, where the station's strengths burned out to near white and the accent was lost.
- **Over mij has no telephone poles now** (`stop_scene.py`), as at Projecten: the buildings are a wide sprite and a pole would end up behind it while standing in front.
- Sheets: `art/renders/study/landmarks_desktop.png` and `landmarks_phone.png` (`light_study.mjs`), half size, the car of each stop's own light.
- Known weak points: the house reads as a simple model (flat walls, no texture detail); the phone box's band grades to cream rather than Gloed; the figure is about 12 px tall on a phone.
- Not done: full-size renders, export (it only knows `layer_station.png`), the stage. Over mij needs its own art set for this, which needs manifests on demand first (JS budget). A phone box is narrow, so Contact can keep its poles if the box dodges them the way the sign does.

## 2026-11-21: Dusk is look c (Andreas: "c, accentgloed"), and Contact has its own art in the stage

- **Decided by Andreas: dusk look c.** The landscape stays Den, darker and graded harder; the set sun glows in Gloed on the ridge.
- **A look per stop** lives in `art/scripts/grade.mjs` (`LOOKS`, `lookFor(stop)`): the grade and the review sky. `composite.mjs` and `export_stage.mjs` use the stop's look; a borrowed car keeps the look of the stop it comes from, so the poster matches the car the stage drives. Home and Projecten are unchanged (the lighter day grades of the study are not applied yet).
- **Contact rendered at full size** (`STOP=contact`, layers plus the two parked poses with the lamps on, no turn frames) and exported with `--car=home`. `STOP_ART.contact` is now `contact`; Over mij still borrows Home's art.
- **The dusk sky is CSS** (`SKY.contact` in `scene.ts`): the gradient from Mist to a new token `--color-horizon-dusk` (#B3C8C1), under a radial gradient in `--color-ember` at 50% that sits on the ridge line 0.92 frame heights right of the car, 1.38 wide and 0.22 high, the numbers of the study. On a phone its centre is off screen and its left half reaches in.
- **Cost**: initial JS 67.9 KB gzip (was 66.3, budget 70): the third manifest. A fourth (Over mij) will not fit; manifests must load on demand before that. Contact's poster is 64 KB (phone) and 174 KB (desktop), its layers 530 KB at 1x.
- **Seen in the built site** at 360, 390, 1440 and 1920 (`captures/contact/`): parked, mid-fade from Projecten, arrived, and the U-turn when leaving.
- **Open, for Andreas: the car.** The stage still drives Home's morning car everywhere. Parked at Contact it passes (a dark car in a dark scene, but no lamps). In the U-turn, which every departure from Contact makes, it is plainly lighter than the scene. Options: the two parked poses for Contact only (cheap, lamps on while parked, the turn stays morning), or poses plus the 96 turn frames for Contact (about 190 KB more and a render of about an hour), or a car per stop. The dusk passes of the parked car are rendered already (`art/renders/study/contact_dusk_car.png`).
- Not verified: Lighthouse on Contact, frame times and memory with the third art set (the laptop was on battery), the contrast of the header controls where the glow passes behind them, a real phone, and the tile seam of the tree layer (levelled up to the 25% limit: the low sun makes one end of the frame brighter).

## 2026-11-21: Light study for the day across the four stops, and three ways to do dusk (Andreas picked c, entry above)

M4 step 2 (art for the other stops), riskiest part first: does a day read across four stops inside one hue, and what is dusk. Nothing is in the site yet; this is look-dev at half size.

- **One script per stop scene.** `stop_projects.py` became `art/scripts/stop_scene.py` with a preset per stop (`STOP=about|projects|contact`): where the sun stands, its colour and strength, the sky fill, the fog, which of Home's landmarks are gone, whether the car's lights are on. The sun rises on the left and sets on the right and stays outside the frame at every stop. Projecten's preset is what it was.
  - Over mij, late morning: sun 24 degrees up on the left, fog at 60%.
  - Contact, dusk: sun 5 degrees up on the right, warm and weak (2.6), sky fill 0.22, fog at 80%, headlights and tail lights on (the model's `hl_front` and `hl_goback` materials made emissive; tail lights in the accent).
- **The parked car was rendered in each new scene**, so the study shows a car lit by its own stop. It makes the case for car sprites per stop: at dusk the lamps carry the picture, and Home's morning car would have none. Cost if adopted: the two poses per stop are cheap; the 96 U-turn frames per stop are not (about 190 KB and a long render each), so the turn frames could stay shared, or only the dusk stop gets its own.
- **`art/scripts/light_study.mjs`** grades the raw passes per look and writes `art/renders/study/day_desktop.png`, `dusk_desktop.png` and `dusk_phone.png` at the stage's framing, with the fade into the page. `grade()` in `grade.mjs` takes an optional look for this; the default is unchanged.
- **Finding: the day hardly shows between the first three stops.** With one grade for all, Home, Over mij and Projecten looked alike: the Den grade at 0.4 and the haze flatten what the sun does. The study now grades a little less hard and thins the haze as the sun climbs (0.4, 0.34, 0.28), which helps but stays subtle. Each stop will need its landmark and its own landscape to be told apart; light alone will not do it. Only dusk reads at a glance.
- **Dusk, three looks** (the open point from M0: "warmth without new hues"):
  - a, lightness only: the Den ramp, darker and graded harder (0.55). Calm and coherent; evening reads from the darkness and the lamps. No warmth.
  - b, warmth let through: graded lightly (0.22) so the low sun's own colour survives, and a warmer horizon. The picture turns olive: the hue has plainly left the palette, and the page above it (Mist) no longer matches.
  - c, the accent carries it: as a, plus a low glow in Gloed on the ridge where the sun went down. The landscape stays Den; the one accent does what it is reserved for (a light source), together with the tail lights.
- Recommended: c. It keeps the one-hue rule that holds the site together, and still gives the last stop the warmth section 2 promises. a is the fallback if the glow feels like too much. b is shown to answer the hue-drift question honestly: at a drift large enough to read as warm, it is a second hue.
- The sky always starts at the page colour at the top, at every stop and in every look, so the header keeps sitting on it.
- Not done: full-size renders, export, the stage (a sky per art set with the glow as a CSS gradient), landmarks for Over mij and Contact, and the decision on car sprites per stop.

## 2026-11-21: The case model (M4 step 3), built by a subagent in its own worktree

Andreas asked for subagents on work that can run in parallel. Two ran while the station was refined: this one (Sonnet, a well-specified slice that shares no files with the stage) and the review below (Opus, read-only). More would not have helped: renders share one GPU. The branch was read, its screenshots looked at, then merged and re-tested.

- **One Markdown file per language**, `content/<locale>/cases/<slug>.md`. The slug equals the file name and is shared across languages, so the language switch maps `/nl/projecten/x` to `/en/projects/x`. The build fails on a bad file, and when a case is missing in one language. Adding a case needs no code.
- **Fields**: all of section 8 are required. `metrics`, `links` and `media` may be empty arrays (the template then leaves that block out); `tech` needs at least one entry; a metric always needs a `source`; a media item needs `width` and `height` so its box is reserved; a link must be `https://`. `year` and `status` also accept a `TODO(andreas): ...` string, so a case can exist before the facts do. `status` is `live`, `in-progress` or `archived`. The summary is capped at 160 characters because it is also the meta description. `featured` and `order` must match in both languages; the order is featured first, then `order`, then slug.
- **The car stays parked.** `stopFromPath` resolves a case path to the `projects` stop, and the stage and the nav already go through that function: no drive between Projecten and a case or between cases, and a direct landing shows the car at Projecten. Extra segments under other stops stay unresolved. The Projecten nav item stays current on a case page.
- **Route**: `[locale=locale]/[projects=projects]/[slug]`, prerendered from the content files. The wrong language's segment (`/nl/projects/x`) and unknown slugs are 404.
- **Template**: title and summary left, the facts right at desktop width (role, tech, result), stacked on a phone, so the four questions of section 8 are answered above the fold at 390x844. Then metrics (value, label, source), problem and approach side by side at desktop width, the Markdown body, media, and the first link as the one ember button. The cards on Projecten use the same facts block.
- **SEO**: title, description, canonical, hreflang and Open Graph through `PageMeta`, JSON-LD `CreativeWork` (with `dateCreated` only for a real year, `sameAs` only with links), and the sitemap lists the cases with their alternates.
- **Cases are bundled eagerly.** A lazy import made the click from Home to Projecten wait for a chunk: 164 ms to the new heading against the 100 ms the smoke test allows (hard UX rule 1). The cost is initial JS: 66.3 KB gzip now (was 62.3, budget 70), and each further case adds 0.5 to 1 KB. So about four more cases fit. Before that: give Projecten its own route node, or keep only the card fields in the list.
- **Topobinder** is the first case. Only the title, the tech (Rust, Svelte) and the link are filled; everything else is a `TODO(andreas)` placeholder, and `npm run check:launch` lists them. `featured: true` and `order: 1` are a guess from section 2 calling it the big station.
- `playwright.config.ts` reads the port from `E2E_PORT` (default 4174), so two checkouts can run the smoke tests at once.
- Not verified: the template with real content and with media, 1920 px, reduced motion and motion off on a case page specifically, a screen reader. On desktop the page has empty space beside a single metric and under short texts; it should be judged again with real content.

## 2026-11-21: Review of the M4 stage changes by a separate session, and what was done with it

Section 10.6 asks for a review by another session than the one that wrote the code. A read-only subagent (Opus) reviewed `f81698f..51eec43` while the station was being refined. Eleven findings; what happened to each:

- **Fixed: leak.** `opacities` in the controller was a `Map` keyed by element. Art sets now come and go, so it kept every removed set and its images alive. It is a `WeakMap` now.
- **Fixed: a preloaded set could count blank placeholders as loaded.** Preloading was possible before the first view's held-back images had been let through; a set mounted then got the 1 px placeholders, was marked ready, and would fade in with missing blur rows. Preloading now waits until those images are through. The smoke test waits for the same moment.
- **Fixed: motion off dimmed during the art swap.** With the weights jumping and CSS fading two opaque groups against each other, a quarter of the page colour showed through halfway. A set that leaves from under the new one now stays at 1 until it is removed; only the group on top fades.
- **Fixed: the mount gate could stick.** The counter was decremented in a `.then` after a `.catch` whose handler can throw. It is a `.finally` now.
- **Safety net, not reproduced: a click that supersedes a loading navigation.** SvelteKit skips `beforeNavigate` for a click that lands while another navigation is still loading (its own comment in `client.js` says so), and the old handler then drove the car back to the page before both clicks. Now the cancelled navigation drives to `navigating.to` if there is one, and `afterNavigate` sends the car to the stop of whatever page ends up shown. A test with delayed route code passed with and without the fix: all four stops share one route, so a navigation between stops loads nothing and the case cannot occur today. It can once case pages have a route of their own. No test claims it.
- **Changed: touch.** A finger landing on a link may be the start of a scroll, which would have fetched a whole art set. Touch now preloads only after 80 ms without movement.
- **Already fixed** the same morning: the station sprite was wider than the scenery box (`SIGN.halfWidth` 1.05 now). Two unit tests guard it and its neighbour: a landmark fits its scenery box, and a stop with a landmark shares its art with no other stop (the landmark is baked into that art's poster).
- **Tests tightened**: the preload test now checks that the click reuses the preloaded set (the same element is still in the DOM); the reduced-motion art test clicks without a hover, so the set loads after the page swap, the path that was untested.
- **Left as is**: the mount gate also delays the fetch of the target's images until the page is in, when no hover came first (hover covers the common case; fetching in the click and mounting after is the next step if it shows on slow connections). `StopArt.id` is written but not read (kept: it names the art in the manifest, and removing it means re-exporting both stops).
- Checked and found sound by the review, so not to be re-checked: no division by zero or end-of-fade pop in the opacity chain, no rAF loop with motion off, a remounted set cannot fade in before it is decoded, a set is never removed while it has weight, the 8 s preload timer never drops a set in use, all timers and listeners are released.

## 2026-11-21: Station refined (Andreas: "Verfijn het station")

Same building, the rough spots from the entry of 2026-11-20 worked off. All in `art/scripts/station.py`.

- **The forecourt meets the road.** It was a slab with a front face, which read as a raised kerb with a dark line under it. The dark line was the slab's face below asphalt level: the road is not in the station's pass, so nothing hid it. Now the apron starts flush with the asphalt, rises to the verge's height over 2.5 m and has no face below road level.
- **Concrete**: two greys mixed by a large soft noise, a finer one as bump, and expansion joints every 3.6 m that give the slab its scale. Wider to the left (13 m from the car's line), so the canopy's afternoon shadow stays on it.
- **Lettering in Syne Bold**, the site's display face, instead of Blender's default font. Blender cannot pick a weight from a variable font, so `art/assets/fonts/Syne-Bold.ttf` is a static instance made with fontTools (command in the script's header; source and license in `ASSETS.md`).
- **One accent, as light**: a thin line of warm light along the canopy's front edge, lit panels in the canopy ceiling and the kiosk, the pump displays. Nothing else uses Gloed.
- **Kiosk**: stocked shelves behind the shop window, a glass door with a bar, a counter. Pumps got a keypad and a nozzle, the island two bollards.
- The sprite is now 1.68 H wide (the apron), so the scenery box is 1.05 H either side of the stop (`SIGN.halfWidth`, was 0.85) and the high-density copy is exported at 0.9 to stay under 2048 px (section 6). 7 KB at 1x, 8 KB at 2x.
- Left as it was, on purpose: the car is still Home's morning car and the sky Home's morning sky; both belong to the day-light decision across all four stops (section 2), not to this building.

## 2026-11-21: The station is part of the poster until the layers mount

- Measured: with the station as a live image between the two poster parts, `/nl/projecten` had three first-view images and an LCP of 2.57 s in Lighthouse, over the 2.5 s budget (PERF.md). Low fetch priority was not enough (2.50 to 2.53 s).
- Now `export_stage.mjs` composites a stop's landmark into the back poster, and `Stage.svelte` mounts the live sprite with the layers (it is among the images that must be decoded before the poster goes). The first view is two images again and Projecten measures 2.43 s, level with Home. Without JS the station is simply in the poster.
- The rule that falls out of it: a place-name sign is text, so it stays live HTML between the poster parts; a landmark is an image, so it belongs in the poster.

## 2026-11-21: A stop's art is preloaded when a link to it is hovered, focused or touched (Andreas: "Ja, voorladen")

- Section 6 asked for it; the long frame at the start of a drive to other art (PERF.md, 2026-11-20) made it due. `Stage.svelte` listens on the document for `pointerover`, `focusin` and `touchstart` (passive), finds the link under it, and if it leads to a stop calls `controller.preload(stop)`. One listener covers every link to a stop, in the nav, the hero and later in content; no component knows about it.
- The controller keeps that stop's art set mounted at weight 0. Its elements are created and its images decoded while nothing moves; the click then finds the set ready and the drive only fades it in. One set at a time; if no drive follows it is dropped after 8 s (`PRELOAD_HOLD_MS`), so the rule "only the art in use is in memory" holds again. A preloaded set that becomes ready does not wake the animation loop.
- Not on save-data (`navigator.connection.saveData`): nothing is fetched there before it is asked for. With motion off it still preloads, so the swap in place is instant.
- What it does not cover: a second click during a drive, to a stop with other art. The pointer reaches that link while the car moves, so the set is created mid-drive: one frame of about 50 ms at 4x CPU (PERF.md). Creating the elements in slices would remove it; not done, it is one frame in an interrupted drive.
- The capture run now rests the pointer on a link for 250 ms before the first click of each drive, as a visitor does. Playwright otherwise moves and clicks in the same instant, which no pointer or finger can.

## 2026-11-20: The Topobinder station is in the stage (Andreas: "B is een goede optie ja")

- **Name**: Binderbase no longer exists; the product is Topobinder, topobinder.com (Andreas, same day). CLAUDE.md and the scripts use the new name; older entries in this log keep the old one. The lettering on the building is "TOPOBINDER" in capitals; how Andreas writes the name in running text is his to confirm.
- **Picked: b, the filling station.** `art/scripts/station.py` now builds only that one, less roughly (canopy with fascia and lit underside, two pumps on an island, a kiosk with a shop window) and renders `layer_station.png`. The variant code and `station_review.mjs` are gone (commit `ef3f177` has them).
- **Stop scenery, not tile.** `export_stage.mjs` turns `layer_station.png` into one sprite (`scenery` in the manifest, 5 to 6 KB AVIF); `LANDMARK` in `scene.ts` gives a stop its landmark. The stage places it per placed stop where the road sign goes: over the road layer, under the car, moving and scaling with the road layer. At a stop with a landmark there is no sign: the building carries the name. The server renders it between the two poster parts, so it is there without JS.
- **A forecourt, and no poles at Projecten.** Scenery is drawn over the road layer, and that layer stops at a different phase at every stop (the stop grid does not divide the tile for a factor-1 layer). So nothing of the road layer may show in front of or through the building. The first variants held the building out behind the verge grass and stood between two poles; that only holds at one phase. Now the station stands on its own concrete slab from the asphalt back past the kiosk, which covers the verge, and catches the building's shadow so the shadow travels with the sprite (the part that would fall past the slab's left edge is lost). The Projecten scene has no telephone poles (`stop_projects.py`): a pole stands in front of the building in the world but would be drawn behind it. Its `poles` layer is now only the tips of the verge grass.
- Scenery is 1.46 H wide, so a stop counts as on screen within 0.85 H of its centre (`SIGN.halfWidth`, was 0.6). The art fade starts when the stop left behind is off screen, so it starts a little later when leaving Projecten.
- **Mounting waits for the page.** With the station in, the smoke test "content changes at once" measured 110 ms from click to new heading (limit 100): creating the next art set's elements ran inside the click. `Stage.svelte` now applies the controller's list of art sets only after the navigation has completed (hard UX rule 1: content first). The cost is the same, it lands a few frames into the drive instead of in frame 1 (PERF.md). Preloading on hover, focus or touch remains the fix for both.
- Still rough: flat materials, Blender's default lettering (the site's Syne would fit; it needs a .ttf), the slab's front edge reads as a raised kerb with a dark line under it, Home's morning car in afternoon light, and the sky.

## 2026-11-20: Binderbase station, three rough variants (Andreas: "Eerst het station"; he picked b, entry above)

Looked at first (CLAUDE.md 10.3): the misty forest road photo in `/references` (borrowed: one man-made thing small against a long tree line) and Rivian's landscape pages (borrowed: the object sits low in the frame and the landscape stays the subject).

- Three block models built by `art/scripts/station.py` (`VARIANT=a|b|c`, headless, nothing saved to the .blend), put into the Projecten frame by `art/scripts/station_review.mjs` at the desktop and phone framing: `art/renders/projects/station_review_desktop.png` and `station_review_phone.png` (not in git).
  - a, workshop: a dark shed, one large door open with warm light inside, name on a board above the door.
  - b, filling station: a flat canopy on two posts over two pumps, a small lit kiosk, name on the canopy edge.
  - c, railway halt: a gabled station house with a platform canopy and a name board on posts.
- Recommended: b. The canopy is open, so the tree line shows through and the building does not wall off the landscape; the car has a reason to stand there; and the silhouette reads at phone size. a reads as a bus shelter or a box at this distance. c reads as a house, is the heaviest shape, and a railway building beside a road needs explaining.
- Placement, same for all: on the far verge 54 m from the camera, 12 m wide, spanning y -5 to 7 with the parked car at 0, so it is whole on a phone and clear of the pole at y -6. The far verge is part of the road layer, so in the stage the building moves with that layer (factor 1) as stop scenery placed at the stop.
- Passes: the building alone, held out by the road layer's grass and poles where they stand in front, so it can be drawn over that layer; and the road layer again with the building's shadow, inside a border. In the stage that shadow has to travel with the building (a second sprite, or baked into the first), since the road layer tiles.
- Known rough spots, for whichever is picked: verge grass grows through the floor (the scatter needs a hole under the footprint), flat materials, default lettering, lit surfaces a touch pale after the grade, and Home's morning car in afternoon light. The name on the building would replace the road sign at this stop.

## 2026-11-20: M4 step 1: two stops with their own art in one drive (proposed, for Andreas to judge)

The load-bearing unknown of M4: can the stage drive from one rendered stop to another with only those two in memory. It can. Built with a rough Projecten stop; nothing here fixes what Projecten looks like.

- **Art per stop.** `export_stage.mjs <stop>` already wrote `static/stage/<stop>/` and `src/lib/stage/art/<stop>.ts`; the manifest now carries its `id`, and the car moved out of the stop art into its own export (`car`, type `CarArt`). One car drives through every stop. `--car=<stop>` (export and composite) is for a stop without car passes: its poster borrows the parked car from that stop's renders and no car sprites are written. Open for step 2: section 6 asks for one body sprite per time of day; today Projecten shows Home's morning car.
- **Which art a stop shows** is one table, `STOP_ART` in `scene.ts`. Over mij and Contact still borrow Home's. Stops that share art drive exactly as before, with one set in the DOM.
- **Every art set shares one frame** (`FRAME`: frame height, tile, car column, horizon, and the same layers in the same order), because every stop goes through the same camera (`stage_frame.py`). A unit test checks it. That is what lets two sets line up while one fades into the other. Layer rows and pole positions are per set; the sign dodges its own stop's poles.
- **How one stop becomes the next: a crossfade, not a place on the road.** Considered: a seam on the road where A's tiles end and B's begin. Rejected: the ridge moves 0.02 of the road and the hills 0.06, so in a drive of 5.4 H a seam in those layers never crosses the frame; they can only dissolve. So every layer dissolves, as one picture. The landscape of a stop is its own transit loop (it tiles), which is section 3's "stop A, transit loop, stop B" with the loop belonging to the stops.
  - Each art set is two groups in the DOM: behind the car (its sky and layers, opaque as a whole) and in front of it. Groups fade as a whole, so the blend is a true crossfade and not layer-by-layer ghosting: behind the car a group's opacity is its weight over the sum of the weights up to it in stacking order; in front, where groups are see-through, each takes its weight. Opacity and transform only.
  - When: once the car is nearer the next stop than the one it left (`Drive.nearStop`; in practice when the old stop's sign has left the frame, 1.2 to 2.3 H into the drive, at 4.5 H/s or more). Linear, 0.6 s (`ART_FADE`). By then the near layers show their motion-blurred copies, so two sharp landscapes are never on screen together. The far layers dissolve sharp: Home's church fades out over 0.6 s. The sky is part of the group, so the per-stop sky crossfade and `Drive.stopWeights` are gone.
  - Never half-drawn: a set fades in only after all its images have loaded and decoded. Until then the car drives on through the landscape it left (it repeats), and the new one fades in when it is there, also after arrival. A new set loads when the click comes, in parallel with the page (changed later: it mounts after the page change and is preloaded on hover; see the entries of 2026-11-20 and 2026-11-21 above).
  - Memory: a set is in the DOM only while it is in the picture, is the target, or (motion off) for the 180 ms CSS fade. After a retarget to a third art set three are mounted until the first has faded out; with two art sets today that path is covered by code but not by a test.
  - Motion off and reduced motion: the art swaps in place with the same CSS opacity fade as before, no animation frame (smoke test).
- **Rough Projecten stop**: `art/scripts/stop_projects.py` derives it headless from `home.blend` (afternoon sun 34 degrees up on the other side, HDRI 0.6, fog at 35%, no church) and saves `art/projects/projects.blend` (not in git). It differs from Home on purpose but only a little: it is a stand-in to prove the drive. Its sky is still Home's morning gradient; skies per stop and the hue drift across the day are Andreas's call (M0 note below).
- **The station is not in the tile.** A tile repeats every 4 H, so a building in it would pass several times per drive. The Binderbase station has to be stop scenery placed at the stop, like the road sign now (`SCENE_LAYERS`), rendered as its own pass. Not built; the look comes first (variants for Andreas).
- **Not done, in order of weight**: (1) the first frame of a drive to other art is long (PERF.md); preloading the target's art on hover, focus or touch (section 6) moves that work before the click and is the proposed fix. (2) Initial JS grew 2.6 KB per extra manifest; with four stops that reaches the 70 KB budget, so the other stops' manifests should load on demand. (3) Lighthouse was not re-run (the first view's DOM changed shape: the poster now sits inside the art group).
- Blender note: the MCP session crashed Blender on a scene edit plus save-as of the 380 MB file; the same steps run headless (`blender -b ... --python`) without trouble, and are reproducible that way.

## 2026-11-20: Section 9 LCP rule reworded (Andreas: "Ja, pas §9 aan")

- Was: "The scene never counts toward LCP." Now: "The Tier 0 poster may be the LCP element and must land within 2.5 s."
- Why: Chrome has no opt-out for LCP candidates (M0 research below, "LCP: the scene can be the LCP element"), and since the poster shipped, the back poster is the measured LCP element (`PERF.md`). The smoke test "Tier 0 poster" checks that the LCP entry is the poster and not a layer slice.

## 2026-11-20: M3 closed (Andreas: "Sluit m3 af")

- Andreas closed M3 now rather than after his screen reader pass. Carried into M4 and listed in CLAUDE.md section 13: the screen reader pass (`docs/A11Y-CHECK.md`), drive numbers on a real mid-range phone (open since M1), poster-only Tier 0 for reduced motion, the toggle off and save-data, the route strip, the phone tab order.
- CLAUDE.md gained section 13 (status and where to pick up), to be kept current at the end of every session. The section 9 LCP wording ("the scene never counts toward LCP") contradicts the measured poster and is listed there as a proposal for Andreas, not changed.

## 2026-11-20: Tier 0 poster as everyone's first paint (Andreas: "Ja, bouw de poster"); the LCP budget is met

- What: the parked frame as two composited images, `back` (ridge to road, poles included) and `front` (the parked car, the verge grass, the front plants), so the road sign stays live HTML between them. Two crops around the car column: phone (0.7 frame heights each side) and desktop (1.75 to the left, 1.4 to the right, 2048 px wide), 1x only, AVIF with WebP fallback. `art/scripts/export_stage.mjs` builds them from the same tiles and car passes as the stage, so the swap does not show (mean pixel difference 3.3 to 4.3 of 255, `PERF.md`).
- How it loads: the server renders only the sky, the poster and the sign. The layers and the car are client-only and mount once the poster has been presented (Element Timing, `elementtiming="poster"`; first-contentful-paint where Element Timing is missing; 3 s at most). The poster goes once the first-view layer images are decoded. A click before that mounts the layers and starts the drive at once, so hard rule 1 holds.
- Why "after presentation": waiting for decode plus two animation frames was not enough. The trace showed the poster painted at 61 ms but first presented at about 400 ms, so it was removed before Chrome could count it and a layer slice became LCP again. Hydrating the whole stage before the first paint delayed it as well, hence client-only layers.
- Without JS the poster is the whole stage: no layer rows, car frames or poses in the HTML.
- Fixed on the way: when a pose's sprite has not loaded, the car now falls back from L to R only. The two-way fallback showed a ghost car in the far lane.
- Result: Lighthouse mobile 98 over local HTTP/1.1 (LCP 2.42 s, all 12 runs) and 99 to 100 over HTTP/2 with brotli (LCP 1.80 s); desktop preset 100. The section 9 LCP budget is met, though locally with under 0.1 s to spare.
- Correction to the M3 exit entry: its HTTP/2 numbers (88 to 89) came from a test server without compression. Real hosts compress, so the test server now sends brotli.
- M3 exit status: the performance stop condition is cleared. Still open: the screen reader pass by Andreas (`docs/A11Y-CHECK.md`) and, as since M1, a real mid-range phone.
- Open, not built: CLAUDE.md section 5 puts reduced motion, the motion toggle off and save-data on Tier 0. Those users still load the layers after the poster today (670 to 940 KB after the load event). Keeping them on the poster alone fits M4, when every stop gets its own art.

## 2026-11-20: M3 exit check (Andreas: "Ja, sluit M3 af"): a performance budget fails

- Built: content and schema, English and the dictionary, the SEO base, the route map; tokens, type, layout and smoke tests were already in place. Accessibility, Best Practices and SEO score 100 in Lighthouse mobile, CLS is 0, the keyboard path and the three fallbacks check out (`PERF.md`, M3 exit check).
- Not met: LCP under 2.5 s and Performance 90+ (CLAUDE.md section 9). Lighthouse mobile gives 78 to 80 (LCP 5.3 to 6.1 s) on the local HTTP/1.1 preview and mostly 88 to 89 (LCP 3.75 s) over HTTP/2 (a test server without compression, see the poster entry above). The LCP element is a stage image, a nearly empty front-plant slice that loads last of the 17 first-view images. This is a stop condition (CLAUDE.md 10.1), so M3 is not marked done; options go to Andreas.
- Options: (1) the Tier 0 poster that CLAUDE.md section 5 already asks for as everyone's first paint: one composited image per stop, at high priority and the only stage image in the first view, with the layers loading right after it and swapping in unseen once decoded; (2) on phones, load only the two or three largest visible slices up front and the rest after load, which keeps a slice as the LCP element, still competing with fonts and JS; (3) wait for the real host, which HTTP/2 shows is not enough. Recommended: (1).
- Also open for the exit: a screen reader pass by Andreas (`docs/A11Y-CHECK.md`) and, as since M1, a real mid-range phone.
- Dependency, dev-only: `lighthouse` 13.6.0, pinned (the M3 exit measurement; Apache-2.0; 19 MB unpacked, 22 dependencies; released 2026-10-27, the newest stable release older than two weeks). Replaces nothing: Lighthouse had not been run before.

## 2026-11-20: Route map: the winding road (Andreas: "c, kronkelweg")

- Picked from the three variants below, on the recommendation: a straight line read like any template's stepper; the winding road carries the road trip into the menu at no extra cost. Variants a and b and the `?map` switch are gone; the route is always the small winding road.
- The strip from variant b (the route on scroll) is not built. The stop pages are short; look at it again when the case pages exist (M4) and turn out long.
- Initial JS 59.5 → 58.6 KB gzip without the variants.

## 2026-11-20: Route map, three variants (Andreas picked c, entry above)

Looked first (CLAUDE.md 10.3): the aerial winding road in `references/winding-alpine-road-fog-klingai.webp` (borrowed: the road as one thin pale line through a muted landscape, houses as the stops) for variant c; nio.com (borrowed: a quiet, floating bar) for the strip in variant b.

- The navigation already was the route (CLAUDE.md section 3 calls the route map the overview menu); what it lacked was the car. Now the lit "you are here" dot is the car: it travels along the route in step with the drive. `RouteProgress` (`stage/route.ts`) maps the drive's road position to a fractional stop index, from wherever the marker was when the drive started or retargeted to the target, and holds still during a U-turn. The link marks the new page at once (hard UX rule 1); its dot shows as an ember ring, the destination, until the marker arrives. Motion off or reduced motion: the marker jumps.
- In every variant the stops are dots on one line with their names below, on phones and desktops. On desktop that is a change: dot and name stood side by side with short connectors between the stops, and a line from dot to dot would run through the names. The header keeps its height.
- a: a straight line. b: a, plus a slim strip with the route that slides in at the top once the header has scrolled away (inert while hidden; under reduced motion it only fades). c: the line drawn as a small road with a dashed centre line, swinging gently up and down between the stops; the marker follows the bends at an even pace (arc-length table, no DOM).
- Per frame: one transform per route map, written by a listener on the stage loop; nothing per frame runs through reactivity. The route is measured on mount, resize and font swap. Without JS the current dot itself is lit and there is no line.
- Variant switch `?map=a|b|c` (default a until Andreas picks). Initial JS 57.3 → 59.5 KB gzip with all three in; what is not picked goes.

## 2026-11-19: SEO base (M3)

- One component per page head (`PageMeta.svelte`): title, meta description, canonical, the `hreflang` alternates (moved from the layout), Open Graph (type, site name, title, description, URL), and on Home a schema.org `Person`. All URLs absolute from `SITE_URL`. The head follows client-side navigation (smoke test: one canonical, the new title, no Person after leaving Home).
- "Unique title and description per page and language" (CLAUDE.md section 9) is read as: no two pages of one language share a title, and no two pages share a description. Across languages a title may repeat when the words are the same ("Contact · Andreas Schellekens"); `hreflang` ties the two together. The placeholder descriptions name their page, so they are unique too.
- The `Person` holds only what the repo backs up: name and URL. Profile links (`sameAs`) and a job title wait for Andreas.
- `sitemap.xml`: a prerendered endpoint listing every stop in both languages, each with its alternates (nl, en, x-default). Case pages join it with the case template in M4, from their content files, so a new case still needs no code change. `robots.txt` allows everything and names the sitemap.
- Not done here: the Open Graph image (one per stop, from the Tier 0 posters) is a launch item (M7). Not measured: Lighthouse SEO, which needs a deployed or served build and the Lighthouse tool (not installed); run it at the M3 exit.

## 2026-11-19: English, the UI dictionary and the language switch (M3)

- Routes `/en`, `/en/about`, `/en/projects`, `/en/contact` (CLAUDE.md section 2), from the same `[locale]/[[stop]]` route with per-locale slugs in `stops.ts`. The page's `entries` lists every locale and stop, so pages no link reaches yet are prerendered too.
- Interface strings live in one typed dictionary per locale (`src/lib/i18n.ts`: skip link, navigation name, stop names, motion toggle, language switch); page copy stays in `content/<locale>/*.md`. No i18n library: about twenty strings.
- `<html lang>`: `%lang%` in `app.html`, filled per page by the `handle` hook (`transformPageChunk`) at prerender time; a client-side switch of language sets `document.documentElement.lang`, because SvelteKit does not touch `<html>` on navigation.
- Every stop page links its alternates with absolute URLs (`hreflang` nl, en, and `x-default` to the Dutch page), from `SITE_URL` in `src/lib/site.ts`.
- English copy follows the final Dutch (CLAUDE.md section 8), so every English text field is a `TODO(andreas)` placeholder; only interface words and page names are filled in (Home, About, Projects, Contact, "Drive to projects", "Stop 1 of 4 · departure").
- Language switch: a short text link in the header ("EN" on Dutch pages, "NL" on English ones; accessible name "EN · English", `lang` and `hreflang` set) to the same stop in the other language. The car stays parked, the stage keeps its node, and every word changes, road sign included (smoke test). A pill like the motion toggle did not fit beside it on a 360 px phone; the text link does.
- Phone header: the wordmark now scales with the screen width below 768 px (`clamp(11px, (100vw - 178px) / 16, 13px)`, tracking 0.08em), so the row with the language link and the motion toggle keeps 5 to 9 px to spare at every width from 360 to 767 px (measured at 360, 375, 384, 390, 412, 430 and 767). The fixed sizes it replaces left the Dutch row 1 px short at 360 and 5 px at 390. If large system text still breaks it, the controls wrap to their own row, right-aligned.

## 2026-11-19: Milestone 3 starts (Andreas: "Ja, start M3"); content in Markdown with a schema

The M1 exit criterion for a real mid-range phone is still open; Andreas chose to go on, as before M2. Order for M3, risky and load-bearing first: content and schema, English and the UI dictionary, the SEO base, then the route map (with variants for Andreas to pick).

- Content lives in `content/<locale>/<stop>.md`: YAML frontmatter plus a Markdown body. Stop pages need `title`, `description` (at most 160 characters) and `lead`; Home adds the hero's `eyebrow`, `primary` and `secondary`. The case schema comes with the case template in M4, when its first file exists.
- A small Vite plugin (`src/lib/content/markdown.ts`) compiles each file at build time (and in dev) to a plain object: frontmatter checked against a strict valibot schema, body to HTML with marked. A missing, empty or misspelt field fails the build with the file and the field (checked by renaming `lead` to `laed`: "Invalid key ... at laed"). The parsers and the schema run in Node only; the app imports their types, so none of it reaches the browser.
- The compiled pages are bundled with the page code (`import.meta.glob`, eager), not loaded as data: a click on a stop never waits for a `__data.json` request (hard UX rule 1). Cost: 0.86 KB gzip for the four Dutch pages; initial JS 55.5 → 56.0 KB gzip. Revisit when case pages arrive (M4): they can be split per case.
- Unwritten copy is a visible `TODO(andreas): ...` placeholder (CLAUDE.md section 8). `npm run check:launch` lists every one and exits 1 while any is left. The spike's filler paragraphs stay below a TODO line so pages can still scroll the stage out of view (a smoke test needs that). The Home lead is Andreas's own line from the current site and stays.
- No inline code marks in content: browsers render `<code>` in a monospace face, and the site uses none (Andreas).
- Dependencies, all dev-only (never shipped): `marked` 18.2.1 (Markdown to HTML; MIT; 592 KB unpacked, no dependencies; released 2026-11-16), `yaml` 2.9.1 (frontmatter; ISC; 686 KB unpacked, no dependencies; 2026-09-11), `valibot` 1.5.0 (frontmatter schema with readable errors and inferred types; MIT; 1.9 MB unpacked, tree-shaken, no dependencies; 2026-09-09). They replace hand-written content objects in `spike.ts`. mdsvex was not needed: no components inside Markdown.

## 2026-11-19: Andreas approves the stage on his phone

- Andreas tried the build with the landscape, the camera dolly and the stop grid on his Galaxy S26 over the LAN preview: "Ziet en werkt heel goed op gsm". He did not name a depth variant, so the default stays: `?depth=b`, 3 m.
- Not a mid-range phone, and no HUD numbers were taken: the M1 exit criterion (section 9 drive numbers on a real mid-range phone) is still open.
- LAN preview, for next time: the phone could not connect at first. The laptop side checked out (Wi-Fi on the Public profile, Node.js allowed inbound there, NordVPN disconnected); after checking that the phone is on the same Wi-Fi and typing the address with `http://`, it worked. Fallback without the network: USB debugging and port forwarding in `chrome://inspect`.

## 2026-11-19: Stops on a grid, so the front plants leave the sign clear (Andreas: "Eerst het bord")

- Cause: the front plants move 1.48 times the road speed (their parallax factor). A stop 6 H ahead moved them 8.88 H, 0.88 H off their rendered phase in the 4 H tile, and after a few drives or a retarget they could stop at any phase, with the large saplings in front of the sign.
- Fix: stops sit on a grid of `STOP_GRID` = tile / front factor = 2.70 H. One grid step moves the front plants exactly one tile, so at every stop they stand where the render put them, at the frame edges. A new stop goes to the grid point nearest 6 H ahead, then on by whole grid steps until it is clear of other stops and offscreen. The landing stop is at 0, so it is on the grid too.
- Cost: a drive from a stop is now 5.41 H instead of 6. With preset b the car arrives at 2.27 s instead of 2.38 s (a: 2.83 s, c: 1.97 s), and the dolly peaks at 0.90 instead of 0.92. CLAUDE.md section 3 says "about 2.4 s"; left as is, since the 0.1 s was part of the proposal Andreas accepted.
- Side effect, seen on the screenshots: the poles (two per tile, in step with the road) no longer stand at the same place at every stop, and at the first grid stop from Home a pole stood right behind the sign plate. The pole spacing cannot divide the grid (two poles per 4 H tile, grid 100/37 H), so the sign moves instead. The export now writes the pole centres to the manifest (`poles`, measured on the poles layer). `signPost()` puts the post at its default, 0.3 H ahead of the car anchor, or, when a pole is within 0.12 H (half the widest plate, 0.072 H, plus a gap), at the nearest clear spot between 0.1 and 0.42 H: above the car and inside a 360 px frame. The plate is now centred on its post. At the landing stop the sign stays where it was.
- Verified: unit tests (every drive, retarget and U-turn parks on the grid; at all grid stops within ±40 the post keeps 0.12 H from every pole), a smoke test (after a drive, and after a U-turn with a retarget, the front row's offset equals the landing offset within 0.5 px), and screenshots of a five-stop route at 360, 390, 1440 and 1920. The verge grass is in front of the sign too and is not on the grid; it is low enough to leave the plate readable at any phase.
- Re-running the export reproduced every image byte for byte (same hashed names); only the manifest gained `poles`.

## 2026-11-19: Depth: a camera dolly while driving (approved on his phone, default b)

Next in the order agreed after the motion feedback (wheels and turn, then light and landscape, then depth). Andreas said "ga verder met het plan"; read as this step, stated in the report.

- While the car drives, the camera moves in toward the scene; at rest it is back at the rendered framing. Every layer scales about the horizon at the car anchor (the camera's principal point) by distance / (distance - dolly), with each layer's distance taken as 40 m over its parallax factor: the front plants grow most, the ridge not visibly. That difference is the depth. The car and the road signs scale with the road layer, so they stay on the road.
- The reverse of the first idea (zoom in on arrival): with the camera back at the rendered framing at rest, the image people look at is the sharp render at its own size, and landing on a page or running without JS needs no scaling at all, so nothing can jump at load.
- `dolly` (0 to 1) lives in the drive model: a target from speed (smoothstep, full at 70% of top speed) through a critically damped spring (stiffness 14, settles in about 1 s). The drive counts as at rest only once the camera has pulled back: with preset b the car stands still at 2.97 s and the camera is back at 4.07 s, a slow reveal of the stop. `snap()` resets it. Two unit tests cover it.
- Strength as a spike variant, `?depth=off|a|b|c`: 2, 3 (default) or 4 m. At 3 m the car grows 8% and its wheels stay just above the fade into the page; at 4 m they touch its first pixels. For Andreas to try on his phone, like the drive presets.
- Transforms only (CSS transform-origin per element on the principal point, the translation scaled along). Measured: the long frames, with or without dolly, fall in the first frames of a drive (the known first-drive stall), not while the camera moves.
- Seen while checking, not caused by the dolly and not fixed yet: the front layer moves 1.48 times the road speed, so it stops at a different place after every drive, and after some drives its large saplings stand in front of the road sign at the stop (seen at Projecten, on phone and desktop). Fixed the same day with the stop grid (entry above).

## 2026-11-19: Landscape with light, fog and Kempen landmarks (Andreas: "Mist + Kempen")

Andreas found the landscape monotonous. Looked at first (CLAUDE.md 10.3): the backlit valley photo in `/references` (borrowed: light from behind the scene, glowing haze) and the misty forest photo (borrowed: fog lying between rows of trees, separating the depth planes).

- Diagnosis: the sun stood low (14 degrees) but behind the camera, so the scene was lit from the front, and the misty HDRI at full strength filled the rest: flat and overcast, as the M2 notes already said. Below that, the frame is 40% one dense wall of firs.
- Light study at 25% (current, backlight, side light, more contrast from the current side): only the backlight changed the picture. Trees stand dark against a bright haze, the meadow gets long shadows, the car a rim of light on the roof. Energy 5, angle 3 degrees, HDRI strength 0.45.
- Sun position, corrected after the first full render: the variants used a sun 35 degrees left of the view direction, which is right at the edge of the 72 degree wide frame. Everything that depends on the viewing angle (glare on the asphalt, sheen on the meadow, the fog glowing toward the sun) was then much brighter at the left end of the frame than at the right, so the tiles jumped in brightness where they wrap: up to 82 of 255 on the road layer and 57 on the trees (measured as the worst row-band difference between the two overlap strips; the old light measured 5 to 10, which the seam cut hides). Tests at 25%: sun at 60 degrees, road 22; at 75 degrees, road 12; inside the visible frame the three look nearly the same. Picked: 75 degrees, 10 up (still ahead of the camera, well outside the frame), fog forward scattering 0.3 instead of 0.55.
- New export step, `level()` in `export_stage.mjs`: before the seam cut, the large-scale brightness slope of each layer with continuous ground (hills, trees, road, grass) is levelled per row and channel: a straight line fitted across the full frame width (6000 px, so the content averages out) is divided out, keeping its value in the middle. The cut then only has local differences left to hide. A first version compared the two overlap strips directly; on the sparse front plants it mistook different plants for light and shifted colours by up to 23%, so the front layer is left alone. Largest factors at the frame ends: trees 22.5%, road 11.6%, grass 10.7%, hills 1.7%. Checked by putting the end and the start of every tile side by side: no visible seam.
- The wires first stopped at the last pole inside the frame, so one end of the tile had wires and the other did not, and the seam cut left a gap. The pole line now runs one pole past each frame edge.
- Poles in motion: ground layers keep their sharp copy under the blurred one, so the thin poles stayed sharp and jumped about 50 px per frame at top speed. The road layer's rows above the ground (poles, wires, the tips of the verge grass) are now exported as a layer of their own, `poles`, with the same parallax, and crossfade to their blurred copy like the front plants. The two share two rows, so a pole crossing the split shows no hairline.
- Three variants on that light, shown at the stage's desktop and phone framing: ground fog alone, Kempen landmarks alone, both. Andreas picked both.
  - Ground fog: a volume in the tree layer (height falloff 4.5 m, soft noise banks, forward scattering so it glows toward the sun) and a thin valley fog in the hill layer. Volumes belong to one layer collection, so each pass carries its own fog and the stage needs no new layer. The fog casts no shadows.
  - Telephone poles (Poly Haven, CC0) on the far verge, 48 m out, every 27.1 m: two per tile at that depth, so the line tiles seamlessly and every stop sees the same view. They are in the road layer, not a layer of their own, because in backlight they throw long shadows on the verge, and a layer moving at another speed would slide those shadows away from the poles. Three wires as own curves.
  - A row of seven poplars 100 m out (each three stretched copies of Poly Haven's `tree_small_02`, turned 120 degrees apart: one stretched copy read as an airy eucalyptus) and two broadleaf trees on the meadow. Both stay out of the strips where the tile wraps, so the seam cut never runs through a tree.
  - A village church (own model: stone tower, octagonal slate spire, nave) on the highest hill 600 to 740 m out, right of the car, so it shows on phones too. The hill layer moves at 0.06 of the road: the church never comes by twice in one drive.
- All of it is built by `art/scripts/enrich_landscape.py` (idempotent, `FEATURES` picks what to apply, `SAVE=1` writes the .blend with images packed). The scene before it is kept as `art/home/home_pre_landscape.blend` (not in git).
- Car passes: the poles cast no shadow on the car (`NOT_ON_CAR` in `render_layers.py`): a pole shadow baked into a sprite would travel with the car. Little is lost: in backlight the visible side of the car is in shade. Found on the way: after each shadow pass, every landscape object was set to cast shadows again, fog included; the shadow flags are now restored as they were.
- Idea for later, not built: drifting fog as idle life at a stop needs the fog in layers of its own.

## 2026-11-19: A real U-turn (Andreas: "Echte keerbeweging")

Andreas noticed the car flipping round in one frame when driving back (mode `turn` mirrored the sprite). Of the two options (always drive forward, or a rendered U-turn) he picked the U-turn.

- Right-hand traffic: heading right the car drives in the near lane, heading left in the far lane, 3.5 m further from the camera. A mirrored sprite would have put the sun on the wrong side; the far-lane pose (L) is its own render, the car's left side lit by the same sun.
- The U-turn is a half circle across the road (radius 1.75 m), rendered as 24 frames each way: R to L shows the car's back at mid-turn, L to R its front. Each frame is the whole car (the wheels do not spin during the turn: small, and gone in a second) with its shadow as a separate pass. A shadow baked into the car frames would have darkened wherever two frames overlap, flickering at the frame rate.
- Crossfade between neighbouring frames: the later frame lies over the earlier one and fades in over the first half of each step, the earlier one fades out over the second half. One of the two is always fully opaque, so the car never turns see-through. The first try kept the earlier frame at full opacity until the switch: frozen frames showed a hard double outline (two rear wheels, two tail lights) wherever the outlines differ. What is left is a soft ghost at the ends of the car on the biggest steps (7.8 degrees per frame, about 10 CSS px at the tail on a phone, each step about 50 ms), which reads as motion blur in motion. 48 frames per side would halve it (about 20 min of render, about 190 KB more after load); not needed, see below.
- Andreas looked at the turn and the ghosting and approved it as is ("Looks good"): 24 frames per side stay. This settles what the car does when driving back, the last drive question left open after M1.
- Drive model (`drive.ts`): in turn mode a target behind the car makes it brake to a stop, turn for 1.3 s (`TURN_TIME`, eased in and out) and drive on; it never reverses. A click back the way it came, mid-turn, turns it back from where it is. `snap()` (tab hidden, motion off) lands as if the turn had been made. Unit tests cover the turn, driving on after it, and turning back.
- Rolling without slip uses each pose's own on-screen wheel radius: the road image moves by the same distance under both lanes. No more mirroring, so no more sign trick on the wheel angle; driving left, the wheels turn anticlockwise because the distance falls.
- Body pitch: nose-up is anticlockwise on screen facing right, clockwise facing left.
- The far-lane pose and the turn frames load after the page (like the motion-blurred copies), or at the first click if that comes sooner. Until they have loaded the car shows the pose it has, so it never disappears. The turn frames (96 images) also only mount then: in the prerendered page they made every page's HTML 139 KB (11 KB gzip) instead of 63 KB (6 KB), for something that needs JS anyway.
- Weight: car frames about 2.9 KB each at 1x (AVIF), shadows about 1 KB; 187 KB at 1x for both turns, all after load. First-view weight unchanged (phones 235 KB, 1440@2x 677 KB, 1920@1x 560 KB). High-density turn frames are 0.75 of the render: each shows for a fraction of a second, in motion.
- Not done: the spoke angle jumps when the parked pose hands over to the first turn frame (the turn frames' wheels are at their rendered angle); the wheels are small and it lasts one frame.
- Grading: the look now lives in `art/scripts/grade.mjs`. `composite.mjs` still grades the landscape in a canvas; `export_stage.mjs` grades the car sprites in Node (96 small turn images would not fit one browser page). Checked: the Node grade matches the canvas grade to within 1 of 255 on the car.

## 2026-11-18: A calm ride (Andreas)

- Andreas, after the rolling wheels: it feels much better, but too fast; he wants "een rustig ritje, niet snel snel". CLAUDE.md section 3 said 1.0 to 1.5 s per drive; changed there to about 2.4 s on his call. Navigation still never waits and the drive stays interruptible, so a longer drive costs nothing in UX terms.
- New presets (simulated with the drive model, checked by the arrival tests), all critically damped:

| Preset | Stiffness | Max accel / brake (H/s²) | Top speed (H/s) | Arrival | At rest | Pitch gain |
|---|---|---|---|---|---|---|
| a, unhurried | 13 | 6.5 / 5.5 | 4.8 | 3.0 s | 3.7 s | 0.16 |
| b, default | 18 | 8.5 / 7 | 5.5 | 2.4 s | 3.0 s | 0.13 |
| c, a little brisker | 30 | 12 / 12 | 6.8 | 2.1 s | 2.6 s | 0.11 |

- The previous presets, for reference: a 50, 24/24, 11 H/s, arrival 1.45 s; b 80, 30/24, 9 H/s, 1.25 s; c 120, 38/36, 11 H/s, 1.05 s. The pitch gains went up so the body still visibly dips and squats with the gentler acceleration (about 1.3 degrees at the default, was 2).
- Motion blur re-baked for the lower top speed (half a frame of travel at 5.5 H/s): road and grass 0.045 H, front 0.065 H. The tree layer lost its blurred copy: at 5.5 H/s it moves about 0.03 H per frame, too little to pay for one more large layer. Blurred images went from 148 to 79 KB.
- Andreas tried the three and picked the default, preset b ("de standaard is goed"). This settles the drive feel left open after M1. Still open from M1: what the car does when driving back to an earlier stop (mode `turn` flips the sprite, which Andreas noticed; options in the 2026-11-18 discussion: always drive forward, or a rendered U-turn).
- Performance on Andreas's Galaxy S26 feels good to him (subjective, a flagship). Desktop looks more impressive; the phone frame is small by nature.
- The frame-time capture needed a longer test timeout (ten drives of about 3.5 s at 4x CPU).

## 2026-11-18: The car rolls (Andreas: "laat het voelen alsof de auto echt aan het rijden is")

Andreas said the car slid instead of drove, and asked to fix the wheels first.

- Car sprites as CLAUDE.md section 6 asks: body (near tyres and rims left out, brake discs and callipers kept because the calliper does not turn), contact shadow, and one wheel. `render_layers.py` renders them with render borders (about 15 s together) and writes the wheel centres and radius, projected through the camera, to `frame.json`.
- One wheel sprite serves both near wheels: the body shades the wheel by about 2% around its rim (measured), so it can rotate as one image without a separate shade layer.
- Rolling without slip: wheel angle = distance / tyre radius (0.0285 H), mirrored with the car's facing. The placeholder radius in `drive.ts` (`wheelAngle`, 0.05 H) is gone; the controller uses the rendered radius.
- Wagon-wheel effect: the rim has six spokes (counted from a brightness ring). Above about 25 degrees per frame the eye loses the spokes, so a copy blurred around the axle over 60 degrees fades in between 6 and 25 degrees per frame (0.18 to 0.75 H/s). At cruise the wheel is a smooth ring, slowing down the spokes come back.
- Motion blur on the near layers during the cruise (section 4 craft list): box-blurred copies of the trees (0.02 H), road and grass (0.07 H) and front (0.1 H) tiles, about half a frame of travel at top speed. They fade in with each layer's own speed (0.8 to 4 H/s). Ground layers keep the sharp copy under the blurred one (a crossfade lets the layer behind show through halfway); the front layer crossfades, since thin plants going see-through is what blur does. Blurred copies ship at 1x only.
- Suspension: the body bounces on its springs while driving (0.0015 H, two road frequencies, scaled with speed up to 3 H/s) on top of the existing pitch; the shadow and wheels stay on the road.
- Bug found and fixed: the near-verge grass stood between the camera and the car but was part of the road layer, so in the car pass the blades cut holes in the car. Parked that was invisible; driving, the holes slid over the road. The grass is now its own layer (`L_grass`, same scatter and seed, parallax 1) drawn over the car.
- The shadow pass catches only on the asphalt (the bumpy verges added their own self-shadowing), and the catcher's faint alpha on the whole asphalt (about 10 of 255) is subtracted, so no rectangle travels with the car.
- Deferred images (motion blur, the wheel blur, off-screen slices on phones) are decoded as soon as they load: left to the browser they decoded on first sight, during a drive (one 85 ms frame).
- Measuring: the headless shell composites in software, which overstates the cost of many large layers; `npm run capture:gpu` measures with GPU compositing. Details and numbers in `PERF.md`.
- Smoke tests: new test that the wheels have turned by distance over radius after a drive and were blurred at speed. The retarget test's sampling slack is now one previous frame instead of a fixed 1/60 s, because this sampler and the stage loop share frames but not their order within a frame.

## 2026-11-17: Presentation C picked, car approved, M2 closed

### Calls by Andreas
- Presentation: "Ontwerp C is prachtig, hier gaan we mee verder." C (full screen) on Home. Assumption, stated in the report: the other stops use B (the seamless band). That was the recommendation he answered, and CLAUDE.md section 3 allows full screen only on Home. If he wants C on every stop, section 3 changes first.
- Car: "de auto ziet er ook echt goed uit". The Volvo as a composited render passes the visual spike; no real-time 3D.
- With hue, accent and the car confirmed, the M2 exit criteria in CLAUDE.md section 11 are met. Weight and LCP with real imagery were promised for M2 in the M0 plan; they are measured as the first step of the stage integration below and logged in `PERF.md`.

### Stage geometry for C and B (derived from the variants)
- One stage frame, the same size on every stop: the landscape frame is 60svh tall on desktop and 42svh on phones (the variants used 40 and 44 on phones; one value avoids resizing the stage between stops). Its sky is a CSS gradient that starts exactly at Mist, so the frame has no visible top edge, and the ground fades into Mist at the bottom.
- Home: header, hero (eyebrow, h1, lead, actions), then the frame, at least one viewport tall on desktop. Other stops: the header floats on the frame's sky and the page content starts under the frame.
- The stage stays in the root layout. Only the hero above it differs per stop, so the frame moves down or up by the hero's height when navigating between Home and another stop. That move is animated with a transform (FLIP: measure before and after, then animate from the old offset to zero), together with the content under the frame, so new content is never covered by the moving frame. Motion off: no move animation.

### Stage with real art (built the same day)
- New frame, set by `art/scripts/stage_frame.py` (idempotent, run headless with `blender -b`): 84.9 mm lens, road 12% above the frame bottom so the fade into Mist stops short of it, about 20% clear sky above the ridge so the header sits on sky on the band stops, and 4.6 frame heights wide at 1300 px tall. The car is now 0.41 frame heights long (was 0.44). Ground grids were widened to cover the wider frame, the near verge reaches the frame bottom, and the front strips draw no ground of their own (transparent material, so it casts no shadow). A ground plate under the road layer fills a hairline gap between asphalt and verge that rendered at alpha 0.85 to 0.97.
- Transit loop solved by tiling the stop's own layers instead of rendering separate tiles: every layer is a seamless 4H tile. `art/scripts/export_stage.mjs` blends the 0.6H overlap with a minimum-error vertical cut and a short feather; the centre-line dash period (11.8 m) divides the tile width at the line's depth, so dashes line up across the wrap. Checked by putting the end and start of every tile side by side: no visible seam.
- Every stop shares the Home renders until M4 renders the others, and all skies are the Home morning sky for now. The morning-to-dusk progression comes back with the per-stop renders. Stops are told apart by a place-name sign beside the road (placeholder landmark: Mist plate, Den post, real-world size, just ahead of the parked car) and by the page content.
- Slices one frame height wide (the 2048 px rule), cropped to the layer's visible rows, in AVIF and WebP, 1x and a high-density copy, content-hashed in `static/stage/<stop>/`, plus a typed manifest in `src/lib/stage/art/<stop>.ts`. Phones get the 1x copy whatever their DPR (the frame is about 650 device px tall there); desktop screens from 1.5 dppx get the high-density copy. Weight decisions and numbers are in `PERF.md`.
- Car: one composited sprite (body, wheels and contact shadow from the car pass). Wheel rotation is gone until wheel sprites exist (craft pass); body pitch and turning still work on the whole sprite.
- Car anchor 55% on desktop (was 40%), 50% on phones: under a left-aligned hero the car belongs in the right half, as in variant C.
- Header and route nav as in the variants: one row on desktop inside the 1440 px column, wordmark and toggle above a 4-column route on phones. One `<nav>` element at all sizes. The motion toggle moved from the stage corner into the header.
- Den tokens, Instrument Sans and Syne are in `src/app.css` (`--color-*: initial`, `--font-*: initial`, so no Tailwind palette or mono stack is left). One `--stage-h` variable (42svh, 60svh from 48rem) drives the stage, the tuck under the header and the hero height.
- Spike switch `?band` removed: the stage proportions are decided.
- `art/scripts/review.mjs` and `art/scripts/variants.mjs` removed: the hue and the presentation are decided, and both scripts read crops that `composite.mjs` no longer writes. They remain in git history (commit `66e8cd9`).
- Smoke tests changed in two places: the layout-shift test now ignores shifts with `hadRecentInput` (as CLS does), because leaving Home removes the hero right after the click; the scroll-out-of-view test starts on a band stop, because the Home page is too short at 390x500 to scroll the frame away.

### Dependencies added (all dev; nothing ships to the browser except the font files)
- `sharp` 0.35.5, Apache-2.0, released 2026-09-27: encodes the stage images in `export_stage.mjs`. Replaces nothing (the composite step used Playwright canvas only).
- `@fontsource-variable/instrument-sans` 5.3.0, OFL-1.1, released 2026-07-19: self-hosted text face (latin file 30 KB). Replaces the Google Fonts link used in the review pages.
- `@fontsource-variable/syne` 5.3.0, OFL-1.1, released 2026-07-19: self-hosted display face (latin file 35 KB).
## 2026-11-17: Colour system and type

### Colour (decided by Andreas: the "den" grade, as three colours)
- Section 12 hue and accent: Andreas picked "den" from the M2 review. Still open from M2: his confirmation that the car belongs in the scene.
- Three colours, one hue plus one accent, as CLAUDE.md section 4 asks:
  - Main, "Den": `#24483E`, `oklch(37% 0.045 175.3)`. Identity colour: headings, dark surfaces, logo.
  - Secondary, "Mist": `#EEF5F3`, `oklch(96.5% 0.008 175.3)`. Page background and calm surfaces.
  - Accent, "Gloed" (token `ember`): `#B4432A`, `oklch(53.5% 0.152 34)`. Only for the primary action, the focus ring, the active stop dot, and light sources in the scene (tail lights, headlights).
- Everything else is a lightness step of the Den hue (175.3), defined once as tokens: den-50 `#EEF5F3` (= Mist), 100 `#DFEBE7`, 200 `#C7D9D3`, 300 `#A4BEB6`, 400 `#7A9A91`, 500 `#55776D`, 600 `#3A5D54`, 700 `#24483E` (= Den), 800 `#12322A`, 900 `#09221C`, 950 `#041511`.
- Roles: body text den-900 (15.1:1 on Mist), headings den-700 (9.2:1), muted text den-600 (6.6:1), lines den-200 (decorative only, 1.3:1). den-500 is 4.47:1 on Mist, just under AA, so it is not a text colour. White on Gloed 5.6:1, Gloed on Mist 5.0:1 (links, focus ring), Gloed on den-950 3.4:1 (focus ring on dark surfaces only, not text).
- Rough share: Mist about 60%, Den about 30%, Gloed under 10%.

### Type
- No monospace font anywhere, also not for numbers or labels (Andreas). Numbers use the text face's tabular figures (`tabular-nums`). The dev-only perf HUD switched from `font-mono` to `tabular-nums`. In M3, `--font-*: initial` in `@theme` removes Tailwind's mono stack so it cannot come back by accident.
- Display: Syne (variable, weight 400 to 800, OFL on Google Fonts). It comes from the current brand; revisit when Andreas redoes the logo and brand.
- Text face: Instrument Sans (Andreas picked it from a comparison with IBM Plex Sans and Hanken Grotesk on the Den home page). OFL on Google Fonts; verify the licence and the variable build again at install time and self-host it (subset, `font-display: swap`) in M3.

### Desktop and the stage presentation (Andreas)
- Desktop carries equal weight with phone; added to CLAUDE.md as hard UX rule 11, and 1920x1080 joins the screenshot viewports in 10.2.
- The M2 review looked like a window: a framed picture strip between header and content. Andreas would prefer a seamless page where the landscape flows into the site, but the window stays a valid option. Next: real variants side by side (window, seamless band, full-bleed Home) at 1920, 1440, 390 and 360, then his pick. Stage proportions were already an open section 12 item.
- The car in the scene: Andreas said to continue with the plan without commenting on the car. Recorded as not yet explicitly confirmed.
- Variants built on the real Den render with real UI (Instrument Sans, Syne), at 1920x1080, 1440x900, 390x844 and 360x800; images in `art/renders/home/variants/` (not in git):
  - A, window: header, then the landscape as a framed band, then content.
  - B, seamless band: the header floats on the sky, the sky starts exactly at Mist so the top edge disappears, the ground fades into Mist at the bottom, content continues on Mist.
  - C, full screen (Home only, as CLAUDE.md section 3 allows): the hero text sits in the sky, which is a CSS gradient on the Mist token and not photo, so text stays on a solid surface; the landscape fills the lower 60% and fades into the page.
  - Recommendation: C on Home, B on the other stops. Both use the same seamless sky and fade, and the landscape band keeps the same size; only where the page heading sits changes (above the landscape on Home, below it elsewhere). Cost: the persistent stage moves vertically between Home and the other stops, which needs a transform-based move during navigation. Pending Andreas.
- For a seamless top the grade must not touch the sky: `composite.mjs` now grades the layers on a transparent canvas and draws them over an untouched sky gradient (top pixel checked: exactly Mist, 238 245 243).
- At 360 px the wordmark at 0.12em tracking plus the motion pill overflow by 19 px. M3 header rule: below 380 px use 0.06em tracking and a tighter pill (checked: no overflow).
- Still to do for C and B to be sharp on 2x screens: render the stage at about 1300 px tall (currently 500 px, upscaled), and frame the camera with more ground under the road so the fade into Mist does not eat into the verge.

## 2026-11-17: Andreas's calls after M1, and the M2 tooling check

### Calls by Andreas
- Go for M2, given after seeing the M1 spike and the Claude Design canvas. The M1 exit criteria are not all met: Andreas has not yet reported a drive preset or direction, so the defaults (preset b, mode turn) stay until he does, and real-phone numbers are still missing from `PERF.md` (low priority per Andreas). Proceeding on his explicit go.
- Hue: Andreas leans towards direction B (misty green-grey) after the flat canvas mockups. CLAUDE.md 10.3 says a hue is judged on the real landscape, so it is confirmed on the M2 render. Proposed (not yet agreed): the three M2 grades become three variants within green, each with its accent, instead of A/B/C.
- Logo and brand will be redone later by Andreas. Not an M2 input: the wordmark stays a text placeholder.

### M2 tooling check
- Blender 5.2.2 LTS is reachable through the MCP for Blender addon 1.8. Its protocol is 15 while the server expects 16 (`uvx mcp-for-blender install-addon` updates it). Code execution, scene info and capture work.
- The addon's asset libraries (Poly Haven, Sketchfab, Poly Pizza) and its 3D generators are all off, and Blender's "Allow Online Access" is off. Not blocking: Poly Haven assets come straight from its public API (https://api.polyhaven.com) and are loaded from disk.
- Cycles on the RTX 4060 Laptop GPU with OptiX works: a 1280x720, 64-sample RGBA PNG with transparent film rendered in 7.3 s. Shadow catcher, holdout, Z and mist passes exist; numpy 2.3.4 is available inside Blender; view transform is AgX. The check left the Cycles compute device preference on OptiX (the probe cycled through device types, so the earlier value was overwritten).
- Poly Haven (CC0) covers the landscape: 700+ outdoor HDRIs (134 overcast, 331 morning-afternoon), fir and pine trees and saplings (`fir_tree_01`, `pine_tree_01`, the `pine_forest` collection), shrubs, grass, rocks, asphalt and verge textures. It has no usable car (only `covered_car`).
- Car, free options:
  - Sketchfab (public search API, downloadable, CC-BY or CC0): mostly game-quality low poly with fictional names, or look-alikes of real models (Mercedes T1, Citroen H, Ford LTD wagon). Downloading needs a Sketchfab account token.
  - BlenderKit (public search API, free, `royalty_free`): high-poly and photoreal, but nearly all real brands (Ford Mustang, Audi R8, Mercedes EQS, VW Beetle). Needs a free account and its addon. The `royalty_free` terms are not verified yet.
  - Conclusion: no free model found that is both photoreal and unbranded. Options for Andreas: a paid generic or fictional model, a debadged free real model (its design stays recognizable), or a game model with rebuilt materials (quality risk at 2x density). The car type itself is still open (CLAUDE.md section 12).

### Car: type and source (Andreas, same day)
- Type: station wagon first choice; a sedan or coupe is acceptable.
- Source: a free real model, debadged (logos, plates and wheel-centre badges removed). Andreas accepts that the design stays recognizable. Downloads go through his Sketchfab account.
- Provenance rule: a CC-BY label only counts if the uploader made the model. Models whose description says they were ripped or exported from a game are excluded, whatever the label. Excluded on that basis: 2009 Skoda Superb, Ford Focus Sedan and Subaru Legacy Wagon (all "from a GTA SA mod", BHP3D), 2023 BMW M3 Touring by adrianaflak09 ("Model from Need For Speed Unbound").
- Shortlist shown to Andreas (Sketchfab, CC-BY, no rip mentioned, provenance otherwise unverified): Volvo V60 Polestar (myedsu, 53k faces), BMW 3 Touring E46 (speedmodel, 1.2M), Audi RS 6 Avant C8 (Car2022, 234k; its description reads like a game data sheet), Mercedes C-Class Estate (SLBofficial, 1.1M, no description), BMW M4 G82 coupe (SLBofficial, 1.5M), Roadjack Wagon (TinoD2, own work based on a 1970s Holden, 371k).
- CC-BY means the author is credited: a row in `ASSETS.md` and a visible credits line on the site.

### Home stop scene, first look-dev pass
- Camera derived from the M1 stage: car length = 0.44 stage heights and wheels at 7% from the bottom give a frame 10.5 m tall at the car. Car at 40 m, 91 mm lens (vertical sensor fit), camera 3.2 m high and level, lens shift puts the horizon 37.5% from the bottom. A level camera with shift keeps verticals straight in every layer.
- Layer depths (camera distance) and their parallax factors relative to the road: front 27 m (1.48), road and verge 31 to 66 m (1.0), meadow and tree line 64 to 340 m with the trees at 120 to 170 m (about 0.3), hills 340 to 950 m (about 0.06), ridge 1.2 to 3 km (about 0.02). The M1 placeholder factors (0.06, 0.18, 0.5, 1, 1.5) get updated to these when the art goes into the stage.
- Why so far: with a camera this low, anything taller than 3.2 m sits above the horizon. A tree line closer than about 120 m hides everything behind it, so the far layers must be big and far (hills about 100 m, ridge about 300 m above the plain) to show above it.
- Ground planes span depth, so a rigid layer slides a little against reality during the drive. Accepted for the spike; each layer's far edge ends in grass so the cut does not read as a line.
- Haze and grade are applied after rendering, in `art/scripts/composite.mjs`: haze per layer from its distance (1 - exp(-d / 1100 m)), then one shared luminance-to-palette ramp for every pixel. This keeps one look across all passes and lets the three green variants come from the same renders.
- Not solved yet: horizontal tiling of the transit loop (each layer must repeat with a period equal to the frame width at its depth), the Home landmark (Poly Haven has no house), and in-layer depth haze (constant per layer for now).
- Fixes found while looking at the passes: layers that are invisible to the camera still cast shadows, so ground meshes of two layers must not overlap (the meadow now starts 0.5 m behind the far verge and dips below it); every layer's ground must cover the frame width at its far edge, or the layer behind shows through at the sides.
- Pipeline: `art/scripts/render_layers.py` (in Blender) renders 5 layers plus the car pass at 2000x500, 96 samples, in about 50 s on the RTX 4060. `art/scripts/composite.mjs` builds the graded stills and stage crops (desktop 3.2:1 with the car at 40%, mobile 1.25:1 at 50%). `art/scripts/review.mjs` puts real UI under them at 390x844, 360x800 and 1440x900.
- Three green variants for Andreas to choose from, same renders, different shared grade and accent: "mist" (neutral grey-green, amber accent #A45A14), "den" (cooler pine, red-orange #B4432A), "mos" (warmer olive, ochre #8F5A12). Computed contrast, all AA: text on ground 13.9 / 15.5 / 14.1, muted 5.8 / 6.4 / 6.1, white on accent 5.2 / 5.6 / 5.8, accent as focus ring on ground 4.7 / 5.0 / 5.2.
- Known gaps in this first pass: renders are 500 px tall, so the 450 px desktop band is not sharp on a 2x screen (final exports need 2 densities); the light reads overcast with no visible key direction; the car is still one piece (wheels, body and shadow need separate sprites for the drive).

### Car picked: Volvo V60 Polestar (Andreas, same day)
- Imported at real size (4.63 x 2.07 x 1.48 m with mirrors) into `art/home/home.blend` and debadged (see `ASSETS.md`). A faint outline of the front emblem stays in the grille after two removal passes; it is not visible from the side-on camera, so it is left (revisit only if a camera ever sees the front).
- First side-on test (Cycles, 100 mm lens at 18 m, eye height 1.2 m, shadow catcher, misty morning HDRI): 1600x900 at 128 samples in about 14 s. The car sits right with a contact shadow, but the paint reads flat and matte. Next: a proper car paint (clear coat, metallic flake) and a darker graphite that fits the green grade.
- Art files: `/art/assets/`, `/art/**/*.blend` and `/art/renders/` stay out of git because they are large binaries. Assumption, to revisit: a backup of the .blend outside git (or Git LFS) once the scene is worth keeping.

### Blender MCP update
- Addon updated from 1.8 (protocol 15) to 2.0 (protocol 16) with `uvx mcp-for-blender install-addon` and reloaded in the running Blender. On Windows the installer crashes while printing its success message (cp1252 console); run it with `PYTHONIOENCODING=utf-8`.
- Poly Haven and Sketchfab are switched on. These switches are scene properties, so they live in the .blend file and must be set again in the M2 scene file. Sketchfab needs Andreas's API token in the addon preferences; Claude does not enter tokens.

## 2026-11-17: Milestone 1 motion spike, build decisions

Andreas approved the M0 plan and said to start M1 (phone: Samsung Galaxy S26; "don't worry too much about phones").

### Dependencies (all dev-only; the shipped JS is SvelteKit and Svelte runtime, 44.5 KB gzip for `/nl`)
Scaffolded with `sv` 1.4.0 (minimal template, TypeScript). Versions as installed, license, release date:
- `@sveltejs/kit` 3.2.0, MIT, 2026-11-10: framework (section 7).
- `svelte` 5.57.3, MIT, 2026-10-26: framework (section 7).
- `vite` 8.3.8, MIT, 2026-11-11, and `@sveltejs/vite-plugin-svelte` 7.3.1, MIT, 2026-09-23: build tool required by SvelteKit.
- `@sveltejs/adapter-static` 4.0.1, MIT, 2026-10-29: static output (section 7).
- `tailwindcss` and `@tailwindcss/vite` 4.3.5, MIT, 2026-11-06: styling (section 7).
- `vitest` 4.1.12, MIT, 2026-10-15: unit tests for the drive model; replaces nothing.
- `@playwright/test` 1.65.1, Apache-2.0, 2026-11-13: smoke tests and captures (section 10.2).
- `svelte-check` 4.7.8, MIT, 2026-11-01, and `typescript` 6.0.3, Apache-2.0, 2026-04-16: type-checking. TypeScript 7.0 exists but the scaffold pins 6; SvelteKit 3 requires at least 6.

### SvelteKit 3 specifics found while building (not in the M0 notes)
- Config lives in `vite.config.ts` (`sveltekit({ adapter })`); there is no `svelte.config.js`.
- `$lib` is replaced by `#lib/*` subpath imports in `package.json`. TypeScript needs the extension: `#lib/stops.ts`, `#lib/stage/state.svelte.ts`.
- Param matchers live in one `src/params.ts` that exports `params = defineParams({...})` from `@sveltejs/kit/params` (a function returning the value or `undefined`, or a Standard Schema).
- Hook types (`Handle`, `sequence`) come from `@sveltejs/kit/hooks`, not `@sveltejs/kit`.
- Sources: installed types `node_modules/@sveltejs/kit/types/index.d.ts`, `src/exports/params/index.js`, `src/core/params.js`.

### Drive and stage
- Drive model: a spring toward the target with acceleration, braking and top-speed limits, integrated in fixed 1/240 s steps (frame-rate independent, unit-tested at 30/60/120 fps). Positions in stage heights so the drive covers the same number of car lengths on every screen. Not `svelte/motion` Spring: it exposes no velocity.
- Virtual road: the target stop is placed 6 H ahead (constant duration). On a retarget, stops that are not on screen are dropped; a stop already on screen is driven past.
- Default variant: preset `b`, mode `turn` (the car turns to face an earlier stop). Both are spike switches; Andreas picks after trying them.
- Sky colour per stop crossfades with opacity, smoothed (time constant 0.25 s) so a dropped stop never pops.
- The drive starts in `beforeNavigate`; a failed or cancelled navigation retargets back to the current page.
- Hidden tab or stage scrolled out of view: the drive snaps to its end and the loop stops.
- Motion preference: a stored choice wins; with no stored choice the OS `prefers-reduced-motion` setting decides. An inline script in `app.html` applies it before first paint. A reduced-motion user can opt in with the toggle.
- The toggle sits in the stage's top-right corner: in the header it pushed the nav to two lines at 360 px.
- Content swap: Svelte `in:fade` 150 ms, no `out`, no View Transitions API (see M0 research).
- Programmatically focused headings (`tabindex="-1"`) get no focus ring; real controls keep `:focus-visible`.

### Deviations from the M0 plan
- No separate Tier 0 poster image in M1: the server-rendered DOM stage already is a static first paint with flat shapes. The poster matters for LCP once real imagery exists, so it moves to M2.
- No mini route map or slim strip on scroll yet; that is foundation work (M3).
- `<html lang="nl">` is static for now; `%lang%` via `transformPageChunk` comes with English in M3. Done in M3 (entry above).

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

### LCP: the scene can be the LCP element (rule changed in CLAUDE.md section 9 on 2026-11-20)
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

The dated entries above hold the reasons. So they are not proposed again:

- Drifting haze as CSS layers over the stage (2026-11-22): cost frames in every form tried.
- Engine idle vibration, a pulsing light at the phone box, moving grass (2026-11-22): need the controller to hand over to CSS, or layers of their own.
- Pinned sections and loose playful shapes from gsap.com (2026-11-28): scroll hijacking, and not this site.
- A tab title that reacts to the drive (2026-11-17): clashes with SvelteKit's route announcer.
- Driving the car yourself (2026-12-03): Andreas chose a clickable scene instead.
- Sound (2026-12-03): Andreas chose a silent site.
- A turn on the spot after five quick clicks (2026-12-03): touches the drive logic for a joke.
- An embed of Spotify or YouTube in the radio (2026-12-03): adds another party, against the privacy page.
