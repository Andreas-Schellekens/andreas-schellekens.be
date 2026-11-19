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

The car has two poses: R, in the near lane heading right, and L, in the far lane
heading left after a U-turn (right-hand traffic; the camera then sees the car's
left side, lit correctly, never a mirrored sprite). Between them it turns in a
half circle across the road: turn_rl shows its back at mid-turn, turn_lr its
front. Landscape that moves past the car (the telephone poles) casts no shadow
in the car passes: a shadow baked into a sprite would travel with the car. A
turn frame holds the whole car, wheels included (they are too small and
brief to spin while it turns), with its shadow in a separate pass: the stage
crossfades neighbouring frames, and a shadow baked into the car would darken
wherever two frames overlap.
"""

import json
import math
import os
import time

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Euler, Vector

LAYERS = ["L_ridge", "L_hills", "L_trees", "L_road", "L_grass", "L_front"]
ROAD_CATCHERS = ["road_asphalt", "road_lines", "verge_near", "verge_far"]
# The car's shadow falls on the asphalt; the bumpy verges would add their own self-shadowing.
SHADOW_CATCHERS = ["road_asphalt", "road_lines"]
LANE_GAP = 3.5  # m between the lane centres; the car's near-lane position is x = 0
POSES = {
    # Near lane heading right (+y): near wheels are the car's right ones (tyre, rim, nuts).
    "R": {"x": 0.0, "heading": 0.0, "wheels": {"front": "wheel FL.001_wheel ", "rear": "wheel FL.002_wheel "}},
    # Far lane heading left: near wheels are the car's left ones; "front" is at screen left.
    "L": {"x": -LANE_GAP, "heading": math.pi, "wheels": {"front": "wheel FL_wheel ", "rear": "wheel RL_wheel "}},
}
# Landscape whose shadow must not be baked into the car sprites: it moves past the car in the stage.
NOT_ON_CAR = ["kempen_poles"]
TURN_FRAMES = int(os.environ.get("TURN_FRAMES", "24"))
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


CAR_REST = (bpy.data.objects["car"].location.copy(), bpy.data.objects["car"].rotation_quaternion.copy())


def place_car(x, y, heading):
    """Moves the car's root from its rest pose; heading is the turn from facing +y, counter-clockwise seen from above."""
    car = bpy.data.objects["car"]
    location, rotation = CAR_REST
    car.location = location + Vector((x, y, 0.0))
    car.rotation_mode = "QUATERNION"
    car.rotation_quaternion = Euler((0.0, 0.0, heading)).to_quaternion() @ rotation
    bpy.context.view_layer.update()


def wheel_parts(pose, key):
    return [ob for ob in car_meshes() if ob.name.startswith(POSES[pose]["wheels"][key])]


def project(point):
    """Pixel position (from the frame's top left) and camera depth of a world point."""
    u, v, depth = world_to_camera_view(scene, scene.camera, point)
    w, h = frame_size()
    return u * w, (1 - v) * h, depth


def frame_size():
    return scene.render.resolution_x * PERCENT // 100, scene.render.resolution_y * PERCENT // 100


def wheel_geometry(pose, key):
    """Centre (px from the frame's top left) and radius (px) of a near wheel, from its tyre."""
    tyre = next(ob for ob in wheel_parts(pose, key) if "tire" in ob.name)
    corners = [tyre.matrix_world @ Vector(c) for c in tyre.bound_box]
    centre = sum(corners, Vector()) / 8
    radius = (max(c.z for c in corners) - min(c.z for c in corners)) / 2
    x, y, depth = project(centre)
    cam = scene.camera
    px_per_m = frame_size()[1] / (cam.data.sensor_height / cam.data.lens * depth)
    return {"x": round(x, 2), "y": round(y, 2), "r": round(radius * px_per_m, 2)}


def set_border(x0, y0, x1, y1):
    """Render only this box (px from the top left); the image keeps its full size."""
    w, h = frame_size()
    r = scene.render
    r.use_border, r.use_crop_to_border = True, False
    r.border_min_x, r.border_max_x = max(0, x0 / w), min(1, x1 / w)
    r.border_min_y, r.border_max_y = max(0, 1 - y1 / h), min(1, 1 - y0 / h)


def car_border():
    """Border around the car wherever it is: its root, projected, plus room for its length and shadow."""
    x, _, _ = project(bpy.data.objects["car"].matrix_world.translation)
    h = frame_size()[1]
    set_border(x - 0.45 * h, 0.5 * h, x + 0.45 * h, h)


CASTS = {}


def only_car_casts(enabled):
    """With True, nothing but the car casts shadows (so catchers record the car's shadow only).
    With False, every landscape object casts as it did before (fog volumes, for one, never do)."""
    for name in LAYERS:
        for ob in layer_objects(name):
            if enabled:
                CASTS.setdefault(ob.name, ob.visible_shadow)
                ob.visible_shadow = False
            else:
                ob.visible_shadow = CASTS.pop(ob.name, ob.visible_shadow)


def moving_landscape_casts(enabled):
    for name in NOT_ON_CAR:
        col = bpy.data.collections.get(name)
        for ob in col.all_objects if col else []:
            ob.visible_shadow = enabled


def catch_on_asphalt(enabled):
    for name in SHADOW_CATCHERS:
        bpy.data.objects[name].is_shadow_catcher = enabled
        bpy.data.objects[name].visible_camera = enabled


def render_car(path, pose=None):
    """Body, far wheels and brakes; the near tyres and rims of the pose are left out (all kept without a pose)."""
    hidden = wheel_parts(pose, "front") + wheel_parts(pose, "rear") if pose else []
    for ob in hidden:
        ob.visible_camera = False
    moving_landscape_casts(False)
    car_border()
    t = render(path)
    moving_landscape_casts(True)
    for ob in hidden:
        ob.visible_camera = True
    scene.render.use_border = False
    return t


def render_shadow(path):
    """The car's shadow on the asphalt and nothing else: the car is hidden but casts."""
    only_car_casts(True)
    for ob in car_meshes():
        ob.visible_camera = False
    catch_on_asphalt(True)
    car_border()
    t = render(path)
    catch_on_asphalt(False)
    for ob in car_meshes():
        ob.visible_camera = True
    only_car_casts(False)
    scene.render.use_border = False
    return t


def render_wheel(path, pose, wheel):
    """The front near wheel alone, shaded by the body."""
    own = set(wheel_parts(pose, "front"))
    for ob in car_meshes():
        ob.visible_camera = ob in own
    pad = wheel["r"] * 1.5
    set_border(wheel["x"] - pad, wheel["y"] - pad, wheel["x"] + pad, wheel["y"] + pad)
    moving_landscape_casts(False)
    t = render(path)
    moving_landscape_casts(True)
    for ob in car_meshes():
        ob.visible_camera = True
    scene.render.use_border = False
    return t


def turn_placement(sequence, k):
    """Car root position and heading for frame k of a U-turn, a half circle between the lanes.

    rl: from the near lane heading right, turning left across the road, ends in the far lane
    heading left; at mid-turn the car points away from the camera. lr: the way back; at mid-turn
    it points at the camera.
    """
    t = math.pi * k / (TURN_FRAMES - 1)
    r = LANE_GAP / 2
    if sequence == "rl":
        return -r + r * math.cos(t), r * math.sin(t), t
    return -r - r * math.cos(t), -r * math.sin(t), math.pi + t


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
poses = {}
for name, pose in POSES.items():
    place_car(pose["x"], 0.0, pose["heading"])
    poses[name] = {key: wheel_geometry(name, key) for key in pose["wheels"]}
place_car(0.0, 0.0, 0.0)
with open(out_dir + "frame.json", "w") as f:
    json.dump(
        {
            "width": frame_size()[0],
            "height": frame_size()[1],
            "horizonFromTop": 0.5 + scene.camera.data.shift_y,
            "wheels": poses["R"],
            "poses": poses,
            "turnFrames": TURN_FRAMES,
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
    for name, pose in POSES.items():
        suffix = "" if name == "R" else "_" + name
        place_car(pose["x"], 0.0, pose["heading"])
        timings["car" + suffix] = render_car(out_dir + "layer_car" + suffix + ".png", name)
        timings["shadow" + suffix] = render_shadow(out_dir + "layer_shadow" + suffix + ".png")
        timings["wheel" + suffix] = render_wheel(out_dir + "layer_wheel" + suffix + ".png", name, poses[name]["front"])
    place_car(0.0, 0.0, 0.0)

if not ONLY or "turn" in ONLY:
    show_only(set(), car_visible=True)
    start = time.time()
    for sequence in ("rl", "lr"):
        for k in range(TURN_FRAMES):
            place_car(*turn_placement(sequence, k))
            render_car(out_dir + f"layer_turn_{sequence}_{k:02d}.png")
            render_shadow(out_dir + f"layer_turnshadow_{sequence}_{k:02d}.png")
    place_car(0.0, 0.0, 0.0)
    timings["turn"] = time.time() - start

set_catchers(False)
show_only(set(LAYERS), car_visible=True)
scene.render.resolution_percentage = 100
print("rendered to", out_dir)
print({k: round(v, 1) for k, v in timings.items()})
