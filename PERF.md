# Performance log

Measurements per milestone. Budgets are in CLAUDE.md section 9. Newest first.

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
