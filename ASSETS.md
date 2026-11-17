# Assets

Every asset shipped with the site: file, source, license, attribution, date. No row, no asset.

| File | Source | License | Attribution | Added |
|---|---|---|---|---|
| `static/favicon.svg` | Own work (placeholder) | Own | None | 2026-11-17 |
| `src/lib/stage/scene.ts` (inline SVG shapes, placeholder layers) | Own work (placeholder) | Own | None | 2026-11-17 |

## Art sources (M2)

Source files used to render the stop layers and car sprites. They stay out of git (`/art/assets/`, `/art/**/*.blend`); this table is how they are found again. Rendered images that ship get their own row above.

| Source asset | Used in | Source | License | Attribution | Changes | Added |
|---|---|---|---|---|---|---|
| Volvo V60 Polestar (2013) 3D model | `art/home/home.blend`, collection `car` | https://sketchfab.com/3d-models/504ce39150fe49c7979f702d5f0f8580 | CC BY 4.0 | "Volvo V60 Polestar (2013)" by myedsu, CC BY 4.0. Credit must also appear on the site. | Debadged: wheel-centre logos, plates and rear lettering removed; front emblem removed (a faint outline is left in the grille, not visible side-on); paint set to graphite for tests (original base colour 0.006, 0.287, 0.724) | 2026-11-17 |
| Kloofendal Misty Morning HDRI (2k) | `art/home/home.blend`, world lighting | https://polyhaven.com/a/kloofendal_misty_morning | CC0 | Greg Zaal, Poly Haven (not required) | None | 2026-11-17 |

Not shipped, not in git: the mood photos in `/references` (third-party, mood only; see `docs/REFERENCES.md`).
