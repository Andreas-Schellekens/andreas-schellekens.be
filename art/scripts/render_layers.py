"""Render every depth layer of a stop as its own RGBA pass, plus the car pass.

Run inside Blender with the stop's .blend open:
    exec(open(r"<repo>/art/scripts/render_layers.py").read())

Each layer pass shows only that layer's collection to the camera. The other
layers stay in the scene for shadows and bounce light, so all passes share one
light by construction. The car pass shows only the car; the road surfaces turn
into shadow catchers so the car's contact shadow lands in the car pass, not in
the road layer (the car moves, the road does not).
"""

import os
import time

import bpy

LAYERS = ["L_ridge", "L_hills", "L_trees", "L_road", "L_front"]
ROAD_CATCHERS = ["road_asphalt", "road_lines", "verge_near", "verge_far"]
SAMPLES = int(os.environ.get("LAYER_SAMPLES", "96"))

scene = bpy.context.scene
out_dir = bpy.path.abspath("//../renders/" + scene.name + "/")
os.makedirs(out_dir, exist_ok=True)


def layer_objects(name):
    return list(bpy.data.collections[name].all_objects)


def show_only(visible_layers, car_visible):
    for name in LAYERS:
        for ob in layer_objects(name):
            ob.visible_camera = name in visible_layers
    car = bpy.data.collections["car"]
    car.hide_render = not car_visible


def set_catchers(enabled):
    for name in ROAD_CATCHERS:
        ob = bpy.data.objects.get(name)
        if ob:
            ob.is_shadow_catcher = enabled
            ob.visible_camera = True if enabled else ob.visible_camera


def render(path):
    scene.render.filepath = path
    start = time.time()
    bpy.ops.render.render(write_still=True)
    return time.time() - start


scene.render.engine = "CYCLES"
scene.cycles.device = "GPU"
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.color_depth = "8"

timings = {}
set_catchers(False)
for name in LAYERS:
    show_only({name}, car_visible=False)
    timings[name] = render(out_dir + "layer_" + name[2:] + ".png")

show_only(set(), car_visible=True)
set_catchers(True)
timings["car"] = render(out_dir + "layer_car.png")

set_catchers(False)
show_only(set(LAYERS), car_visible=True)
print("rendered to", out_dir)
print({k: round(v, 1) for k, v in timings.items()})
