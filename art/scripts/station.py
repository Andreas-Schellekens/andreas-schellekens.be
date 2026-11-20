"""Build the Topobinder station at the Projecten stop and render it as stop scenery.

Run headless; nothing is saved to the .blend:
    blender -b art/projects/projects.blend --python art/scripts/station.py

A small filling station (Andreas picked it from three variants, DECISIONS.md 2026-11-20): a flat
canopy on two posts over two pumps, a lit kiosk, the name on the canopy edge. It stands on its own
forecourt, a concrete slab from the edge of the asphalt back past the building.

Writes art/renders/<scene>/layer_station.png: the forecourt and the building, alone, lit and shaded
by the landscape. export_stage.mjs turns it into one sprite.

Why a forecourt: the stage draws stop scenery over the road layer, at that layer's speed (the far
verge is part of it). The road layer tiles and stops at a different phase at every stop, so nothing
of it may show through or in front of the building. The slab covers the verge under and in front
of the station, and catches the building's shadow, so the shadow travels with the sprite. For the
same reason the Projecten scene has no telephone poles (stop_projects.py): one would end up behind
a sprite it stands in front of.
"""

import math
import os

import bmesh
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

SAMPLES = int(os.environ.get("LAYER_SAMPLES", "128"))
LAYERS = ["L_ridge", "L_hills", "L_trees", "L_road", "L_grass", "L_front"]
# The camera looks along -x from x = 40; screen right is +y. The parked car is at y = 0, and a phone
# shows about 10 m either side of it at the building's depth: the building spans y -5 to 6.6.
FRONT = -15.0  # x of the kiosk's front wall; the canopy reaches 5 m toward the road
ROAD_EDGE = -5.3  # far edge of the asphalt
GROUND = 0.2
GLOW = (1.0, 0.3, 0.08)  # warm light, the one accent (light sources)
NAME = "TOPOBINDER"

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


CONCRETE = material("st_concrete", (0.36, 0.37, 0.36), roughness=0.9)
KERB = material("st_kerb", (0.5, 0.51, 0.5), roughness=0.85)
DARK = material("st_dark", (0.03, 0.04, 0.036), roughness=0.7)
STEEL = material("st_steel", (0.2, 0.22, 0.21), roughness=0.45, metallic=0.7)
WHITE = material("st_white", (0.7, 0.72, 0.7), roughness=0.5)
ROOF = material("st_roof", (0.02, 0.025, 0.025), roughness=0.5, metallic=0.6)
LIT = material("st_lit", GLOW, emission=3.0)
INSIDE = material("st_inside", (0.55, 0.36, 0.22))
GLASS = material("st_glass", (0.02, 0.03, 0.03), roughness=0.05)


def box(name, x, y, z, mat):
    """An axis-aligned box from (x0, x1), (y0, y1), (z0, z1)."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((x[0] + (v.co.x + 0.5) * (x[1] - x[0]), y[0] + (v.co.y + 0.5) * (y[1] - y[0]), z[0] + (v.co.z + 0.5) * (z[1] - z[0])))
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    station.objects.link(ob)
    return ob


def text(body, x, y, z, size, mat):
    """Lettering facing the camera, centred on (y, z)."""
    curve = bpy.data.curves.new("st_text", "FONT")
    curve.body = body
    curve.size = size
    curve.extrude = 0.02
    curve.space_character = 1.12
    curve.align_x = "CENTER"
    curve.align_y = "CENTER"
    curve.materials.append(mat)
    ob = bpy.data.objects.new("st_text", curve)
    ob.location = (x, y, z)
    ob.rotation_euler = (math.pi / 2, 0, math.pi / 2)
    station.objects.link(ob)


def lamp(location, power, size_x, size_y):
    data = bpy.data.lights.new("st_lamp", "AREA")
    data.shape = "RECTANGLE"
    data.energy = power
    data.color = GLOW
    data.size, data.size_y = size_x, size_y
    ob = bpy.data.objects.new("st_lamp", data)
    ob.location = location
    station.objects.link(ob)


# Forecourt: from the asphalt back past the kiosk, wider than the building (most of the shadow
# falls to the left, away from the afternoon sun), with a low kerb at the back and the sides.
SLAB = ((FRONT - 6.5, ROAD_EDGE), (-10.5, 8.2))
box("forecourt", SLAB[0], SLAB[1], (GROUND - 0.3, GROUND + 0.04), CONCRETE)
box("kerb_back", (SLAB[0][0], SLAB[0][0] + 0.2), SLAB[1], (GROUND, GROUND + 0.16), KERB)
for y in (SLAB[1][0], SLAB[1][1] - 0.2):
    box("kerb_side", (SLAB[0][0], ROAD_EDGE - 2.0), (y, y + 0.2), (GROUND, GROUND + 0.16), KERB)

# Canopy over the pumps: a thin deck with a white fascia, a dark band under it, warm light below.
TOP = GROUND + 4.5
CANOPY_X, CANOPY_Y = (FRONT - 1.0, FRONT + 5.0), (-5.0, 4.4)
box("canopy", CANOPY_X, CANOPY_Y, (TOP, TOP + 0.5), WHITE)
box("canopy_band", (CANOPY_X[0] + 0.05, CANOPY_X[1] + 0.02), (CANOPY_Y[0] - 0.02, CANOPY_Y[1] + 0.02), (TOP - 0.08, TOP + 0.04), DARK)
box("canopy_ceiling", (CANOPY_X[0] + 0.3, CANOPY_X[1] - 0.3), (CANOPY_Y[0] + 0.3, CANOPY_Y[1] - 0.3), (TOP - 0.1, TOP - 0.08), WHITE)
for y in (-3.4, -0.3, 2.8):
    box("canopy_light", (FRONT + 1.2, FRONT + 3.6), (y, y + 0.35), (TOP - 0.13, TOP - 0.1), LIT)
text(NAME, CANOPY_X[1] + 0.03, (CANOPY_Y[0] + CANOPY_Y[1]) / 2, TOP + 0.27, 0.3, DARK)
for y in (-3.6, 2.8):
    box("post", (FRONT + 2.2, FRONT + 2.5), (y, y + 0.3), (GROUND, TOP), STEEL)

# Pump island with two pumps.
box("island", (FRONT + 1.7, FRONT + 3.0), (-4.3, 3.7), (GROUND, GROUND + 0.2), KERB)
for y in (-2.0, 0.9):
    box("pump", (FRONT + 2.0, FRONT + 2.7), (y, y + 0.8), (GROUND + 0.2, GROUND + 1.75), DARK)
    box("pump_cap", (FRONT + 1.95, FRONT + 2.75), (y - 0.05, y + 0.85), (GROUND + 1.75, GROUND + 1.9), WHITE)
    box("pump_display", (FRONT + 2.7, FRONT + 2.73), (y + 0.15, y + 0.65), (GROUND + 1.15, GROUND + 1.55), LIT)
    box("pump_hose", (FRONT + 2.7, FRONT + 2.76), (y + 0.68, y + 0.74), (GROUND + 0.5, GROUND + 1.5), STEEL)

# Kiosk to the right, set back: dark cladding, a shop window with mullions, a door, a flat roof.
KX, KY, KZ = (FRONT - 4.5, FRONT), (2.6, 6.6), (GROUND, GROUND + 3.1)
box("kiosk_back", (KX[0], KX[0] + 0.15), KY, KZ, DARK)
box("kiosk_left", KX, (KY[0], KY[0] + 0.15), KZ, DARK)
box("kiosk_right", KX, (KY[1] - 0.15, KY[1]), KZ, DARK)
box("kiosk_plinth", (KX[1] - 0.15, KX[1]), KY, (KZ[0], KZ[0] + 0.7), DARK)
box("kiosk_head", (KX[1] - 0.15, KX[1]), KY, (KZ[1] - 0.5, KZ[1]), DARK)
box("kiosk_door", (KX[1] - 0.12, KX[1] - 0.02), (KY[0] + 0.15, KY[0] + 1.1), (KZ[0], KZ[1] - 0.5), GLASS)
box("kiosk_inside", (KX[0] + 0.15, KX[0] + 0.2), (KY[0] + 0.15, KY[1] - 0.15), KZ, INSIDE)
box("kiosk_counter", (KX[0] + 1.0, KX[0] + 1.6), (KY[0] + 1.4, KY[1] - 0.4), (KZ[0], KZ[0] + 1.0), STEEL)
for y in (KY[0] + 1.1, KY[0] + 2.2, KY[0] + 3.3):
    box("kiosk_mullion", (KX[1] - 0.1, KX[1]), (y, y + 0.07), (KZ[0] + 0.7, KZ[1] - 0.5), STEEL)
box("kiosk_roof", (KX[0] - 0.3, KX[1] + 0.7), (KY[0] - 0.3, KY[1] + 0.3), (KZ[1], KZ[1] + 0.18), ROOF)
box("kiosk_light", (KX[0] + 0.6, KX[1] - 0.6), (KY[0] + 1.0, KY[1] - 0.6), (KZ[1] - 0.06, KZ[1] - 0.03), LIT)

lamp((FRONT + 2.4, -0.3, TOP - 0.2), 700, 6.0, 2.5)
lamp(((KX[0] + KX[1]) / 2, (KY[0] + KY[1]) / 2, KZ[1] - 0.15), 260, 2.5, 2.5)
bpy.context.view_layer.update()

scene.render.engine = "CYCLES"
scene.cycles.device = "GPU"
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.color_depth = "8"
scene.render.resolution_percentage = 100
bpy.data.collections["car"].hide_render = True

# Only the station shows; the landscape still lights and shades it.
for name in LAYERS:
    for ob in bpy.data.collections[name].all_objects:
        ob.visible_camera = False

# Border: the station's box on screen.
points = []
for ob in station.objects:
    if ob.type in {"MESH", "FONT"}:
        points += [world_to_camera_view(scene, scene.camera, ob.matrix_world @ Vector(c)) for c in ob.bound_box]
r = scene.render
r.use_border, r.use_crop_to_border = True, False
r.border_min_x, r.border_max_x = max(0, min(p.x for p in points) - 0.01), min(1, max(p.x for p in points) + 0.01)
r.border_min_y, r.border_max_y = max(0, min(p.y for p in points) - 0.02), min(1, max(p.y for p in points) + 0.02)
r.filepath = bpy.path.abspath("//../renders/" + scene.name + "/") + "layer_station.png"
bpy.ops.render.render(write_still=True)
print("station: rendered", r.filepath)
