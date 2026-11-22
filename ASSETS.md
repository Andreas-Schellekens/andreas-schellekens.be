# Assets

Every asset shipped with the site: file, source, license, attribution, date. No row, no asset.

| File | Source | License | Attribution | Added |
|---|---|---|---|---|
| `static/favicon.svg` | Own work (placeholder) | Own | None | 2026-11-17 |
| `static/cases/topobinder/cover.{avif,webp}` (1280x800) | Screenshot of https://topobinder.com/ (Andreas's own product), 2026-11-22, the left 800x500 CSS px of the home page at 1440x900, 2x, Dutch. The crop leaves out the Pokémon card images and set logos shown at the right | Own site, own screenshot | None | 2026-11-22 |
| `static/cases/schellekens-digital/cover.{avif,webp}` (1280x800) | Screenshot of https://schellekensdigital.be/ (Andreas's own agency site), 2026-11-22, the first view at 1440x900, 2x | Own site, own screenshot | None | 2026-11-22 |
| `static/cases/broodkast/cover.{avif,webp}` (1280x800) | Screenshot of https://broodkast.schellekensdigital.be/ (Andreas's own Discord bot site), 2026-11-22, the first view at 1440x900, 2x. The text names VRT NWS, Twitch and Discord; no logos of theirs are in the picture | Own site, own screenshot | None | 2026-11-22 |
| `static/stage/home/*.avif`, `*.webp` (6 layer tiles in 4 slices, motion-blurred copies of 3 of them; the car in two poses, near lane heading right and far lane heading left, each with body, shadow and wheel sprites and a spin-blurred wheel; two U-turn sequences of 24 frames, car and shadow per frame (added 2026-11-19); 1x and 2x. Re-rendered 2026-11-19 with backlight, ground fog, telephone poles, poplars, broadleaf trees and a church tower. Plus the Tier 0 poster, added 2026-11-20: `poster-{back,front}-{phone,desktop}@1x`, the parked frame composited from the same tiles and car passes, split behind and in front of the road sign, in a phone and a desktop crop, 1x only) | Own render of `art/home/home.blend` (see Art sources below), exported by `art/scripts/export_stage.mjs` | Own work built from the CC0 sources and the CC BY car below | The car sprite is a render of "Volvo V60 Polestar (2013)" by myedsu, CC BY 4.0: credit on the site before launch | 2026-11-17 |
| `static/stage/projects/*.avif`, `*.webp` (6 layer tiles in 4 slices, motion-blurred copies of 4 of them, the Tier 0 poster, and the Topobinder station sprite, an own model built by `art/scripts/station.py`; rough stand-in for the Projecten stop, no car sprites of its own) | Own renders from `art/projects/projects.blend`, which `art/scripts/stop_projects.py` derives from `art/home/home.blend` (same sources as the Home row, minus the church and the telephone poles); the poster shows Home's car pass | Own renders; sources CC0 except the car model (CC BY 4.0) | Car model: "Volvo V60 Polestar (2013)" by myedsu, CC BY 4.0 (see Art sources) | 2026-11-20 |
| `@fontsource-variable/instrument-sans` 5.3.0 (latin and latin-ext, variable weight, bundled at build) | https://github.com/Instrument/instrument-sans via Fontsource | OFL-1.1 | Copyright 2022 The Instrument Sans Project Authors | 2026-11-17 |
| `@fontsource-variable/syne` 5.3.0 (latin, latin-ext and greek, variable weight, bundled at build) | https://gitlab.com/bonjour-monde/fonderie/syne-typeface via Fontsource | OFL-1.1 | Copyright 2019 The Syne Project Authors | 2026-11-17 |

## Art sources (M2)

Source files used to render the stop layers and car sprites. They stay out of git (`/art/assets/`, `/art/**/*.blend`); this table is how they are found again. Rendered images that ship get their own row above.

| Source asset | Used in | Source | License | Attribution | Changes | Added |
|---|---|---|---|---|---|---|
| Volvo V60 Polestar (2013) 3D model | `art/home/home.blend`, collection `car` | https://sketchfab.com/3d-models/504ce39150fe49c7979f702d5f0f8580 | CC BY 4.0 | "Volvo V60 Polestar (2013)" by myedsu, CC BY 4.0. Credit must also appear on the site. | Debadged: wheel-centre logos, plates and rear lettering removed; front emblem removed (a faint outline is left in the grille, not visible side-on); paint set to graphite for tests (original base colour 0.006, 0.287, 0.724) | 2026-11-17 |
| Kloofendal Misty Morning HDRI (2k) | `art/home/home.blend`, world lighting | https://polyhaven.com/a/kloofendal_misty_morning | CC0 | Greg Zaal, Poly Haven (not required) | Strength 0.45 since 2026-11-19 (was 1), so the sun has a direction | 2026-11-17 |
| Fir Tree 01 (3 variants, 1k textures) | `home.blend`, instanced on tree line, hills, ridge | https://polyhaven.com/a/fir_tree_01 | CC0 | Rico Cilliers, Rob Tuytel, Poly Haven (not required) | None | 2026-11-17 |
| Fir Sapling (3 variants, 1k) | `home.blend`, front layer | https://polyhaven.com/a/fir_sapling | CC0 | Rico Cilliers, Rob Tuytel, Poly Haven (not required) | Scaled 2.5 to 4x | 2026-11-17 |
| Grass Medium 01 (clumps, 1k) | `home.blend`, verges and verge edge | https://polyhaven.com/a/grass_medium_01 | CC0 | Rico Cilliers, Rob Tuytel, Poly Haven (not required) | None | 2026-11-17 |
| Shrub 02 (4 variants, 1k) | `home.blend`, far verge and front layer | https://polyhaven.com/a/shrub_02 | CC0 | Rico Cilliers, Poly Haven (not required) | None | 2026-11-17 |
| Asphalt 02 texture (2k) | `home.blend`, road | https://polyhaven.com/a/asphalt_02 | CC0 | Rob Tuytel, Poly Haven (not required) | Displacement unplugged | 2026-11-17 |
| Leafy Grass texture (2k) | imported, replaced by the procedural `meadow_proc` material | https://polyhaven.com/a/leafy_grass | CC0 | Charlotte Baglioni, Poly Haven (not required) | Unused for now | 2026-11-17 |
| Modular Electricity Poles (preset 02, 1k textures) | `home.blend`, collection `kempen_poles` in the road layer | https://polyhaven.com/a/modular_electricity_poles | CC0 | James Ray Cock, Poly Haven (not required) | Preset joined into one mesh, scaled to 7.2 m, wood darkened; wires are own curves | 2026-11-19 |
| Tree Small 02 (LOD1, 1k textures) | `home.blend`, collection `kempen_trees` in the tree layer | https://polyhaven.com/a/tree_small_02 | CC0 | Rico Cilliers, Poly Haven (not required) | Scaled 2.3 to 2.9x as broadleaf trees; three copies stretched and turned per poplar | 2026-11-19 |
| Syne (variable, `Syne[wght].ttf`), and a static Bold instance made from it with fontTools | `art/scripts/station.py`, the lettering on the Topobinder station | https://github.com/google/fonts/tree/main/ofl/syne | OFL-1.1 | Copyright 2017 The Syne Project Authors (https://gitlab.com/bonjour-monde/fonderie/syne-typeface) | Instanced at weight 700; the rendered lettering ships inside the station sprite and the Projecten poster | 2026-11-21 |
| Church (tower, spire, nave) | `home.blend`, collection `kempen_church` in the hill layer | Own model, built by `art/scripts/enrich_landscape.py` | Own | None | None | 2026-11-19 |
| Forest Ground 04 texture (1k) | `home.blend`, hills and ridge ground | https://polyhaven.com/a/forest_ground_04 | CC0 | Rico Cilliers, Rob Tuytel, Poly Haven (not required) | Darkened and shifted to green, displacement unplugged | 2026-11-17 |

Not shipped, not in git: the mood photos in `/references` (third-party, mood only; see `docs/REFERENCES.md`).
