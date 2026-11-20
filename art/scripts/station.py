"""Rough variants of the Binderbase station at the Projecten stop, for a visual choice. Look-dev only.

Run headless; nothing is saved to the .blend:
    VARIANT=a blender -b art/projects/projects.blend --python art/scripts/station.py

Variants (all rough block models, about 12 m wide, on the far verge between two telephone poles):
- a: a workshop. A dark shed with one large door open and warm light inside.
- b: a filling station. A flat canopy on two posts over two pumps, a small lit kiosk.
- c: a railway halt. A gabled station house with a platform canopy and a name board.

Writes two passes to art/renders/<scene>/, both limited to a border around the building:
- station_<variant>.png: the building alone. The road layer (verge grass, poles) holds it out
  where it stands in front, so the building can be drawn over that layer.
- station_<variant>_road.png: the road layer with the building's shadow on it.
art/scripts/station_review.mjs puts them into the stop's frame.

The building stands on the far verge, which is part of the road layer, so in the stage it has to
move with that layer (parallax factor 1), as stop scenery placed at the stop: in the tile it would
come by every 4 frame heights.
"""

import math
import os

import bmesh
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

VARIANT = os.environ.get("VARIANT", "a")
SAMPLES = int(os.environ.get("LAYER_SAMPLES", "96"))
LAYERS = ["L_ridge", "L_hills", "L_trees", "L_road", "L_grass", "L_front"]
# The camera looks along -x from x = 40; screen right is +y. The poles stand at y = -6 and 21.
FRONT = -14.0  # x of the front wall
Y0, Y1 = -1.0, 11.0  # the building's width as modelled; SHIFT then moves it in front of the car
# The parked car is at y = 0 and a phone shows about 10 m either side of it at this depth. Shifted,
# the building spans y -5 to 7: whole on a phone, and clear of the pole at y = -6.
SHIFT = -4.0
GROUND = 0.2
GLOW = (1.0, 0.42, 0.16)  # warm light, the one accent (light sources)

scene = bpy.context.scene
station = bpy.data.collections.new("station")
scene.collection.children.link(station)


def material(name, color, roughness=0.8, metallic=0.0, emission=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission:
        bsdf.inputs["Emission Color"].default_value = (*color, 1)
        bsdf.inputs["Emission Strength"].default_value = emission
    return mat


DARK = material("st_dark", (0.035, 0.045, 0.04))
MID = material("st_mid", (0.16, 0.18, 0.17))
LIGHT = material("st_light", (0.62, 0.64, 0.62))
ROOF = material("st_roof", (0.02, 0.025, 0.025), roughness=0.5, metallic=0.6)
LIT = material("st_lit", GLOW, emission=1.6)
WARM_WALL = material("st_warm_wall", (0.5, 0.36, 0.26))


def add(name, mesh, mat):
    ob = bpy.data.objects.new(name, mesh)
    mesh.materials.append(mat)
    station.objects.link(ob)
    return ob


def box(name, x, y, z, mat):
    """An axis-aligned box from (x0, x1), (y0, y1), (z0, z1)."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((x[0] + (v.co.x + 0.5) * (x[1] - x[0]), y[0] + (v.co.y + 0.5) * (y[1] - y[0]), z[0] + (v.co.z + 0.5) * (z[1] - z[0])))
    bm.to_mesh(me)
    bm.free()
    return add(name, me, mat)


def gable(name, x, y, z0, z1, mat):
    """A roof prism with its ridge along y, eaves at z0 and ridge at z1."""
    xm = (x[0] + x[1]) / 2
    me = bpy.data.meshes.new(name)
    verts = [(x[0], y[0], z0), (x[1], y[0], z0), (xm, y[0], z1), (x[0], y[1], z0), (x[1], y[1], z0), (xm, y[1], z1)]
    me.from_pydata(verts, [], [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (0, 2, 5, 3)])
    return add(name, me, mat)


def text(body, y, z, size, mat, x=FRONT + 0.08):
    """Lettering on a wall facing the camera, centred on (y, z)."""
    curve = bpy.data.curves.new("st_text", "FONT")
    curve.body = body
    curve.size = size
    curve.extrude = 0.02
    curve.align_x = "CENTER"
    curve.align_y = "CENTER"
    curve.materials.append(mat)
    ob = bpy.data.objects.new("st_text", curve)
    ob.location = (x, y, z)
    ob.rotation_euler = (math.pi / 2, 0, math.pi / 2)
    station.objects.link(ob)
    return ob


def lamp(location, power, size=2.0):
    data = bpy.data.lights.new("st_lamp", "AREA")
    data.energy = power
    data.color = GLOW
    data.size = size
    ob = bpy.data.objects.new("st_lamp", data)
    ob.location = location
    station.objects.link(ob)


def workshop():
    back, top = FRONT - 8.0, GROUND + 4.4
    box("back", (back, back + 0.2), (Y0, Y1), (GROUND, top), DARK)
    box("left", (back, FRONT), (Y0, Y0 + 0.2), (GROUND, top), DARK)
    box("right", (back, FRONT), (Y1 - 0.2, Y1), (GROUND, top), DARK)
    # Front wall around the open door (y 0.4 to 6, 3.5 m high) and a window strip to its right.
    box("front_left", (FRONT - 0.2, FRONT), (Y0, Y0 + 1.4), (GROUND, top), DARK)
    box("front_top", (FRONT - 0.2, FRONT), (Y0, Y1), (GROUND + 3.5, top), DARK)
    box("front_right_low", (FRONT - 0.2, FRONT), (6.0, Y1), (GROUND, GROUND + 1.5), DARK)
    box("front_right_post", (FRONT - 0.2, FRONT), (6.0, 6.6), (GROUND, top), DARK)
    box("front_right_end", (FRONT - 0.2, FRONT), (Y1 - 0.6, Y1), (GROUND, top), DARK)
    box("window", (FRONT - 0.15, FRONT - 0.1), (6.6, Y1 - 0.6), (GROUND + 1.5, GROUND + 3.5), LIT)
    box("inside_wall", (back + 0.2, back + 0.25), (Y0 + 0.2, Y1 - 0.2), (GROUND, top), WARM_WALL)
    box("floor", (back, FRONT + 1.5), (Y0, Y1), (GROUND - 0.1, GROUND + 0.02), MID)
    box("bench", (back + 0.4, back + 1.2), (1.0, 5.4), (GROUND, GROUND + 0.9), MID)
    box("roof", (back - 0.3, FRONT + 0.9), (Y0 - 0.4, Y1 + 0.4), (top, top + 0.25), ROOF)
    box("sign", (FRONT, FRONT + 0.06), (0.6, 5.8), (GROUND + 3.6, GROUND + 4.3), LIGHT)
    text("BINDERBASE", 3.2, GROUND + 3.95, 0.5, DARK)
    lamp((FRONT - 3.0, 3.2, GROUND + 3.9), 900, 3.0)


def filling_station():
    top = GROUND + 4.3
    # Canopy over the pumps, in front of and beside the kiosk.
    box("canopy", (FRONT - 3.0, FRONT + 4.0), (Y0, 8.2), (top, top + 0.45), LIGHT)
    box("canopy_light", (FRONT - 2.4, FRONT + 3.4), (Y0 + 0.6, 7.6), (top - 0.04, top), LIT)
    for y in (1.2, 6.0):
        box("post", (FRONT + 0.3, FRONT + 0.6), (y, y + 0.3), (GROUND, top), MID)
    box("island", (FRONT + 0.0, FRONT + 1.0), (0.4, 7.0), (GROUND, GROUND + 0.18), MID)
    for y in (2.4, 4.4):
        box("pump", (FRONT + 0.2, FRONT + 0.8), (y, y + 0.9), (GROUND + 0.18, GROUND + 1.9), DARK)
        box("pump_face", (FRONT + 0.8, FRONT + 0.83), (y + 0.15, y + 0.75), (GROUND + 1.2, GROUND + 1.7), LIT)
    text("BINDERBASE", 3.6, top + 0.22, 0.34, DARK, x=FRONT + 4.02)
    # Kiosk behind, to the right.
    kx = FRONT - 3.0
    box("kiosk", (kx - 4.0, kx), (6.6, Y1), (GROUND, GROUND + 3.2), DARK)
    box("kiosk_roof", (kx - 4.3, kx + 0.5), (6.3, Y1 + 0.3), (GROUND + 3.2, GROUND + 3.4), ROOF)
    box("kiosk_window", (kx, kx + 0.04), (7.2, Y1 - 0.6), (GROUND + 1.0, GROUND + 2.6), LIT)
    lamp((FRONT + 0.5, 3.6, top - 0.3), 1000, 4.0)


def halt():
    back, eaves, ridge = FRONT - 6.0, GROUND + 4.2, GROUND + 6.6
    box("house", (back, FRONT), (1.0, 10.0), (GROUND, eaves), LIGHT)
    gable("roof", (back - 0.4, FRONT + 0.4), (0.6, 10.4), eaves, ridge, ROOF)
    # Tall lit windows either side of the door.
    for y in (1.8, 3.6, 7.0, 8.8):
        box("window", (FRONT, FRONT + 0.04), (y, y + 0.9), (GROUND + 1.1, GROUND + 3.2), LIT)
    box("door", (FRONT, FRONT + 0.04), (5.0, 6.2), (GROUND, GROUND + 2.6), DARK)
    # Platform canopy along the front, on posts.
    box("canopy", (FRONT, FRONT + 2.8), (0.2, 10.8), (GROUND + 3.3, GROUND + 3.45), ROOF)
    for y in (0.6, 3.9, 7.1, 10.3):
        box("post", (FRONT + 2.5, FRONT + 2.65), (y, y + 0.15), (GROUND, GROUND + 3.3), DARK)
    box("platform", (back, FRONT + 3.4), (Y0, Y1), (GROUND - 0.1, GROUND + 0.25), MID)
    # Name board on two posts, on the platform to the left.
    for y in (-0.7, 2.1):
        box("board_post", (FRONT + 3.0, FRONT + 3.1), (y, y + 0.1), (GROUND, GROUND + 2.4), DARK)
    box("board", (FRONT + 3.0, FRONT + 3.08), (-0.9, 2.4), (GROUND + 1.7, GROUND + 2.4), DARK)
    text("BINDERBASE", 0.75, GROUND + 2.05, 0.36, LIGHT, x=FRONT + 3.1)
    lamp((FRONT + 1.4, 5.5, GROUND + 3.2), 600, 5.0)


{"a": workshop, "b": filling_station, "c": halt}[VARIANT]()
for ob in station.objects:
    ob.location.y += SHIFT
bpy.context.view_layer.update()

scene.render.engine = "CYCLES"
scene.cycles.device = "GPU"
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.resolution_percentage = 100
bpy.data.collections["car"].hide_render = True

# Border: the building's box on screen, with room for its shadow on the verge.
w, h = scene.render.resolution_x, scene.render.resolution_y
points = []
for ob in station.objects:
    if ob.type in {"MESH", "FONT"}:
        points += [world_to_camera_view(scene, scene.camera, ob.matrix_world @ Vector(c)) for c in ob.bound_box]
u0, u1 = min(p.x for p in points) - 0.5 * h / w, max(p.x for p in points) + 0.5 * h / w
r = scene.render
r.use_border, r.use_crop_to_border = True, False
r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = max(0, u0), min(1, u1), 0.0, 1.0

out = bpy.path.abspath("//../renders/" + scene.name + "/")


def render(name):
    r.filepath = out + name
    bpy.ops.render.render(write_still=True)


def layer_objects(name):
    return list(bpy.data.collections[name].all_objects)


# The building alone, held out by whatever of the road layer stands in front of it.
for name in LAYERS:
    for ob in layer_objects(name):
        ob.visible_camera = name == "L_road"
        ob.is_holdout = name == "L_road"
render(f"station_{VARIANT}.png")

# The road layer with the building's shadow, the building itself unseen.
for ob in layer_objects("L_road"):
    ob.is_holdout = False
for ob in station.objects:
    ob.visible_camera = False
render(f"station_{VARIANT}_road.png")
print("station: rendered variant", VARIANT, "border", round(u0 * w), round(u1 * w))
