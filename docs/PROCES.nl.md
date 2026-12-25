# Proces: hoe dit portfolio gemaakt is, en wie wat besliste

De Nederlandse versie van `docs/PROCESS.md`. Wie de ene aanpast, past ook de andere aan.

Een overzicht van het proces achter andreas-schellekens.be, geschreven voor iemand die het moet beoordelen (een leerkracht) en er niet bij was. Het is op 2026-12-03 samengesteld uit vier bronnen, zodat elke bewering na te gaan is:

- **De drie chatsessies** met Claude Code waarin de site gebouwd is: "Motion en visual spike planning" (2026-11-17 tot 2026-11-20), "M4 project setup" (2026-11-20 tot 2026-11-25) en "Site animaties toevoegen" (2026-11-28 tot 2026-12-03). De berichten van Andreas staan er letterlijk in, zoals hij ze typte, met typfouten.
- **`DECISIONS.md`**: het logboek van elke keuze met de reden, geschreven op de dag zelf (84 gedateerde items, in het Engels).
- **De git-geschiedenis**: 162 commits tussen 2026-11-17 en 2026-12-23, op `main` (tot 2026-12-04 op branch `m1-motion-spike`).
- **`PERF.md`**: elke meting, met hoe ze gemeten is.

Wat dit bestand niet doet: het voegt geen nieuwe feiten toe. Waar iets een inschatting van Claude is en niet vastligt, staat dat erbij.

## 1. Hoe het werk georganiseerd was

- **Een geschreven opdracht voor er code was.** `CLAUDE.md` bevat het concept (een roadtrip met de auto, elke pagina is een stop), elf harde UX-regels, prestatiebudgetten, een lijst van open beslissingen die alleen Andreas mag nemen (sectie 12) en mijlpalen met eindcriteria (sectie 11). De eerste commit is die opdracht (`49fba17`).
- **De eerste sessie begon zonder code.** De eerste instructie van Andreas: "Werk in plan mode en schrijf geen code". Hij vroeg een plan, een lijst van wat hij zelf moest aanleveren, en alles in de opdracht dat niet klopte met de actuele documentatie van SvelteKit, Svelte 5, Tailwind v4 en de View Transitions API, met een bron per punt. Hij sloot af met "Beslis niets uit sectie 12 zelf." Het resultaat is `docs/PLAN.md` en het onderzoek van 2026-11-17 in `DECISIONS.md`.
- **Risico eerst.** De mijlpalen zetten het onzekere vooraan: eerst een bewegingsproef met vlakke plaatshouders (werkt een auto die tussen echte pagina's rijdt?), dan een visuele proef (ziet een gerenderd landschap met een auto er goed uit?), en pas daarna de site zelf.
- **Varianten voor elke visuele keuze.** Voor een visuele keuze werden twee of drie echte varianten gebouwd en naast elkaar getoond op telefoon en desktop, met een aanbeveling; Andreas koos. Deel 3 somt ze allemaal op, met de beelden die bewaard zijn in `docs/variants/`.
- **Meten, dan beslissen.** De budgetten staan in `CLAUDE.md` sectie 9. Wat een meting niet haalde, is weer verwijderd (deel 5).
- **Rolverdeling.** Andreas bepaalde het concept, nam elke keuze in deel 3 en 4, leverde de inhoud aan en testte op zijn eigen telefoon en laptop. Claude Code schreef de code, bouwde de Blender-scenes via scripts, draaide de tests en metingen en hield de logboeken bij. Andreas keurde elke stap goed voor de volgende begon ("Ja, start M3", "Ja, sluit M3 af", "Commit en deploy").

## 2. Tijdlijn

| Datum | Wat er gebeurde | Bewijs |
| --- | --- | --- |
| 2026-11-17 | Plan en onderzoek zonder code. Bewegingsproef: een blijvende scene die tussen echte URL's rijdt en onderbroken kan worden. Visuele proef: een Blender-scene met een Volvo V60 zonder logo's. Kleur "Den", lettertypes, opstelling C. Mijlpalen 1 en 2 afgesloten | `docs/PLAN.md`; commits `49fba17` tot `2a8e53c` (16 die dag) |
| 2026-11-18 | De auto moet rijden, niet schuiven: wielen, vering, bewegingsonscherpte. Een rustiger rit. Begin van een gerenderde keerbeweging | `e2a0529`, `7275634`, `933af8c` |
| 2026-11-19 | Keerbeweging goedgekeurd; landschap met mist en Kempense herkenningspunten; diepte tijdens het rijden; goedgekeurd op zijn telefoon. Mijlpaal 3 start: inhoud uit Markdown met een schema, Engels, SEO | `018e3bd`, `a7af848`, `9f87ab1`, `833e904`, `279add1` |
| 2026-11-20 | Varianten van de routekaart; de eerste Lighthouse-meting vindt de LCP boven het budget; een statische poster als eerste beeld brengt hem eronder. Mijlpaal 3 afgesloten. Mijlpaal 4 start: beeld per stop, het Topobinder-station | `fa8901f`, `f91ddbe`, `e434085`, `1eb5f25`, `3dc26cf` |
| 2026-11-21 | Lichtstudie voor een dag van ochtend tot schemering; eigen beeld voor Contact en Over mij; herkenningspunten; het model voor cases; een review door een aparte sessie; Projecten per soort | 24 commits, `dd74b6b` tot `5d620e0` |
| 2026-11-22 | Routestrook; teksten overgenomen van de oude site; echte rollen en technologie van Andreas; unslop-ronde over tekst en design; een designsysteem uit drie looks; het A-logo; mist gebouwd en verwijderd | 18 commits, `c419d4b` tot `b1408a8` |
| 2026-11-23 en 24 | Een 404-pagina; de case Schellekens Digital; lange frames in de rit opgespoord met een bisect | `5ffefd9`, `3be33bc`, `a6e694a` |
| 2026-11-25 | Live op andreas-schellekens.be (Cloudflare), oude adressen doorverwezen | `bfc2363`, `2151e11` |
| 2026-11-28 | "Nog een beetje bland": GSAP en lossere bewegingsregels, beweging op elke pagina, gedeployed | `85fb683`, `dddf781` |
| 2026-11-29 | Andreas vraagt of Three.js niet beter was geweest. Antwoord en uitkomst in deel 4 | chat 3 |
| 2026-12-03 | Footer en privacypagina; een bug die hij op de live site vond opgelost; een klikbare scene en "Onderweg"; `CONTENT.md`, `docs/VARIANTS.md`, dit bestand | `92db3c8`, `2dbd3fa`, `bd51675`, `c3a2452` |
| 2026-12-10 | De site nagelopen tegen de minimumeisen van de schoolopdracht: elke klikzone naar 44 px, elke losse waarde in de componenten naar een token in één blok, een script dat dat bewaakt; `CONTENT.md` kreeg de sitemap met de redenen, `AGENTS.md` zegt waar tokens en componenten staan; een ontwerpverslag in ontwerp voor hem | `DECISIONS.md` 2026-12-10, `docs/ONTWERPVERSLAG.nl.md` |
| 2026-12-23 | Afwerkronde op zijn woord ("Alle stappen zijn goed begin maar"): zijn werk op Home in drie looks, de naamsvermelding voor het model van de auto, beelden voor gedeelde links, het verhaal van Topobinder uit zijn eigen antwoorden, een case over deze site. Dezelfde avond live gezet | de commits vanaf `4f3cccb`, `DECISIONS.md` 2026-12-23 |
| 2026-12-24 | De site en de repository naast de schoolopdracht gelegd, op zijn vraag. Foto's van de renders in `docs/renders/`; lange titels, ontbrekende foto's en de leesbaarheid van de 404 hersteld; het ontwerpverslag aangevuld. Wat er in de git-geschiedenis staat is nagekeken voor er iets openbaar wordt | `DECISIONS.md` 2026-12-24, `docs/renders/README.md` |
| 2026-12-25 | De case Modelmonitor: zijn eigen 3D-monitor voor AI-modellen, met een demo om mee te spelen. Tekst en demo kwamen uit het project zelf. Voor hij live ging: het lettertype in het bestand in plaats van bij Google, een start die meteen iets toont, en geen dag of uur van gebruik in beeld of in de code |

## 3. Keuzes uit varianten

Per rij: wat vergeleken werd, wat Andreas antwoordde en waar het beeld staat. De redenen staan in `DECISIONS.md` onder de datum. De paden beginnen in `docs/`.

| Datum | Keuze | Getoonde varianten | Zijn antwoord | Beeld |
| --- | --- | --- | --- | --- |
| 2026-11-17 | Auto | Gratis, echte automodellen (hij vroeg "een sation wagon/break een sedan of coupe zou ook nog kunnen, een gratis echt model") | "1 · Volvo V60" | licentie in `ASSETS.md` |
| 2026-11-17 | Kleurtint van de hele site | Drie tinten op de echte render met echte interface erboven: mist, den, mos | "ik vind dat groen wel iets hebben", daarna "Den" | `variants/hue/hue-grades-den-mist-mos.webp` |
| 2026-11-17 | Lettertype voor tekst, naast Syne voor titels | Voorgesteld samen met de kleuren waar hij om vroeg ("kan je me even een kleuren en fonts meegeven") | "Instrument sans" | `DECISIONS.md` 2026-11-17 |
| 2026-11-17 | Waar het landschap op de pagina staat | A een venster, B een naadloze band, C volledig scherm op Home | "Ontwerp C is prachtig, hier gaan we mee verder" | `variants/presentation/` |
| 2026-11-18 | Snelheid van de rit | Voorkeuzes a, b, c | "Ja de standaard is goed" (b, aankomst na ongeveer 2,4 s) | `PERF.md` 2026-11-18 |
| 2026-11-18 | Terugrijden | Een gespiegelde auto, altijd naar rechts rijden, of een gerenderde keerbeweging | "Echte keerbeweging" | commit `018e3bd` |
| 2026-11-19 | Het landschap aankleden | De scene zoals ze was, met mist, met Kempense herkenningspunten, met allebei | "Mist + Kempen" | `variants/landscape/landscape-variants.webp` |
| 2026-11-20 | Routekaart in de navigatie | Drie, achter `?map=a\|b\|c` | "c, kronkelweg" | commit `28422a6` |
| 2026-11-20 | Het herkenningspunt van Topobinder bij Projecten | a een werkplaats, b een tankstation, c een stationnetje | "B is een goede optie ja" | `variants/station/station-a-b-c-desktop.webp` |
| 2026-11-21 | Schemering bij Contact | Drie manieren om schemering te maken binnen één kleurtint | "c, accentgloed" | `variants/light/dusk-a-b-c-desktop.webp` |
| 2026-11-21 | Een lange projectlijst | Drie indelingen met voorbeeldgegevens | "c, per soort" | `variants/project-list/project-list-a-b-c-1440.webp` |
| 2026-11-22 | Routestrook na het scrollen | a een balk, b een balk met een strook landschap, c een zwevende pil | "c telefoon, a desktop" | `variants/route-strip/` |
| 2026-11-22 | Designsysteem bovenop de render | Looks a, b, c achter `?look=a\|b\|c` | "Ik vind C wel erg leuk" | `variants/design-looks/` |
| 2026-11-28 | Meer beweging | Drie opties, van alleen CSS tot GSAP met lossere regels | "zet gsap er maar in C dus" | `DECISIONS.md` 2026-11-28 |
| 2026-12-03 | Uiterlijk van "Onderweg" | a een donker dashboard, b lichte kaarten | "variant a is goed maar houd ook variant b bij" | `variants/onderweg/` |
| 2026-12-03 | De radio van "Onderweg" als echte autoradio | c een hoofdunit, d een tuner, e een scherm | "Combinatie van c en d dus het knopje van de eerste en de lijntjes van de tweede" | `variants/onderweg-radio/` |
| 2026-12-03 | Wat er in het handschoenkastje ligt | getekende voorwerpen, polaroids van zijn foto's, een mix | "de mix lijkt me erg leuk zoals een foto van men echte pc" | `variants/onderweg-glovebox/` |
| 2026-12-04 | De 404-pagina | de tekst naast een ingekaderde render, de render als het hele scherm | "de 404 zou gaver zijn dat de render echt full screen is voor een 404 kunnen wel iets gewaagder doen" | `variants/notfound/` |
| 2026-12-04 | Het scherm op Projecten | een monitor die ervoor gerenderd is, zijn eigen bureaufoto met het scherm uitgesneden | "De gerenderde monitor is erg nice doe die maar" | `variants/showcase/` |
| 2026-12-11 | De skills op Over mij, nadat hij de lijst "saai geworden" vond | a een wegwijzer met een bord per groep, b elke skill een nummerplaat, c een grote index in het titellettertype | "a wil ik" | `variants/skills/sheet-1440.png` |
| 2026-12-23 | Zijn werk op Home, een nieuw onderdeel | a reclameborden langs de weg, b een index van namen, c een donkere band met een rij die je opzij schuift | "Ik wil c" | `variants/home-work/sheet-1440.png` |
| 2026-12-24 | Eigen kaarten in het handschoenkastje, in plaats van drie Pokémonkaarten zonder licentie | a de renders van de site, b een getekende kever in drie stadia, c kaartruggen met de route | "Neem de renders" (a) | `variants/glovebox-cards/sheet-1440.webp` |

Drie keer verschilden de aanbeveling van Claude en zijn keuze. Voor het designsysteem las Claude look b als het systeem, en de band van c als "het volgende sjabloon" als hij overal zou staan (`DECISIONS.md`, 2026-11-22). Andreas koos c, en c is gebouwd. Voor zijn werk op Home raadde Claude a aan, de reclameborden (`DECISIONS.md`, 2026-12-23). Andreas koos ook daar c: a vond hij te druk, en de site had rust nodig. Voor de kaarten in het handschoenkastje raadde Claude b aan (`DECISIONS.md`, 2026-12-24). Andreas koos a: hij vond de renders leuker en ze passen bij de site.

## 4. Keuzes en correcties die van Andreas zelf kwamen

Dit waren geen keuzes uit een lijstje: hij zag iets, zei wat er mis was of wat hij wilde, en de site veranderde.

- **Het concept.** De auto en de roadtrip zijn zijn idee ("de auto is al een idee van mij", 2026-12-03). De reden voor een auto staat in de opdracht: zijn klanten zijn garages en transportbedrijven.
- **Geen vlakke illustraties.** Bij de eerste ontwerpschetsen: "Want zo svgs is wel echt niet wat ik bedoelde?" (2026-11-17). De site ging de fotorealistische weg op, met Blender-renders.
- **Drie kleuren, geen monospace.** "ik ben wel een fan van het 3 kleuren idee main,secondary en accent. Ook vind ik mono geen mooi font en wil ik niet dat het aan bod komt" (2026-11-17). Resultaat: Den, Mist en Gloed; de regel "nooit een monospace-lettertype" in `CLAUDE.md` sectie 4.
- **Desktop telt even zwaar als telefoon.** "het is voor mij heel belangrijk dat dit er ook gewoon echt goed uitziet op desktop noteer dit ook in claude.md" (2026-11-17). Resultaat: harde UX-regel 11, en elke controle op 1440 en 1920 px naast 360 en 390.
- **Een naadloos landschap.** "nu ziet het idee van de render eruit als een soort van venster alleen had ik graag een nadlooze site/overgang gehad" (2026-11-17). Dat leverde varianten B en C op.
- **De auto moet rijden, niet schuiven.** "de auto rijdt nu niet hij schuift verder dat is wel niet wat ik wil hebben. Ten tweede de auto flipt ineenkeer als je terug begint te rijden" (2026-11-17). Resultaat: draaiende wielen, vering en een gerenderde keerbeweging van 24 frames per kant.
- **Een rustige rit.** "nu gaat ie wel best snel ik heb liever een rustige ritje en niet snel snel" (2026-11-18). De aankomsttijd ging van 1,0 tot 1,5 s naar ongeveer 2,4 s; `CLAUDE.md` sectie 3 is aangepast.
- **De herkenningspunten.** "over mij een huis met werkplaats en dan een soort van kantoor war je ongeveer iemand ik kan zien werken, en contact een verlichte telefooncel" en daarna "voor dat huis is een silhouet in de raam al genoeg moet niks van persoon gemodeleerd worden" (2026-11-21).
- **Duidelijkere navigatie.** "ook wil ik die rij naar projecten weg, en gewoon start met rijden ofzo dat je naar de volgende stop gaat, de knop zal er dan altijd zijn dit is wat duidelijker" (2026-11-21). Resultaat: één knop per stop die verder rijdt.
- **De feiten over zijn werk.** Rollen, technologie en welk project school, eigen werk of klantenwerk is, komen van hem (2026-11-22, twee lange berichten), net als de correctie "binderbase bestaat niet meer, dit is voortaan topobinder.com" (2026-11-20). Waar hij niets gaf, toont de site niets: Topobinder heeft geen cijfer, en plaatshouders laten de controle voor de lancering falen (`npm run check:launch`).
- **Tegen tekst en design die naar AI klinken.** Hij draaide zelf een unslop-ronde over de teksten en vroeg hetzelfde voor het design: "Kan je ook unslop doen over het design zoals eyebrows onnodige italicized, onnodige opsommingen" (2026-11-22). Resultaat: commits `dd2d3e4` en `388de47`.
- **Een logo.** "een logo maken dat ook als favicon gebruikt kan worden gebaseerd op het schellekensdigital logo maar dan met dit kleurenthema en geen S maar een A" (2026-11-22).
- **De auto keert om op Home.** "als je terugrijdt naar het begin wil ik dat de auto automatisch omkeert als je daar aankomt, want je kan niet links naar home rijden" (2026-11-22).
- **Meer beweging, met kennis van de prijs.** "Ik vind de huidige site nog een beetje bland" (2026-11-28). Hij kreeg te zien wat het zou kosten en besliste: "het mag langer duren, van mij mag gsap er gerust bij het budget mag groter zolang de site niet ultra traag wordt". Twee regels in `CLAUDE.md` zijn op zijn woord losser gemaakt; twee bleven (geen scroll hijacking, niets nieuws beweegt in de scene tijdens een rit).
- **Three.js, gevraagd en niet gedaan.** "had three.js eigenlijk niet beter en spectaculairder geweest" (2026-11-29). Het antwoord in de chat: spectaculairder wel, beter niet voor deze site. Een landschap in real time op een telefoon verliest de gerenderde look, de bibliotheek alleen is groter dan de eerste lading van de hele site, en de rit zou opnieuw gebouwd moeten worden. 3D blijft een optioneel experiment op één stop (Tier 2 in `CLAUDE.md` sectie 5). Er is niets gebouwd, en het project heeft geen afhankelijkheid van Three.js. Of Tier 2 er komt, is nog altijd zijn open beslissing.
- **Een bug gevonden door de live site te gebruiken.** "jowww wat is hier aan de hand op de live site", met een schermafbeelding van een blok dat 48 px te laag hing (2026-12-03). De oorzaak is gevonden (posities gemeten tijdens een verschuiving), opgelost, door een test gedekt en dezelfde dag gedeployed (`2dbd3fa`).
- **Persoonlijkheid, met een grens.** Hij koos een klikbare scene, persoonlijke hoekjes en verborgen grapjes, geen geluid en niet zelf met de auto rijden, en bepaalde de toon: "Er mag wel een beetje humor aan de pas maar niet overdrijven" (2026-12-03).

## 5. Wat gebouwd en verwijderd is, of overwogen en geschrapt

De volledige lijst staat achteraan in `DECISIONS.md` ("Details considered and rejected"). Wat het meest zegt over het proces:

- **Drijvende mist over het landschap** (2026-11-22): gebouwd, gemeten in twee A/B-reeksen, bleek 2 tot 8 lange frames per 10 ritten toe te voegen, en dezelfde dag verwijderd (`4999ecc` erin, `82a394a` eruit).
- **De View Transitions API voor de rit** (2026-11-17): geschrapt na het lezen van de specificatie, omdat een pagina tijdens een overgang niet op invoer reageert en de rit op elk frame onderbroken moet kunnen worden.
- **Een gespiegelde auto bij het terugrijden**: het zonlicht zou aan de verkeerde kant staan; vervangen door een gerenderde keerbeweging.
- **Decoratieve sjabloongewoontes** (2026-11-22): labels in hoofdletters boven titels, nummers bij dingen zonder volgorde, rijen van drie gelijke kaarten.
- **Omkeren ter plaatse na vijf snelle klikken** (2026-12-03): geschrapt door Claude, omdat het voor een grapje aan de rijlogica raakt.
- **Een ingebedde muziekspeler in de radio** (2026-12-03): die zou een externe partij toevoegen, tegen wat de privacypagina zegt.

## 6. Hoe het gecontroleerd is

- **Geautomatiseerde tests**: 82 unit tests (`npx vitest --run`) en 92 browsertests met Playwright (`npm run test:e2e`), waaronder: elke pagina toont haar titel zonder JavaScript, een rit kan onderbroken worden, verminderde beweging zet de rit uit.
- **Prestaties, gemeten en gelogd** in `PERF.md`. Op de live site op 2026-11-25: LCP 1,88 tot 2,15 s (budget 2,5 s), Lighthouse Performance 99 tot 100, Accessibility, Best Practices en SEO 100.
- **Een review door een aparte sessie** (2026-11-21): een tweede sessie, die alleen mocht lezen, bekeek de code van de scene en meldde elf bevindingen; `DECISIONS.md` zegt wat er met elke bevinding gebeurd is.
- **Door Andreas zelf, op zijn eigen toestellen**: "Ziet en werkt heel goed op gsm" (2026-11-19), "op mijn S26 voelt het qua performance ook goed" (2026-11-18), en de bugmelding van 2026-12-03.
- **Eerlijk over wat niet gedaan is.** Nog open, zoals vastgelegd in `CLAUDE.md` sectie 13: een ronde met een schermlezer, ritmetingen op een Android-telefoon uit de middenklasse (hij heeft er geen: "ik heb geen mid range android", 2026-11-22), ritframes boven het budget op een vertraagde processor, de eerste JavaScript op 71,1 KB tegen een budget van 70 sinds "Onderweg", en Lighthouse is niet opnieuw gedraaid na het werk van 2026-12-03.

## 7. Waar het bewijs staat

| Wat | Waar |
| --- | --- |
| De opdracht, de regels en de huidige stand | `CLAUDE.md` (en `AGENTS.md`, de korte versie: waar de tokens en de componenten staan) |
| Elke keuze met de reden, per datum | `DECISIONS.md` |
| De varianten en hun beelden | `docs/VARIANTS.md`, `docs/variants/` |
| Wat de site zegt en wat er nog komt | `CONTENT.md` |
| Metingen | `PERF.md` |
| Elk beeld, model en lettertype met bron en licentie | `ASSETS.md` |
| Het eerste plan en de referentiesites | `docs/PLAN.md`, `docs/REFERENCES.md` |
| Het designsysteem | `docs/DESIGN-SYSTEM.md` |
| Het werk zelf, stap voor stap | `git log` |

Niet in de repository: de Blender-scenes (ongeveer 380 MB per stuk) en de vergelijkingsrenders op volle grootte staan op de laptop van Andreas; de chatsessies zelf worden door Claude Code op die laptop bewaard en kunnen geëxporteerd worden.
