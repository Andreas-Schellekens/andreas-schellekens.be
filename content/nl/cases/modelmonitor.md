---
title: Modelmonitor
slug: modelmonitor
year: 2026
status: live
kind: own
role: "Ik bepaalde wat de monitor moest tonen, koos het ontwerp en stuurde het bij. Claude Code schreef de code."
summary: "Een 3D-beeld van mijn eigen pc terwijl hij AI-modellen draait, getekend met echte metingen."
problem: "Ik draai AI-modellen op mijn eigen pc in plaats van in de cloud. Dat gaat verrassend vlot, zo haalt een model van 35 miljard parameters ongeveer 60 tokens per seconde op een videokaart met maar 12 GB geheugen. Zo'n model vult dat geheugen wel bijna helemaal, de rest ervan draait vanop het gewone geheugen. Ik wou dus kunnen zien wat er gebeurt, zonder dat het meekijken zelf de boel vertraagt."
approach: "Er zijn eerst drie werkende prototypes gemaakt. De derde vond ik meteen het tofst, daar zie je de pc zelf in 3D. De eerste was een stuk soberder maar wel veel duidelijker, met gewone meters en cijfers. Uiteindelijk heb ik ze gecombineerd: de pc staat in het midden en de meters staan errond, met een lijn naar het onderdeel waar ze bij horen."
tech:
  - Node.js
  - WebGL2
  - JavaScript
  - LibreHardwareMonitor
  - llama.cpp
  - LM Studio
  - Claude Code
result: "Een monitor die mijn pc in 3D toont, met de meters errond. Meekijken doe ik meestal vanop mijn laptop, zodat de pc zelf zo weinig mogelijk doet."
metrics: []
links: []
cover:
  src: /modelmonitor/demo.avif
  alt: "Mijn pc in 3D met errond meters voor CPU, GPU, geheugen en SSD"
  width: 1280
  height: 749
demo:
  src: /modelmonitor/demo.html
  title: "Demo van de modelmonitor, een opname van een echte sessie"
  open: Open de demo
media: []
featured: true
order: 4
---

## Alles is echt

Elke beweging hangt vast aan een meting. De kleur is de temperatuur, de ring is het gebruik en de fans draaien mee met hun echte toerental. Die van de videokaart staan stil tot de kaart warm genoeg is. In de demo wordt ze maar 47 °C, daar zie je ze dus niet draaien. Elk woorddeel dat het model schrijft, vliegt van de videokaart naar de strook vooraan. Als er iets niet gemeten wordt, zoals de temperatuur van de radiator, dan blijft het gewoon grijs. Doet de pc niets, dan is het beeld ook rustig.

## Warm is niet altijd een probleem

In het begin gaf de monitor al een melding zodra de processor boven 85 °C ging. Dat klopte eigenlijk niet, want die van mij is gemaakt om tot 95 °C te draaien. Zolang zijn kloksnelheid hoog blijft, is er dus niks aan de hand. Daarom staat de kloksnelheid nu naast de temperatuur en komt er pas een melding als hij te heet wordt of echt begint te vertragen. Een aparte sensor voor dat vertragen was er niet, de monitor leidt het dus af uit de temperatuur en de kloksnelheid.

## De pc doet zo weinig mogelijk

De pc stuurt enkel cijfers door en het tekenen gebeurt op het toestel waarop je kijkt, bij mij meestal mijn laptop. Er zit geen framework achter. De server is gewone Node zonder extra pakketten en het 3D-beeld komt uit een eigen WebGL-renderer van ongeveer 140 regels. Vanop een ander toestel kan je alleen kijken, bedienen kan enkel op de pc zelf.

## Wat er misging

Toen ik de monitor voor het eerst live zag, was het beeld nogal pixelig. Ik vond dat eigenlijk wel iets hebben, maar het bleek een fout te zijn. In rust tekent de monitor bewust minder beelden per seconde, en de regeling die de kwaliteit bewaakt dacht daardoor dat het toestel te traag was. Ze zette de scherpte dan steeds lager. Nu houdt ze rekening met het gekozen tempo.

Wat ik nog een minpunt vind, is dat de monitor voor één pc gemaakt is. De sensoren staan vast in de code, op een andere pc moet je die dus eerst aanpassen.

## Hoe dit gemaakt is

De code is geschreven met Claude Code. Ik heb bepaald wat de monitor moest tonen, het ontwerp gekozen en bijgestuurd, en het resultaat op mijn eigen hardware bekeken.

De demo hierboven is een opname van een echte sessie. Je kan het beeld draaien, inzoomen op een meter en de geschiedenis openen.
