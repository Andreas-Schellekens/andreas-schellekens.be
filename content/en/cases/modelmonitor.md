---
title: Modelmonitor
slug: modelmonitor
year: 2026
status: live
kind: own
role: "I decided what the monitor had to show, chose the design and steered it. Claude Code wrote the code."
summary: "A 3D view of my own PC while it runs AI models, drawn from real measurements."
problem: "I run AI models on my own PC instead of in the cloud. That goes surprisingly fast: a model of 35 billion parameters reaches about 60 tokens per second on a graphics card with only 12 GB of memory. A model like that does fill nearly all of that memory, and the rest of it runs from ordinary memory. So I wanted to be able to see what happens, without the watching itself slowing things down."
approach: "Three working prototypes were made first. I liked the third best straight away, because there you see the PC itself in 3D. The first was a lot plainer but much clearer, with ordinary gauges and numbers. In the end I combined them: the PC is in the middle and the gauges stand around it, each with a line to the part it belongs to."
tech:
  - Node.js
  - WebGL2
  - JavaScript
  - LibreHardwareMonitor
  - llama.cpp
  - LM Studio
  - Claude Code
result: "A monitor that shows my PC in 3D, with the gauges around it. I usually watch from my laptop, so the PC itself does as little as possible."
metrics: []
links: []
cover:
  src: /modelmonitor/demo.avif
  alt: "My PC in 3D with gauges around it for CPU, GPU, memory and SSD"
  width: 1280
  height: 749
demo:
  src: /modelmonitor/demo.html
  title: "Demo of the model monitor, a recording of a real session, in Dutch"
  open: Open the demo (in Dutch)
media: []
featured: true
order: 4
---

## Everything is real

Every movement is tied to a measurement. The colour is the temperature, the ring is the load and the fans turn at their real speed. Those of the graphics card stand still until the card is warm enough. In the demo it only reaches 47 °C, so you will not see them turn. Every piece of a word the model writes flies from the graphics card to the strip in front. When something is not measured, such as the temperature of the radiator, it simply stays grey. When the PC does nothing, the picture is calm too.

## Warm is not always a problem

At first the monitor gave a warning as soon as the processor went above 85 °C. That was not really right, because mine is made to run at up to 95 °C. As long as its clock speed stays high, nothing is wrong. That is why the clock speed now stands next to the temperature, and a warning only comes when it gets too hot or really starts to slow down. There was no separate sensor for that slowing down, so the monitor works it out from the temperature and the clock speed.

## The PC does as little as possible

The PC only passes on numbers, and the drawing happens on the device you are watching on, in my case usually my laptop. There is no framework behind it. The server is plain Node without extra packages, and the 3D view comes from a WebGL renderer of its own of about 140 lines. From another device you can only watch; controlling it is only possible on the PC itself.

## What went wrong

When I first saw the monitor live, the picture was rather pixelated. I actually quite liked that, but it turned out to be a mistake. At rest the monitor draws fewer frames per second on purpose, and that made the part that guards the quality think the device was too slow. It then kept lowering the sharpness. Now it takes the chosen pace into account.

What I still see as a drawback is that the monitor is made for one PC. The sensors are fixed in the code, so on another PC you have to change those first.

## How this was made

The code was written with Claude Code. I decided what the monitor had to show, chose and steered the design, and checked the result on my own hardware.

The demo above is a recording of a real session. You can turn the view, zoom in on a gauge and open the history.
