---
title: Topobinder
slug: topobinder
year: 2026
status: live
kind: own
role: Ik maakte alles zelf.
summary: Zoek een Pokémon-kaart en zie meteen de trendprijs op Cardmarket. Met een account leg je kaarten in binders en volg je wat ze waard zijn.
problem: "De vorige versie was traag, omdat ze op een slechte API steunde. Ik gebruikte ze zelf niet, terwijl ik dat wel wou."
approach: "Ik herbouwde de app in Rust en SvelteKit. Het moeilijkste was de data: de kaarten en de prijzen komen uit verschillende bronnen, en elke kaart moet bij de juiste prijs terechtkomen. Is die koppeling niet zeker, dan toont Topobinder geen prijs."
tech:
  - Rust
  - SvelteKit
result: "Een razendsnelle webapp voor verzamelaars van Pokémon-kaarten: catalogus, binders, prijsverloop, prijsstijgers en grading."
metrics:
  - label: kaarten in de catalogus
    value: "20.965"
    source: topobinder.com, 23 december 2026
  - label: sets, van 1996 tot nu
    value: "186"
    source: topobinder.com, 23 december 2026
  - label: antwoordtijd van de server
    value: 30 tot 40 ms
    source: Lighthouse, drie metingen op 23 december 2026
links:
  - label: topobinder.com
    href: "https://topobinder.com"
cover:
  src: /cases/topobinder/cover.avif
  alt: "De startpagina van Topobinder: je verzameling, in kaart."
  width: 1600
  height: 1000
screen:
  src: /projects/screens/topobinder.avif
  alt: "De startpagina van Topobinder."
  width: 1376
  height: 997
media:
  - src: /cases/topobinder/catalogue.avif
    alt: "De catalogus van Topobinder: een zoekveld, filters en een raster van Pokémonkaarten met hun prijs."
    width: 1280
    height: 800
    caption: "De catalogus: zoeken en filteren op set, type, zeldzaamheid en prijs."
  - src: /cases/topobinder/card.avif
    alt: "Een kaart in Topobinder: de afbeelding, de gegevens en een grafiek van de Cardmarket-prijs."
    width: 1280
    height: 800
    caption: "Een kaart met haar gegevens en het verloop van de prijs."
  - src: /cases/topobinder/trends.avif
    alt: "De pagina Prijsstijgers van Topobinder: twee lijsten met kaarten die het sterkst stegen en daalden."
    width: 1280
    height: 800
    caption: "Prijsstijgers: wat deze week het sterkst steeg of daalde."
  - src: /cases/topobinder/grading.avif
    alt: "De pagina Grading van Topobinder: vier stappen, met een vak om een foto van de voorkant te kiezen."
    width: 1280
    height: 800
    caption: "Grading: een inschatting van de staat van een kaart op basis van foto's."
featured: true
order: 1
---

## Elke dag nieuwe prijzen

Waar ik het meest trots op ben, is de price refresh. Elke dag neemt Topobinder de nieuwe prijslijst van Cardmarket over, dus je ziet bij een kaart altijd een recente trendprijs in euro.

De app houdt die prijzen ook bij, sinds 16 november 2026. Daardoor zie je hoe de prijs van een kaart verloopt, en welke kaarten het sterkst stijgen of dalen.
