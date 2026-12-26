# CONTENT.md: what is on the site, and what is still to come

One place to see, per page, what the site says today, where that text lives, and what is missing or planned. Update it in the same commit that adds, removes or plans content. Rules for content are in `CLAUDE.md` section 8: never invent facts about Andreas, his work or his clients.

Last updated: 2026-12-24.

## Sitemap: the order, and why

Drafted by Claude on 2026-12-10 from `CLAUDE.md` sections 1 and 2 and from `DECISIONS.md`, where Andreas's choices are logged; his to read and correct.

```
/nl                      Home          early morning
/nl/over-mij             Over mij      late morning
/nl/projecten            Projecten     afternoon
  /nl/projecten/topobinder
  /nl/projecten/schellekens-digital
  /nl/projecten/roadtrip
  /nl/projecten/modelmonitor
/nl/contact              Contact       dusk
/nl/privacy              Privacy       from the footer
(any other address)      404
```

English mirrors it: `/en`, `/en/about`, `/en/projects` (and its cases), `/en/contact`, `/en/privacy`. Dutch is the default; a page is in one language only.

Why this order:

1. **The site is one road, so the pages are in one line.** Four stops, in the order a visitor's questions come: who is this (Home), can I trust him and where does he come from (Over mij), what has he made (Projecten), how do I reach him (Contact). The route map in the header shows the same line, and every stop ends with one button that drives on to the next.
2. **The day runs along with it**, from early morning at Home to dusk at Contact, so the order can be felt and not only read. Contact is the destination: the last stop and the only dark page.
3. **Four stops and no more.** A visitor must understand what Andreas built within 30 seconds on a phone. A fifth top-level page would lengthen the road and the navigation; more work becomes a case under Projecten.
4. **Cases belong to Projecten.** The car stays parked there; a case is a room of that stop, not a stop of its own. Work that does not earn a page is one row on Projecten.
5. **Privacy and the 404 stand beside the road.** Privacy is linked from the footer of every page; nobody travels to it.
6. **No blog, no separate skills or CV page.** The skills are part of Over mij; the CV is a document Andreas sends, not a page.

## Per page: the goal, for whom, and the one message

Two kinds of visitor (`CLAUDE.md` section 1): a recruiter or teacher who wants to see craft, and an owner of a garage or transport company who arrives from Schellekens Digital and wants to see what Andreas can build. Drafted by Claude with the sitemap above; his to read and correct.

| Page, section | Goal | Mostly for | The one message |
| --- | --- | --- | --- |
| Home, hero | Say who this is and start the trip | both | I am Andreas, a student of Toegepaste Informatica and the founder of Schellekens Digital |
| Home, Dit heb ik gebouwd | Show the work before anything is explained | both | I built these three; look at them |
| Home, Hoe ik werk | Show that there is a method, in three steps | the owner | First I get clear what you need, then I build it and refine it step by step |
| Over mij, Onderweg | Show the person, not only the CV | both | There is someone behind this: a face, hobbies, a song on the radio |
| Over mij, traject | Give the background in time order | the recruiter or teacher | From curiosity to a degree in IT, learning by building |
| Over mij, waarom and ambities | Say what drives him and where he is going | the recruiter or teacher | I want problems that are technically hard and of real use |
| Over mij, skills (a signpost, a sign per group) | Reference material to check against a vacancy | the recruiter or teacher | What I work with, by group |
| Projecten, the screen | Show the work itself before any text about it | both | These sites exist and you can open them |
| Projecten, featured cases | Send the visitor into the strongest stories | both | Topobinder and Schellekens Digital are products I built and run; this site shows how I work |
| Projecten, the list per kind | Show the breadth: own work and school work | the recruiter or teacher | I have built in several stacks and in teams |
| Projecten, closing band | Turn an interested owner towards Contact | the owner | Your project could be next |
| A case page | Answer above the fold: what is it, what did I do, with what, what came of it | both | One product, my role in it, and its result |
| Contact | Make writing easy and say what to expect | the owner | Tell me briefly about your project; I answer within one to two working days |
| Privacy | Say plainly what the site stores | anyone who looks for it | No cookies, no trackers |
| 404 | Get a lost visitor back on the road with a smile | anyone | Wrong turn; here are the four stops |

## What can be operated, and what it does when something is missing

The interactive element of the assignment is **the screen on Projecten** (`Showcase.svelte`): a visitor picks a project and its site scrolls past on the monitor. It is chosen over a filter because there are eleven projects, few enough to see at once, and because looking at the work says more than sorting it.

| State | What the visitor gets |
| --- | --- |
| Start | The first project is chosen and says "1 / 6"; a line above the tabs says there are six and that you can pick one |
| Choosing | A tab, an arrow or the arrow keys. The chosen tab is dark, the count and the text under the monitor change, a screen reader is told the new project (a live region). The page does not move |
| Loading | The screen is dark and has its size already, so nothing jumps when the picture comes |
| Failed picture | The screen stays dark and shows what the picture would have shown; the name, the text and the link under it still work |
| Empty | No project with a picture: the whole section is left out, and the projects stand in the list below. One project: no tabs, no arrows, no count |
| Without JavaScript | The tabs still work (radio inputs and CSS); the arrows, which need a script, are hidden |

The other things to operate: the motion toggle (its label says on or off, the choice is kept), the radio and the glovebox on Over mij, the scene itself. An address that does not exist gets the 404: what happened, one button home, and the four stops. There is no form: contact goes by mail (Andreas, 2026-12-24).

## Still to supply by Andreas

| What | For | Status |
| --- | --- | --- |
| Dutch read-through after the unslop pass of 2026-12-04 (27 lines in 9 files, `DECISIONS.md`); a number behind "razendsnel", plain words for "sociale activatie" and "dynamische content", soft skills that are his own | every page | pass done, live since 2026-12-04 |
| Read-through of the glovebox items (his facts of 2026-12-03, wording by Claude) | "Onderweg" on Over mij | on the page, live |
| Up to 5 more songs or artists | the car radio in "Onderweg" on Over mij | one song supplied 2026-12-03 |
| A photo of himself, portrait format | "Onderweg" on Over mij | supplied 2026-12-03, on the page, live |
| His read of the 404's wording ("... en de auto zit vast in de modder", button "Takel me terug naar huis") and of the picture | 404 | built 2026-12-04, proposed wording |
| His read of the new texts of 2026-12-23 (wording by Claude): "Dit heb ik gebouwd" on Home, the Topobinder story, the case about this site, the stop of 2024 | Home, Projecten, Over mij | read and approved 2026-12-25, with the Modelmonitor case (role, result and English) |
| Which client may be shown, with the address of the site | Projecten; he said yes on 2026-12-23, no client is named anywhere yet | open |
| More screenshots or recordings | Topobinder and Schellekens Digital (`media` is empty) | open since 2026-11-23 |
| Read-through of the Schellekens Digital story | taken from schellekensdigital.be on 2026-11-23 | open |
| Whether Fieldcast's year (2026) is right | short project | open |
| The role of every project, and the kinds assumed for three projects | Projecten | open |
| Unslop pass and Dutch read-through of all copy | every page (section 8) | open |
| Read-through of the privacy text (written by Claude, not legal advice) | Privacy | open since 2026-12-03 |
| His read of the sitemap reasons and of the goal, audience and message per page (drafted by Claude from his logged choices) | this file, for the assignment | open since 2026-12-10 |
| The 3 to 4 cases besides Topobinder, with permission for client work | Projecten (section 12) | open |
| His read of the receipt in the glovebox (a joke slip of "Tankstation Topobinder": two coffees and a sandwich, 10,10; wording by Claude) | Over mij | built 2026-12-04, proposed wording |

## Tone

- First person singular, one language per page, plain and factual, short sentences.
- A little dry humour is welcome, never overdone (Andreas, 2026-12-03). It belongs in the playful spots (scene reactions, hidden jokes, the labels of "Onderweg", the 404), at most one per screen. The factual copy below stays as it is.
- No em dashes, no emojis.

## Home (`content/<locale>/home.md`)

| Part | What it says today | Missing or planned |
| --- | --- | --- |
| Hero | Name; "student Toegepaste Informatica en oprichter van Schellekens Digital" (the sentence on designing and building websites left the hero on 2026-12-04, Andreas; it stays in the meta description); buttons "Start met rijden" and "Contact" | - |
| Dit heb ik gebouwd (2026-12-23) | Topobinder, Schellekens Digital and Skolio with a picture and one sentence, a link to all projects; a dark band with a row that is pushed sideways (his pick) | - |
| Hoe ik werk | Three steps: strategy and structure, build and test, finish and improve | - |
| Scene | Early morning, a road sign in place of a landmark | The sign and the car react to a click |

## Over mij (`content/<locale>/about.md`)

| Part | What it says today | Missing or planned |
| --- | --- | --- |
| Mijn voorlopig traject in IT | Four stops: 2018 to 2024 (Sintclara College, Economie moderne talen), 2024 (curiosity, and the start at Thomas More), 2025 (learning by building), 2026 (Topobinder, Skolio, the Schellekens Digital site) | - |
| Waarom | Problems that are technically challenging and practically relevant; learns by designing, building and improving | - |
| Ambities | Strong full-stack developer; products many people use daily; later a technical lead | - |
| Skills | Front-end, back-end, API, data and AI, tools, soft skills, driving licence B | Confirmed by Andreas 2026-11-23 |
| Onderweg | His photo; a glovebox with four items (a till receipt as a joke, his pick of 2026-12-04; games: with a story like Elden Ring or that make you think like Satisfactory; cards: he collects Pokémon cards, and Topobinder comes from that; building and repairing PCs); a car radio with five presets: "Southern Nights" by Glen Campbell, "Come On Eileen" by Dexys Midnight Runners, "Banger hart" by Rob de Nijs, and two radio stations from GTA V, West Coast Classics and Non-Stop-Pop FM (all from Andreas, 2026-12-03; the band behind "Come On Eileen" was filled in by Claude and confirmed by him) | First section of the page (Andreas, 2026-12-03). The glovebox is a mix of drawn things and polaroids: the three items are things for now. In the glovebox the games item is a controller rendered in 3D that turns under the pointer (a retro pad for now), the cards item a fan of three cards made from the site's own renders (404, Topobinder, Contact; since 2026-12-24, look a of three, `docs/VARIANTS.md`). Hardware is a polaroid of his desk and PC (a provisional photo, his word). Still to supply: the final photo of his PC, if he wants another; a photo of his PC (and any other photo he wants in there), and his own wording of the items, which he finds not right yet. The sixth preset is free. |
| Scene | Late morning; house, workshop and office with a silhouette. A click on the building: a speech bubble with one of four short lines (`asides`) | Lines proposed by Claude, approved by Andreas on 2026-12-03 |

Personal, outside study and work: his photo, hobbies and one song in "Onderweg". No hometown or anecdotes.

## Projecten (`content/<locale>/projects.md`, `cases/`, `projects/`)

| Part | What it says today | Missing or planned |
| --- | --- | --- |
| Lead | "Een greep uit wat ik gebouwd heb, van live producten tot lopend teamwerk." | - |
| The screen (2026-12-04, deployed) | A monitor on which the sites of Topobinder, Schellekens Digital, Skolio, Broodkast and Flavor Chef scroll past, a tab each, with the name, one sentence, role, tech and a link. These are not in the list under it, which holds the school projects | A project joins with `screen` in its content file; the school projects have no picture yet |
| Case: Topobinder (own, 2026, live) | Pokémon card prices from Cardmarket and binders; rebuilt in Rust and SvelteKit; a cover and four pictures of the app (catalogue, a card with its price chart, price movers, grading). Since 2026-12-23: why the old version was slow, why the data was the hard part, the daily price refresh, and three numbers with a source | His read |
| Case: Schellekens Digital (own, 2026, live) | The one-person web agency, sites built by hand in Astro, the kintsugi story; a cover and four pictures of the site (the steps, the golden seam, the prices, the about page); featured (Andreas, 2026-12-04) | No metrics; story to be read through |
| Case: Deze site (own, 2026, live; 2026-12-23) | The road trip, the variants, what was his and what Claude Code did, two numbers with a source, four pictures; the sixth tab on the screen, which holds six at most | His read; measure the numbers again at the last deploy |
| Case: Modelmonitor (own, 2026, live; 2026-12-25) | His 3D monitor for the AI models on his own PC. The text is his, taken over paragraph by paragraph; at the top a demo to play with, a recording of a real session (`demo` in the content file, `CaseDemo.svelte`). A featured card under the screen: a wide picture of the thing itself, no site to scroll past | The role, the result and the whole English text are Claude's wording, for him to read |
| Short: Skolio (own, 2026) | School platform, Flutter and .NET, co-founder | Role and kind to confirm |
| Short: Broodkast (own, 2026) | Dutch Discord bot in Rust | A row, not featured (Andreas, 2026-12-04) |
| Short: Flavor Chef (school, 2026) | On the screen (Andreas, 2026-12-04): a cooking assistant with recipe search, tools and sources per answer; summary and tech taken from its own site | Role and year are his own (2026-12-04) |
| Short: Fieldcast (school, 2026) | ML web app, own models | Year to confirm |
| Short: Poutrel (school, 2026) | Group web app in the TALL stack | - |
| Short: Hyperdrive Festival (school, 2025) | Site for a fictional festival | - |
| Short: spuddy.be (school, 2025) | Sports buddy platform, an analytical role | - |
| Closing band | "Jouw project binnenkort?" with a link to Contact | - |
| Scene | Afternoon; the Topobinder filling station | A click on the station leads to the Topobinder case |
| Client work | None | He said yes on 2026-12-23; which client, and the address, are open |

## Contact (`content/<locale>/contact.md`)

| Part | What it says today | Missing or planned |
| --- | --- | --- |
| Lead and note | "Vertel kort over je project, timing en doelen."; replies within 1 to 2 working days | - |
| Links | E-mail, LinkedIn, GitHub | No form: Andreas decided against it (2026-12-24) |
| Scene | Dusk; a lit phone box | A click: the box rattles and the page moves to the links |

## Privacy (`content/<locale>/privacy.md`)

Eight short sections: cookies (none), analytics and trackers (none), what the browser remembers (the motion choice), hosting (Cloudflare), email, links to other sites, credits (the 3D model of the car), questions; the date it was last updated. It describes the site as built: analytics, a contact form, anything stored in the browser or loaded from another host changes this text. Nothing planned here stores data or adds another party.

## 404 (`src/lib/components/NotFound.svelte`, strings in `src/lib/i18n.ts`)

"Verkeerde afslag": the page does not exist or has moved "en de auto zit vast in de modder", the button "Takel me terug naar huis" (his line), the four stops, all of it standing on a render of the V60 stuck in the mud beside the road that fills the screen (his word, 2026-12-04: a 404 may dare more). The sentence and the English ("Tow me back home") are proposals for him to read. The turn-round sign and its joke are gone.

## Footer (`src/lib/components/SiteFooter.svelte`, strings in `src/lib/i18n.ts`, addresses in `src/lib/site.ts`)

The mark and the name, one line on who Andreas is, the four stops, mail, LinkedIn, GitHub, Schellekens Digital, the year, the link to the privacy page, which also holds the credit for the 3D model of the car (its licence asks for it, and for a way to find it: hence "credits" in the link).

## Play across the site (built 2026-12-03, deployed that day; `DECISIONS.md`)

- The scene answers a click: the car toots silently ("Tuut"), the sign on Home swings, the office at Over mij speaks, the station leads to the Topobinder case, the phone box rattles and the page moves to the contact links.
- Hidden: the key H, a line in the console.
- "Onderweg" on Over mij: see above.

## Sources

Where the content comes from. Images, models and fonts are listed one by one, with licence, in `ASSETS.md`.

| Content | Source |
| --- | --- |
| The copy of Home, Over mij, Projecten and Contact, in both languages | Andreas's earlier site at andreas-schellekens.be, read on 2026-11-22 at his word (`DECISIONS.md`), then an unslop pass on 2026-11-22 and 2026-12-04 |
| The Schellekens Digital case | His agency's site, schellekensdigital.be, read on 2026-11-23 |
| The Topobinder case | His own description, his answers of 2026-12-23 and the app at topobinder.com (its About page for the sources of the data) |
| The case about this site | `docs/PROCES.nl.md`, `DECISIONS.md` and `PERF.md`; wording by Claude |
| The Modelmonitor case | His own text and demo, handed over on 2026-12-25 by the session that built the monitor; role, result and the English by Claude |
| The short projects | His own descriptions; Flavor Chef's summary and tech from that project's own site |
| Onderweg (photo, hobbies, the song, the things in the glovebox) | Supplied by Andreas on 2026-12-03 and 2026-12-04; wording by Claude, for him to read |
| The card pictures in the screenshots of Topobinder | The app is his own; the artwork on the cards it shows is The Pokémon Company's. **There is no licence for it**; showing his app as it is was Andreas's decision (`ASSETS.md`). The cards in the glovebox are made from this site's own renders |
| The names on the radio | Titles and performers of real songs, and two radio stations from the game GTA V (Rockstar Games). Names only: no sound, no logo |
| The lines in the scene, the 404, the receipt | Proposed by Claude, approved or still to be read by Andreas (see the list at the top) |
| The privacy text | Written by Claude from what the site does; not legal advice |
| Screenshots of his sites (covers, the screen, case pictures) | Taken from his own live sites (`ASSETS.md`) |
| The landscape, the car, the buildings, the monitor, the 404 picture | Rendered in Blender from CC0 and CC BY sources (`ASSETS.md`) |
| Typefaces | Syne and Instrument Sans, self-hosted (`ASSETS.md`) |
