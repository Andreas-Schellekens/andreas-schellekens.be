"""Render every depth layer of a stop as its own RGBA pass, plus the car pass.

Run inside Blender with the stop's .blend open:
    exec(open(r"<repo>/art/scripts/render_layers.py").read())

Each layer pass shows only that layer's collection to the camera. The other
layers stay in the scene for shadows and bounce light, so all passes share one
light by construction. The car pass shows only the car; the road surfaces turn
into shadow catchers so the car's contact shadow lands in the car pass, not in
the road layer (the car moves, the road does not).

The car is split into sprites that move differently in the stage:
- car: the body, far wheels and brakes, with nothing in front of it. The near
  tyres and rims are left out (they spin); brake disc and calliper stay (the
  calliper does not turn).
- shadow: only the car's contact shadow on the road (shadow catchers, and only
  the car casts shadows), so it stays on the road while the body pitches.
- wheel: the front near wheel alone, shaded by the body (the shading differs by
  about 2% around the wheel, so it can rotate as one image). The rear wheel is
  the same sprite at the rear wheel's centre.
"""

import json
import os
import time

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

LAYERS = ["L_ridge", "L_hills", "L_trees", "L_road", "L_grass", "L_front"]
ROAD_CATCHERS = ["road_asphalt", "road_lines", "verge_near", "verge_far"]
# The car's shadow falls on the asphalt; the bumpy verges would add their own self-shadowing.
SHADOW_CATCHERS = ["road_asphalt", "road_lines"]
NEAR_WHEELS = {"front": "wheel FL.001_wheel ", "rear": "wheel FL.002_wheel "}  # tyre, rim, nuts
SAMPLES = int(os.environ.get("LAYER_SAMPLES", "96"))
PERCENT = int(os.environ.get("LAYER_PERCENT", "100"))  # lower for a quick look
ONLY = set(filter(None, os.environ.get("LAYER_ONLY", "").split(",")))  # e.g. "road,car"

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


def car_meshes():
    return [ob for ob in bpy.data.collections["car"].all_objects if ob.type == "MESH"]


def wheel_parts(key):
    return [ob for ob in car_meshes() if ob.name.startswith(NEAR_WHEELS[key])]


def frame_size():
    return scene.render.resolution_x * PERCENT // 100, scene.render.resolution_y * PERCENT // 100


def wheel_geometry(key):
    """Centre (px from the frame's top left) and radius (px) of a near wheel, from its tyre."""
    tyre = next(ob for ob in wheel_parts(key) if "tire" in ob.name)
    corners = [tyre.matrix_world @ Vector(c) for c in tyre.bound_box]
    centre = sum(corners, Vector()) / 8
    radius = (max(c.z for c in corners) - min(c.z for c in corners)) / 2
    cam = scene.camera
    u, v, depth = world_to_camera_view(scene, cam, centre)
    w, h = frame_size()
    px_per_m = h / (cam.data.sensor_height / cam.data.lens * depth)
    return {"x": round(u * w, 2), "y": round((1 - v) * h, 2), "r": round(radius * px_per_m, 2)}


def set_border(x0, y0, x1, y1):
    """Render only this box (px from the top left); the image keeps its full size."""
    w, h = frame_size()
    r = scene.render
    r.use_border, r.use_crop_to_border = True, False
    r.border_min_x, r.border_max_x = max(0, x0 / w), min(1, x1 / w)
    r.border_min_y, r.border_max_y = max(0, 1 - y1 / h), min(1, 1 - y0 / h)


def car_border(wheels):
    w, h = frame_size()
    cx = (wheels["front"]["x"] + wheels["rear"]["x"]) / 2
    set_border(cx - 0.45 * h, 0.55 * h, cx + 0.45 * h, h)


def render_car(path, wheels):
    """Body, far wheels and brakes; the near tyres and rims are left out."""
    hidden = wheel_parts("front") + wheel_parts("rear")
    for ob in hidden:
        ob.visible_camera = False
    car_border(wheels)
    t = render(path)
    for ob in hidden:
        ob.visible_camera = True
    scene.render.use_border = False
    return t


def render_shadow(path, wheels):
    """The car's shadow on the road and nothing else: the car is hidden but casts, nothing else casts."""
    others = [ob for name in LAYERS for ob in layer_objects(name)]
    saved = {ob: ob.visible_shadow for ob in others}
    for ob in others:
        ob.visible_shadow = False
    for ob in car_meshes():
        ob.visible_camera = False
    for name in SHADOW_CATCHERS:
        bpy.data.objects[name].is_shadow_catcher = True
        bpy.data.objects[name].visible_camera = True
    car_border(wheels)
    t = render(path)
    for name in SHADOW_CATCHERS:
        bpy.data.objects[name].is_shadow_catcher = False
        bpy.data.objects[name].visible_camera = False
    for ob in car_meshes():
        ob.visible_camera = True
    for ob, shadow in saved.items():
        ob.visible_shadow = shadow
    scene.render.use_border = False
    return t


def render_wheel(path, wheel):
    """The front near wheel alone, shaded by the body."""
    own = set(wheel_parts("front"))
    for ob in car_meshes():
        ob.visible_camera = ob in own
    pad = wheel["r"] * 1.5
    set_border(wheel["x"] - pad, wheel["y"] - pad, wheel["x"] + pad, wheel["y"] + pad)
    t = render(path)
    for ob in car_meshes():
        ob.visible_camera = True
    scene.render.use_border = False
    return t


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
scene.render.resolution_percentage = PERCENT

# Camera facts the composite and export scripts need (vertical sensor fit: shift is in frame heights).
wheels = {key: wheel_geometry(key) for key in NEAR_WHEELS}
with open(out_dir + "frame.json", "w") as f:
    json.dump(
        {
            "width": frame_size()[0],
            "height": frame_size()[1],
            "horizonFromTop": 0.5 + scene.camera.data.shift_y,
            "wheels": wheels,
        },
        f,
    )

timings = {}
set_catchers(False)
for name in LAYERS:
    if ONLY and name[2:] not in ONLY:
        continue
    show_only({name}, car_visible=False)
    timings[name] = render(out_dir + "layer_" + name[2:] + ".png")

if not ONLY or "car" in ONLY:
    show_only(set(), car_visible=True)
    timings["car"] = render_car(out_dir + "layer_car.png", wheels)
    timings["shadow"] = render_shadow(out_dir + "layer_shadow.png", wheels)
    timings["wheel"] = render_wheel(out_dir + "layer_wheel.png", wheels["front"])

set_catchers(False)
show_only(set(LAYERS), car_visible=True)
scene.render.resolution_percentage = 100
print("rendered to", out_dir)
print({k: round(v, 1) for k, v in timings.items()})
