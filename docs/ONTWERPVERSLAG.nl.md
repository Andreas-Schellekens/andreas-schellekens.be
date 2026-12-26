# Ontwerpverslag: andreas-schellekens.be

UI/UX, individuele opdracht. Andreas Schellekens.

- Live: https://andreas-schellekens.be
- Code: https://github.com/Andreas-Schellekens/andreas-schellekens.be
- Inhoud en structuur: [`CONTENT.md`](../CONTENT.md). Voor een coding agent: [`AGENTS.md`](../AGENTS.md).

> Claude stelde dit verslag samen uit de logboeken van het project (`docs/PROCES.nl.md`, `docs/VARIANTS.md` en `DECISIONS.md`) en uit mijn antwoorden op zijn vragen. De keuzes zijn van mij.

## 1. Voor wie is de site, en wat moet de bezoeker doen?

Twee soorten bezoekers:

- **Een recruiter of docent**, die wil zien wat ik kan: beweging, afwerking, snelheid.
- **Een klant van Schellekens Digital**, mijn webbureau, die wil zien wat ik kan bouwen.

De toets voor allebei: binnen 30 seconden, op een telefoon, begrijpen wat ik gebouwd heb, zonder de scène aan te raken.

Wat de bezoeker moet doen: de route volgen. Elke pagina is een stop op een roadtrip (Home, Over mij, Projecten, Contact) en eindigt met één knop die naar de volgende stop rijdt. De laatste stop is Contact: daar staat mijn mailadres.

Waarom een auto: de site is een roadtrip, en de auto verbindt de vier stops. Klik je verder, dan rijdt hij naar de volgende.

![De dag over de vier stops, van ochtend tot schemering](variants/light/day-across-four-stops-desktop.webp)

## 2. Welke richtingen heb ik verkend, en waarom deze?

Voor elke visuele keuze liet ik Claude twee of drie echte varianten bouwen, naast elkaar op telefoon en desktop. Ik koos. De volledige lijst (een twintigtal keuzes) staat in [`docs/VARIANTS.md`](VARIANTS.md); dit zijn de drie die de richting bepaald hebben.

### Richting 1: de kleur van de hele site

Drie tinten op de echte render, met de echte interface erboven: Mist, Den en Mos.

![Drie kleurtinten: mist, den, mos](variants/hue/hue-grades-den-mist-mos.webp)

Gekozen: **Den**. Dat groen sprak me aan. Ik wou een sereen gevoel, zoals een mistige herfstwandeling in een naaldbomenbos. Het wijkt af van het blauw van mijn webbureau, maar het landschap en de interface lezen als één wereld. Eén accent erbij (Gloed) voor wat licht geeft en voor de hoofdknop.

### Richting 2: waar het landschap op de pagina staat

A een venster, B een naadloze band, C het volledige scherm op Home.

![Opstelling A, B en C op desktop](variants/presentation/presentation-a-b-c-desktop.webp)

![Opstelling A, B en C op telefoon](variants/presentation/presentation-a-b-c-phone.webp)

Gekozen: **C op Home, B op de andere stops**. In A zag het landschap eruit als een venster in de pagina, en ik wou een naadloze overgang. Ontwerp C vond ik prachtig, daar ben ik mee verdergegaan.

### Richting 3: het designsysteem bovenop de render

a: de pagina neemt het licht van de stop over. b: a, plus een wegmarkering en verkeersborden. c: b, plus materiaal uit de scène (een donkere band met het gebouw van de stop).

![Looks a, b en c op Over mij](variants/design-looks/design-looks-a-b-c-about-1440.webp)

![Looks a, b en c op Contact](variants/design-looks/design-looks-a-b-c-contact-1440.webp)

Gekozen: **c**. Claude raadde b aan en vond de band van c een risico als hij overal zou staan. Ik vond c erg geslaagd en koos die toch; de regel werd: hoogstens één band per stop.

### Nog verkend

| Wat | Varianten | Gekozen |
| --- | --- | --- |
| Het landschap aankleden | zoals het was, met mist, met Kempense herkenningspunten, met allebei | allebei |
| Het herkenningspunt van Topobinder | een werkplaats, een tankstation, een stationnetje | het tankstation |
| Schemering bij Contact | drie manieren binnen één kleurtint | een gloed in het accent |
| Een lange projectlijst | drie indelingen | per soort |
| De routestrook na het scrollen | een balk, een balk met landschap, een zwevende pil | de pil op telefoon, de balk op desktop |

![Het landschap in vier varianten](variants/landscape/landscape-variants.webp)

![Het herkenningspunt van Topobinder: a, b, c](variants/station/station-a-b-c-desktop.webp)

### Waarom lettertype, kleur en ruimte bij de bezoeker passen

- **Kleur.** De rust van die mistige boswandeling zit in één groentint, van bijna wit tot bijna zwart, dezelfde als in de mist en de bomen. Zo lezen beeld en knoppen als één plaats. Er is maar één andere kleur, het oranjerood van een achterlicht (Gloed), en die is er alleen voor licht en voor de knop die je verder brengt. Wie 30 seconden heeft, ziet dus meteen waar te klikken.
- **Lettertype.** Syne voor de titels: breed en een beetje eigenzinnig, en het komt uit mijn eigen merk. Instrument Sans voor de tekst, gekozen na een vergelijking met IBM Plex Sans en Hanken Grotesk op de echte Home-pagina: rustig en vlot leesbaar op een telefoon. Een programmeurslettertype (monospace) wou ik nergens. Ik vind dat niet mooi en je ziet het al overal, en ik wou net uitblinken.
- **Ruimte.** Ik vind dat goede witruimte rust en professionaliteit uitstraalt. Er staat dus weinig op één scherm, met veel lucht ertussen, en tekst loopt nooit breder dan een vlot leesbare regel. Elke knop is minstens 44 px, omdat de eerste bezoeker op zijn telefoon kijkt.
- **Een nieuwe pagina past vanzelf**, omdat al die keuzes op één plaats staan (`@theme` in `src/app.css`) en een component er alleen namen uit gebruikt. De case over deze site kwam er op 23 december bij als één tekstbestand per taal en wat beelden, zonder een regel nieuwe opmaak.

### Hoe het landschap gemaakt is

Alles wat je op de weg ziet is een eigen render uit Blender, geen foto en geen beeld uit een AI-generator. De scènes zijn te groot voor de repo (380 MB per stuk); foto's ervan staan in [`docs/renders/`](renders/README.md). De auto is een bestaand 3D-model: [Volvo V60 Polestar (2013)](https://sketchfab.com/3d-models/504ce39150fe49c7979f702d5f0f8580) van myedsu, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), aangepast.

![De scène van Home van bovenaf in Blender: een filmdecor, alleen wat de camera ziet bestaat](renders/scene-in-blender.webp)

![Elke diepte is een aparte render; de site legt ze weer op elkaar](renders/layers.webp)

## 3. Mijn eigen keuzes, voor en na

Dit waren geen keuzes uit een lijstje: ik zag iets, zei wat er mis was, en de site veranderde. En soms koos ik iets anders dan wat Claude aanraadde.

### Het werk op Home: niet wat Claude aanraadde

Home vertelde wie ik ben, maar toonde niets van wat ik maak. Claude bouwde drie looks: a, borden langs de weg; b, een lijst met grote namen; c, een donkere band met een rij die je opzij duwt. Claude raadde a aan. Ik koos c. Ik vond a te druk, want er was al heel wat te zien op de site. Look c is een stuk rustiger, en dat had de site naar mijn mening nodig.

![De drie looks voor het werk op Home: a, b en c](variants/home-work/sheet-1440.png)

### De kaarten in het handschoenkastje

In het handschoenkastje lagen drie echte Pokémonkaarten, want die verzamel ik. Alleen heb ik geen licentie voor die tekeningen. Claude maakte drie looks voor eigen kaarten: a, de renders van de site; b, een getekende kever in drie stadia (Bug, Feature, Legacy); c, kaartruggen met hoogtelijnen. Claude raadde b aan, omdat een foto op dat kleine formaat minder goed leest. Ik koos a. Ik vond de renders leuker, ze passen echt bij de site en ze waren er al. De donkere beelden zijn daarna wat lichter gemaakt.

![De drie looks voor de kaarten: a, b en c](variants/glovebox-cards/sheet-1440.webp)

### Geen formulier op Contact

Claude merkte op dat een contactformulier een foutstatus beter zou tonen dan iets anders op de site. Ik koos ervoor om het niet te doen. Op Contact staan mijn mailadres, LinkedIn en GitHub.

### De skills: van een lijst naar een wegwijzer

De lijst met skills was saai geworden en paste niet meer bij de rest van de site. Uit drie looks koos ik a, de wegwijzer.

| Voor | Na |
| --- | --- |
| ![De skills als lijst op een paneel](variants/skills/skills-now-1440.webp) | ![De skills als wegwijzer](variants/skills/skills-a-1440.webp) |

### Geen vlakke tekeningen

De eerste schetsen waren vlakke tekeningen (svg), en dat was niet wat ik bedoelde. De site ging daarna de fotorealistische weg op, met renders uit Blender en een Volvo V60 zonder logo's.

### De 404 mag meer durven

Voor: de tekst naast een ingekaderde render. Ik vond dat een 404 gewaagder mag zijn, met de render over het volledige scherm.

| Voor | Na |
| --- | --- |
| ![404 met een ingekaderde render](variants/notfound/framed-1440.webp) | ![404 met de render als het hele scherm](variants/notfound/stuck-1440.webp) |

### "Onderweg": van kaartjes naar een echte autoradio

Ik vond de eerste twee looks saai en toonde een foto van een autoradio. Zo moest het eruitzien, maar dan netjes in de stijl van de site. Uit drie nieuwe looks nam ik een combinatie: de draaiknop van de eerste en de lijnen van de tweede.

| Voor | Na |
| --- | --- |
| ![Onderweg, look a: een donker dashboard](variants/onderweg/offroad-a-1440.png) | ![Onderweg met de autoradio](variants/assignment/onderweg-now-1440.webp) |

De looks waaruit ik combineerde:

| c: een hoofdunit | d: een tuner |
| --- | --- |
| ![Radio c](variants/onderweg-radio/radio-c-1440.webp) | ![Radio d](variants/onderweg-radio/radio-d-1440.webp) |

### Het scherm op Projecten

Mijn idee was een echt computerscherm waarop je de webpagina's ziet. Er waren twee varianten: mijn eigen bureaufoto met het scherm uitgesneden, of een monitor die ervoor gerenderd is. Ik koos de gerenderde monitor.

| Mijn bureaufoto | De gerenderde monitor (gekozen) |
| --- | --- |
| ![Het scherm in mijn bureaufoto](variants/showcase/desk-1440-1.webp) | ![De gerenderde monitor](variants/showcase/monitor-1440-1.webp) |

### Nog van mij

- **De auto moet rijden, niet schuiven.** Eerst schoof de auto vooruit zonder echt te rijden, en dat wou ik niet. Daarna kwamen er draaiende wielen, vering en een gerenderde keerbeweging.
- **Een rustige rit.** Ik wou een kalme rit, geen snelle. De aankomst ging van ruim 1 seconde naar ongeveer 2,4.
- **Desktop telt even zwaar als telefoon.** Elke controle gebeurt op 360, 390, 1440 en 1920 px.
- **Eén knop per stop.** De knop start de rit naar de volgende stop en is er altijd. Dat is duidelijker.
- **Nooit een monospace-lettertype**, en drie kleuren: hoofdkleur, tweede kleur, accent.
- **Meer beweging.** Ik vond de site nog wat flauw. GSAP kwam erbij, met mijn akkoord dat de site daardoor iets zwaarder werd.
- **Een beetje humor, niet overdrijven.** De auto toetert stil, het kantoor zegt iets, in het handschoenkastje ligt een kassabon.

## 4. Wat ging er mis, en hoe heb ik het opgelost?

### De eerste meting haalde het budget niet

De grootste afbeelding kwam te laat in beeld (LCP boven 2,5 s). Oplossing: een statische poster van de stop als eerste beeld; de lagen van het landschap laden erna. Op de live site nu 2,0 tot 2,4 s (gemeten op 24 december). Lighthouse geeft 98 tot 99 voor snelheid en 100 voor toegankelijkheid, best practices en SEO (`PERF.md`).

### Drijvende mist: gebouwd, gemeten, verwijderd

Mooi, maar het kostte 2 tot 8 lange frames per 10 ritten. Dezelfde dag weer weggehaald.

### Een blok dat 48 px te laag hing, gevonden op de live site

Ik zag het zelf toen ik de live site bekeek. De oorzaak: posities werden gemeten terwijl de pagina nog verschoof. Opgelost, door een test gedekt, dezelfde dag live.

### De bewegingsknop deed niets, en de pagina versprong

Ook dit zag ik zelf, door de site te gebruiken: de bewegingsknop werkte niet meer, en bij het wisselen van project sprong de pagina ineens naar boven. De knop veranderde wel zijn tekst, maar de auto bleef rijden tot je herlaadde. En een klik op een tab deed de browser naar een onzichtbaar invoerveld bovenaan scrollen. Allebei opgelost en door een test gedekt. Tegelijk zei ik dat de projecten verstopt stonden; sindsdien staan de tabs boven de monitor, met een regel die zegt hoeveel projecten er zijn.

| Voor | Na |
| --- | --- |
| ![De tabs onder de monitor, zonder uitleg](variants/showcase-tabs/tabs-before-1440-top.webp) | ![De tabs boven de monitor, met het aantal](variants/showcase-tabs/tabs-above-1440-top.webp) |

### Een 404 die een jaar bleef hangen

Net na een deploy gaven vier nieuwe bestanden een 404. Na twee minuten waren ze er wel, maar een bezoeker die net dan kwam, had de fout een jaar lang in zijn browser bewaard. Nu is dat hoogstens een uur.

### Three.js: gevraagd en niet gedaan

Ik vroeg of three.js niet beter en spectaculairder was geweest. Spectaculairder wel, beter niet: een landschap in real time op een telefoon verliest de gerenderde look en de bibliotheek alleen is groter dan de eerste lading van de hele site.

### De controle tegen deze opdracht: klikzones en losse waarden

Bij het nalopen van de minimumeisen (2026-12-10) bleken twee dingen niet in orde.

- **Klikzones onder 44 px**: de taalknop en de bewegingsknop in de header, de links in de footer, de tabs van het scherm op Projecten. Nu is elke knop en link minstens 44 px hoog en breed, ook op 320 px.

Groen omlijnd is minstens 44 px, rood is kleiner. Links de live site voor de aanpassing, rechts erna.

| Voor | Na |
| --- | --- |
| ![De header op 390 px, voor](variants/assignment/header-before-390.png) | ![De header op 390 px, na](variants/assignment/header-after-390.png) |
| ![De footer op 390 px, voor](variants/assignment/footer-before-390.png) | ![De footer op 390 px, na](variants/assignment/footer-after-390.png) |

- **Losse waarden in de code**: 238 maten in rem, 108 in px, 17 kleuren en 58 losse Tailwind-waarden stonden in de componenten. Nu staat elke kleur, lettergrootte, afstand en breekpunt als token in één blok (`@theme` in `src/app.css`), met een naam die zegt waarvoor hij dient (`--color-accent`, `--color-night`, `--text-title-page`). Een script (`npm run check:tokens`) laat de controle falen als er weer een losse waarde bij komt. Schermafbeeldingen van elke pagina op zes formaten, voor en na, zijn pixel voor pixel gelijk: alleen de klikzones zijn gegroeid. Drie nieuwe browsertests meten elke knop en link op 320, 390 en 1440 px.

### Lange woorden en ontbrekende foto's

Bij de laatste controle (2026-12-24) kreeg de site inhoud die ze niet verwacht: een woord dat langer is dan het scherm, en foto's die niet laden. Alles bleef leesbaar op 200 % zoom en op 320 px, op twee dingen na. Een heel lang woord liep in elke titel uit beeld, en een ontbrekende foto op Home liet een gat achter. Nu breekt het woord af en blijft de plaats van de foto staan, met de beschrijving erin. Vijf nieuwe tests bewaken dat.

De foutpagina zelf bleek ook niet overal in orde. Op een klein of gekanteld scherm en op 200 % zoom stond de witte titel op de lichte mist, met een contrast van 1,1 op 1. De donkere waas achter de tekst hing aan het scherm en niet aan de woorden. Nu groeit ze met de tekst mee, en haalt elke tekst er de norm op twaalf schermformaten. Lighthouse meldde dit niet: dat meet geen tekst op een foto.

| Voor | Na |
| --- | --- |
| ![Een lange titel op 320 px, voor: afgesneden](variants/assignment/long-title-before-320.webp) | ![Een lange titel op 320 px, na: afgebroken](variants/assignment/long-title-after-320.webp) |
| ![De 404 op zes formaten, voor](variants/assignment/notfound-contrast-before.webp) | ![De 404 op dezelfde formaten, na](variants/assignment/notfound-contrast-after.webp) |
| ![Een ontbrekende foto op Home, voor: een gat](variants/assignment/missing-picture-before-390.webp) | ![Een ontbrekende foto op Home, na: een vlak met de beschrijving](variants/assignment/missing-picture-after-390.webp) |

### Een test met echte mensen

Medestudenten hebben de site in de les getest. Dat was in orde, en ik kreeg goede feedback. Twee punten onthield ik:

- **De skills waren nog rommelig.** Ik heb de lijst op Over mij vervangen door de wegwijzer. De voor en na staan hierboven, bij "De skills: van een lijst naar een wegwijzer".
- **Kan de radio liedjes spelen?** Dat vroegen ze. Het antwoord is nee, vanwege de auteursrechten. Op de radio staan alleen titels en artiesten. Een ingebedde muziekspeler viel eerder al af: die komt van een externe partij, en mijn site laadt nu niets van buiten.

### Wat nog open staat

- Een ronde met een schermlezer.
- Ritmetingen op een Android-telefoon uit de middenklasse; ik heb er geen.
- De screenshots van Topobinder tonen mijn eigen app, maar op de kaarten daarin staan tekeningen van The Pokémon Company. Daar is geen licentie voor (`ASSETS.md`).

## Gebruikte AI-tools en modellen

| Tool | Waarvoor |
| --- | --- |
| **Claude Code** (Anthropic), met de modellen Claude Fable 5.2, Claude Opus 5.5, Claude Opus 5.6 en Claude Sonnet 5.5 | Plannen, de code schrijven, varianten bouwen, tests en metingen draaien, de logboeken bijhouden. Elke commit vermeldt het model |
| **Blender**, aangestuurd door Python-scripts die Claude schreef (deels via de Blender MCP) | De renders van het landschap, de auto, de gebouwen, de monitor en de 404. Geen gegenereerde beelden: de modellen en texturen zijn CC0 of CC BY (`ASSETS.md`) |
| **Unslop** (een skill voor Claude) | Teksten en design nalopen op wat naar AI klinkt |
| **Impeccable** (een plugin voor Claude) | Een review van het design: toegankelijkheid en afwerking |
| Playwright en Lighthouse (geen AI) | Browsertests, schermafbeeldingen op vier formaten, metingen |

Mijn rol: het concept (de auto en de roadtrip), elke keuze uit de varianten, de inhoud over mezelf en mijn werk, testen op mijn eigen telefoon en laptop, en het akkoord voor elke stap. Wat Claude deed en wat ik besliste staat per datum in `DECISIONS.md` en samengevat in `docs/PROCES.nl.md`.
