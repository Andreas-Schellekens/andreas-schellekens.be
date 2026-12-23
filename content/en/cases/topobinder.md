---
title: Topobinder
slug: topobinder
year: 2026
status: live
kind: own
role: I made all of it myself.
summary: Look up a Pokémon card and see its Cardmarket trend price right away. With an account you put cards in binders and follow what they are worth.
problem: "The previous version was slow, because it relied on a bad API. I did not use it myself, though I wanted to."
approach: "I rebuilt the app in Rust and SvelteKit. The hardest part was the data: the cards and the prices come from different sources, and every card has to end up with the right price. When that match is not certain, Topobinder shows no price."
tech:
  - Rust
  - SvelteKit
result: "A very fast web app for collectors of Pokémon cards: catalogue, binders, price history, price movers and grading."
metrics:
  - label: cards in the catalogue
    value: "20,965"
    source: topobinder.com, 23 December 2026
  - label: sets, from 1996 until now
    value: "186"
    source: topobinder.com, 23 December 2026
  - label: server response time
    value: 30 to 40 ms
    source: Lighthouse, three runs on 23 December 2026
links:
  - label: topobinder.com
    href: "https://topobinder.com"
cover:
  src: /cases/topobinder/cover.avif
  alt: "The Topobinder home page, in Dutch: your collection, mapped out."
  width: 1600
  height: 1000
screen:
  src: /projects/screens/topobinder.avif
  alt: "The Topobinder home page, in Dutch."
  width: 1376
  height: 997
media:
  - src: /cases/topobinder/catalogue.avif
    alt: "The Topobinder catalogue, in Dutch: a search field, filters and a grid of Pokémon cards with their price."
    width: 1280
    height: 800
    caption: "The catalogue: search and filter by set, type, rarity and price."
  - src: /cases/topobinder/card.avif
    alt: "A card in Topobinder, in Dutch: the picture, its details and a chart of the Cardmarket price."
    width: 1280
    height: 800
    caption: "A card with its details and how its price moved."
  - src: /cases/topobinder/trends.avif
    alt: "The price movers page of Topobinder, in Dutch: two lists of the cards that rose and fell most."
    width: 1280
    height: 800
    caption: "Price movers: what rose or fell most this week."
  - src: /cases/topobinder/grading.avif
    alt: "The grading page of Topobinder, in Dutch: four steps, with a box to pick a photo of the front."
    width: 1280
    height: 800
    caption: "Grading: an estimate of a card's condition from photos."
featured: true
order: 1
---

## New prices every day

What I am most proud of is the price refresh. Every day Topobinder takes over the new Cardmarket price list, so a card always shows a recent trend price in euros.

The app also keeps those prices, since 16 November 2026. That shows how the price of a card moves, and which cards rise or fall the most.
