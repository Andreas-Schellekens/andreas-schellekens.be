# Performance log

Measurements per milestone. Budgets are in CLAUDE.md section 9. Newest first.

## 2026-11-17: real Home art in the stage, presentation C and B

Environment as in M1 below. Build served by `vite preview`. Reproduce: `npm run build`, `npx vite preview --port 4175`, then `npm run first-view -- http://localhost:4175 /nl` and `npm run capture`.

### First view (Home, `/nl`; `/nl/over-mij` gives the same numbers)

Phones throttled like Lighthouse mobile (150 ms RTT, 1.6 Mbit/s, 4x CPU); desktop not throttled. "First view" is every response that started before the load event.

| Viewport (DPR) | Images, first view | Images loaded after load (for the drive) | LCP | LCP element | Budget (images) |
|---|---|---|---|---|---|
| 360×800 (3) | 190 KB, 11 files | 280 KB | 1468 ms | front layer slice | 350 KB |
| 390×844 (3) | 190 KB, 11 files | 280 KB | 1292 ms | front layer slice | 350 KB |
| 1440×900 (2) | 617 KB, 21 files | none | 88 ms (no throttling) | front layer slice | 700 KB |
| 1920×1080 (1) | 470 KB, 21 files | none | 116 ms (no throttling) | front layer slice | 700 KB |

Same for every viewport: fonts 63 KB (two variable latin files), initial JS 47.3 KB gzip (`npm run size`, budget 70 KB), CSS 5.7 KB gzip.

How the image weight got there (2x desktop started at 1.36 MB):
- Rows of a layer that nearer layers always cover, whatever the parallax offset, are not exported (the ridge keeps 216 of 550 rows).
- AVIF with 4:2:0 chroma; quality 50 for 1x and 32 for 2x (artefacts are half as big on a 2x screen; checked side by side at 1:1).
- Ridge and hills ship one density (they are soft with haze); the tree layer's high-density copy is 1.5x.
- Portrait phones (aspect up to 4:7) skip the two slices per layer they cannot see when parked until the load event (blank `<source>`, removed after load). Native `loading="lazy"` was tried first and failed both ways: phones loaded the clipped slices anyway and desktop held back visible slices until after load.

Decoded image memory, all slices of all layers: about 14 MB at 1x and about 38 MB at 2x (width × height × 4 bytes). The second copy of each tile uses the same URLs and the same decoded image.

### Drive frame times, 10 drives per viewport (3 interrupted), 4x CPU

| Viewport (DPR) | Mean fps | Lowest drive fps | p95 interval | Max interval | Frames > 32 ms | Slowest interaction |
|---|---|---|---|---|---|---|
| 360×800 (3) | 60.1 | 59.94 | 16.8 ms | 33.4 ms | 2 | 32 ms |
| 390×844 (3) | 60.0 | 59.56 | 16.8 ms | 33.4 ms | 2 | 24 ms |
| 1440×900 (1.5) | 60.1 | 60.06 | 16.8 ms | 33.4 ms | 1 | 40 ms |
| 1920×1080 (1) | 60.1 | 59.96 | 16.8 ms | 33.4 ms | 1 | 56 ms |

Same pattern as M1: the frames over 32 ms fall right after a click, when the new page renders.

### Not measured yet
- **Compositor and raster cost of the real images.** Headless Chromium runs frames at a synthetic 60 Hz, so the GPU work of moving 40 image slices does not show in these numbers. This needs the phone run (and a desktop trace with the GPU), and it is the main open performance risk of the image stage.
- **Real phone, Lighthouse, screen reader.** Still open from M1.

## 2026-11-17: M1 motion spike, placeholder art (commit `adfc9c4` + HUD fallback)

Environment: laptop with Ryzen 7 8845HS, RTX 4060 Laptop, 31 GB RAM, Windows 11. Playwright 1.65.1 with Chromium headless shell 159.0.8154.6. CPU throttled 4x via the DevTools protocol. Preset `b`, mode `turn`. Reproduce with `npm run capture` (writes `captures/`).

### Initial JavaScript

| Page | Files | Raw | Gzip | Budget |
|---|---|---|---|---|
| `/nl` (all stop pages are identical) | 16 | 112.1 KB | 44.5 KB | 70 KB |

Measured with `npm run size` (modulepreload links plus bootstrap imports, gzip level 9).

### Drive timing (simulation, `drive.spec.ts`)

| Preset | Arrival within 0.01 H | Car fully at rest |
|---|---|---|
| a (soft) | 1.45 s | about 1.8 s |
| b (standard) | 1.25 s | about 1.8 s |
| c (snappy) | 1.05 s | about 1.7 s |

The loop keeps running for roughly 2.0 s per drive (measured in the browser): after arrival the body pitch settles and the sky crossfade finishes. Interrupted drives run 2.9 to 3.1 s in total.

### Frame times, 10 drives per viewport (3 of them interrupted after 300 ms), 4x CPU

| Viewport (DPR) | Mean fps | Lowest drive fps | p95 interval | Max interval | Frames > 32 ms | Stage callback p95 / max | Slowest interaction |
|---|---|---|---|---|---|---|---|
| 360×800 (3) | 60.1 | 60.07 | 16.8 ms | 33.3 ms | 1 (frame 4) | 1.5 / 2.0 ms | 24 ms |
| 390×844 (3) | 60.1 | 60.01 | 16.8 ms | 33.3 ms | 2 (frames 3, 4) | 1.6 / 2.2 ms | 24 ms |
| 1440×900 (1.5) | 60.1 | 59.57 | 16.8 ms | 33.4 ms | 2 (frame 4, one drive) | 1.5 / 2.6 ms | 32 ms |

Reading:
- The stage's own work per frame stays under 2.6 ms even at 4x throttling.
- Every frame over 32 ms falls 3 to 4 frames after a click, which is when SvelteKit renders the new page. It is one dropped frame (33.3 ms is two vsync intervals). Most of these happen on the first navigation of a session. The section 9 rule "no frame over 32 ms" is therefore missed by one frame under 4x throttling; the cause is the page render, not the drive.
- Click to new heading: under 100 ms (smoke test); 8 ms measured once in the browser pane.
- Layout shift over load plus three navigations: under 0.01 (smoke test threshold).

### Not measured yet, and why
- **Real phone.** Andreas has a Samsung Galaxy S26, which is a flagship, not the mid-range phone section 9 asks for. Its numbers will be optimistic; the 4x throttled runs above stand in for a mid-range device until one is available.
- **Compositor cost.** Headless Chromium schedules frames at a synthetic 60 Hz, so raster and composite work does not show in these intervals. The phone run covers that.
- **LCP and Lighthouse.** Meaningless with flat placeholder shapes; measured in M2 with real imagery.
- **Screen reader pass.** Not done in M1.

### How to measure on a phone
1. `npm run build`, then `npm run preview:lan` and open `http://<laptop IP>:4173/nl?perf` on the phone (same Wi-Fi).
   Or, more precise: connect over USB, open `chrome://inspect` on the laptop, forward port 4173, and open `http://localhost:4173/nl?perf` on the phone. That also allows a Performance trace from the laptop.
2. Drive 10 times, interrupt 3 of them, then tap "kopieer json" in the panel (on plain http the JSON appears in a text box instead).
