# The renders

Every landscape, car and building on the site is an own render from Blender 5.2 (Cycles). The scenes (about 380 MB each) and the renders at full size (12 to 14 MB each) are too large for git and stay on Andreas's laptop. These are small pictures of them, made by [`art/scripts/previews.mjs`](../../art/scripts/previews.mjs).

## The four stops

One road, four places, one day: early morning, late morning, afternoon, dusk. These are the scene as the site shows it, without the interface.

![Home: the car parked beside a road sign in the morning mist](stop-home.webp)
![Over mij: a house, a workshop and an office behind the car](stop-about.webp)
![Projecten: the Topobinder filling station](stop-projects.webp)
![Contact: a lit phone box at dusk, the car's lamps on](stop-contact.webp)

## A film set

Only what the side camera sees exists. The camera stands 40 m from the car; behind the road lie a strip of trees, hills at 650 m and a ridge at 2.2 km. Seen from above (drawn flat, without light or textures; [`overview.py`](../../art/scripts/overview.py)), the set shows its edges. The car is blue here because that is the model's own paint; it gets its dark paint in the render.

![The Home scene from above in Blender: the road with the car, and the ground with the trees behind it](scene-in-blender.webp)

## One layer at a time

Every depth is a render of its own with a transparent background, from the same camera under the same sun, so the layers fit by construction. The site puts them back on top of each other and moves the near ones faster than the far ones: that is the parallax. The wheels are apart from the body, so they can turn.

![Nine layers: ridge, hills, trees, road, shadow, car, wheel, verge, foreground](layers.webp)

[`render_layers.py`](../../art/scripts/render_layers.py) renders them, [`grade.mjs`](../../art/scripts/grade.mjs) gives them the light and haze of the stop, [`export_stage.mjs`](../../art/scripts/export_stage.mjs) cuts them into the tiles in `static/stage/`.

## The car turns round

Driving back, the car makes a real turn: 24 renders one after the other, with a shadow each. A mirrored picture would have put the sunlight on the wrong side.

![Eight of the 24 frames in which the car turns round](car-turn.webp)

## The other things

The 404 page, the monitor on Projecten and the controller in the glovebox (24 sides, it turns under the pointer).

![The car stuck in the mud beside the road, for the 404 page](stuck.webp)
![A curved monitor without a brand](monitor.webp)
![Eight of the 24 sides of the game controller](controller.webp)

## Sources

The car is "[Volvo V60 Polestar (2013)](https://sketchfab.com/3d-models/504ce39150fe49c7979f702d5f0f8580)" by myedsu, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), changed: badges removed, other paint, lamps that light up. The trees, plants, ground, poles and the controller are CC0 models and textures from Poly Haven. The buildings, the phone box, the filling station and the monitor were built for this site by the scripts in `art/scripts/`. No picture was made by an image generator. Every source with its licence: [`ASSETS.md`](../../ASSETS.md).

What was tried and not chosen (the hue, the light, the landscape, the filling station) is in [`docs/VARIANTS.md`](../VARIANTS.md).
