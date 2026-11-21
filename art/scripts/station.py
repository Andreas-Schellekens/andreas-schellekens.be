"""Build the Topobinder station at the Projecten stop and render it as stop scenery.

Run headless; nothing is saved to the .blend:
    blender -b art/projects/projects.blend --python art/scripts/station.py

A small filling station (Andreas picked it from three variants, DECISIONS.md 2026-11-20): a flat
canopy on two posts over two pumps, a lit kiosk, the name on the canopy edge. It stands on its own
forecourt, a concrete apron that rises from the edge of the asphalt and runs back past the building.

Writes art/renders/<scene>/layer_station.png: the forecourt and the building, alone, lit and shaded
by the landscape. export_stage.mjs turns it into one sprite.

Why a forecourt: the stage draws stop scenery over the road layer, at that layer's speed (the far
verge is part of it). The road layer tiles and stops at a different phase at every stop, so nothing
of it may show through or in front of the building. The apron covers the verge under and in front
of the station, and catches the building's shadow, so the shadow travels with the sprite. For the
same reason the Projecten scene has no telephone poles (stop_projects.py): one would end up behind
a sprite it stands in front of.

Lettering: Syne Bold, the site's display face (OFL, ASSETS.md). Blender cannot pick a weight from a
variable font, so art/assets/fonts/Syne-Bold.ttf is a static instance of Google Fonts' Syne[wght].ttf:
    python -c "from fontTools.ttLib import TTFont; from fontTools.varLib.instancer import \
instantiateVariableFont as i; i(TTFont('Syne-VF.ttf'), {'wght': 700}).save('Syne-Bold.ttf')"
"""

import math
import os

import bmesh
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

SAMPLES = int(os.environ.get("LAYER_SAMPLES", "160"))
LAYERS = ["L_ridge", "L_hills", "L_trees", "L_road", "L_grass", "L_front"]
# The camera looks along -x from x = 40; screen right is +y. The parked car is at y = 0, and a phone
# shows about 10 m either side of it at the building's depth: the building spans y -5 to 6.6.
FRONT = -15.0  # x of the kiosk's front wall; the canopy reaches 5 m toward the road
ROAD_EDGE = -5.3  # far edge of the asphalt, at z = 0
GROUND = 0.2  # height of the verge, and of the forecourt once it has risen from the road
GLOW = (1.0, 0.24, 0.05)  # warm light, the one accent (light sources); the grade pulls it toward Den
NAME = "TOPOBINDER"
FONT = bpy.path.abspath("//../assets/fonts/Syne-Bold.ttf")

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


def concrete(name, light, dark):
    """Poured concrete: two greys mixed by a large soft noise (wear, damp), a finer one as bump."""
    mat = material(name, light, roughness=0.9)
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    coords = nt.nodes.new("ShaderNodeNewGeometry")
    wear = nt.nodes.new("ShaderNodeTexNoise")
    wear.inputs["Scale"].default_value = 0.35
    wear.inputs["Detail"].default_value = 6.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[0].color = 0.35, (*dark, 1)
    ramp.color_ramp.elements[1].position, ramp.color_ramp.elements[1].color = 0.7, (*light, 1)
    grain = nt.nodes.new("ShaderNodeTexNoise")
    grain.inputs["Scale"].default_value = 9.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.15
    for tex in (wear, grain):
        nt.links.new(coords.outputs["Position"], tex.inputs["Vector"])
    nt.links.new(wear.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(grain.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


CONCRETE = concrete("st_concrete", (0.33, 0.34, 0.33), (0.2, 0.21, 0.2))
JOINT = material("st_joint", (0.1, 0.11, 0.1), roughness=1.0)
KERB = material("st_kerb", (0.46, 0.47, 0.46), roughness=0.85)
DARK = material("st_dark", (0.03, 0.04, 0.036), roughness=0.6)
STEEL = material("st_steel", (0.2, 0.22, 0.21), roughness=0.4, metallic=0.8)
WHITE = material("st_white", (0.68, 0.7, 0.68), roughness=0.45)
ROOF = material("st_roof", (0.02, 0.025, 0.025), roughness=0.5, metallic=0.6)
LIT = material("st_lit", GLOW, emission=4.0)
PANEL = material("st_panel", (1.0, 0.62, 0.36), emission=5.0)  # ceiling lights: paler, they light the place
INSIDE = material("st_inside", (0.5, 0.33, 0.2))
SHELF = material("st_shelf", (0.12, 0.13, 0.12), roughness=0.7)
GOODS = [material(f"st_goods_{i}", c, roughness=0.6) for i, c in enumerate([(0.5, 0.42, 0.3), (0.25, 0.3, 0.27), (0.6, 0.55, 0.5)])]
GLASS = material("st_glass", (0.02, 0.03, 0.03), roughness=0.05)


def link(name, mesh, mat):
    mesh.materials.append(mat)
    ob = bpy.data.objects.new(name, mesh)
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
    return link(name, me, mat)


def profile(name, points, y, mat):
    """A closed (x, z) outline, given counter-clockwise seen from +y, extruded from y[0] to y[1]."""
    n = len(points)
    verts = [(px, yy, pz) for yy in y for px, pz in points]
    faces = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))]
    faces += [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    return link(name, me, mat)


def text(body, x, y, z, size, mat):
    """Lettering facing the camera, centred on (y, z)."""
    curve = bpy.data.curves.new("st_text", "FONT")
    curve.font = bpy.data.fonts.load(FONT)
    curve.body = body
    curve.size = size
    curve.extrude = 0.02
    curve.space_character = 1.08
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
    data.color = (1.0, 0.55, 0.3)
    data.size, data.size_y = size_x, size_y
    ob = bpy.data.objects.new("st_lamp", data)
    ob.location = location
    station.objects.link(ob)


# Forecourt: an apron that starts flush with the asphalt, rises to the verge's height over the first
# 2.5 m and runs back past the kiosk. No front face, so it meets the road without a step. Wider than
# the building to the left, where the afternoon sun throws the canopy's shadow.
BACK, RISE, TOPZ = FRONT - 6.5, ROAD_EDGE - 2.5, GROUND + 0.05
SLAB_Y = (-13.0, 8.4)
# Its underside stays at road level: a face below the asphalt would show as a dark band, since the
# road is not in this pass to hide it.
profile("forecourt", [(ROAD_EDGE + 0.15, 0.012), (ROAD_EDGE + 0.15, 0.0), (BACK, 0.0), (BACK, TOPZ), (RISE, TOPZ)], SLAB_Y, CONCRETE)
box("kerb_back", (BACK, BACK + 0.2), SLAB_Y, (TOPZ, TOPZ + 0.15), KERB)
for y in (SLAB_Y[0], SLAB_Y[1] - 0.2):
    box("kerb_side", (BACK, RISE - 1.0), (y, y + 0.2), (TOPZ, TOPZ + 0.15), KERB)
# Expansion joints, every 3.6 m across and one along: they give the slab its scale.
for k in range(1, 6):
    y = SLAB_Y[0] + k * (SLAB_Y[1] - SLAB_Y[0]) / 6
    box("joint", (BACK + 0.2, RISE), (y, y + 0.03), (TOPZ - 0.01, TOPZ + 0.002), JOINT)
box("joint_long", (FRONT + 5.6, FRONT + 5.63), SLAB_Y, (TOPZ - 0.01, TOPZ + 0.002), JOINT)

# Canopy over the pumps: a thin white deck, a dark band under it, lit panels in the ceiling, and one
# line of warm light along the front edge (the accent, as a light source).
TOP = TOPZ + 4.4
CANOPY_X, CANOPY_Y = (FRONT - 1.0, FRONT + 5.0), (-5.0, 4.4)
box("canopy", CANOPY_X, CANOPY_Y, (TOP + 0.06, TOP + 0.5), WHITE)
box("canopy_band", (CANOPY_X[0] + 0.06, CANOPY_X[1] - 0.06), (CANOPY_Y[0] + 0.06, CANOPY_Y[1] - 0.06), (TOP - 0.06, TOP + 0.06), DARK)
box("canopy_line", (CANOPY_X[1] - 0.05, CANOPY_X[1] + 0.01), (CANOPY_Y[0] + 0.02, CANOPY_Y[1] - 0.02), (TOP + 0.06, TOP + 0.1), LIT)
for y in (-3.6, -0.8, 2.0):
    box("canopy_panel", (FRONT + 1.4, FRONT + 3.4), (y, y + 1.0), (TOP - 0.075, TOP - 0.06), PANEL)
text(NAME, CANOPY_X[1] + 0.03, (CANOPY_Y[0] + CANOPY_Y[1]) / 2, TOP + 0.3, 0.26, DARK)
for y in (-3.7, 2.9):
    box("post", (FRONT + 2.25, FRONT + 2.5), (y, y + 0.25), (TOPZ, TOP), STEEL)

# Pump island: two pumps, a bollard at each end.
box("island", (FRONT + 1.6, FRONT + 3.1), (-4.4, 3.8), (TOPZ, TOPZ + 0.18), KERB)
for y in (-4.2, 3.4):
    box("bollard", (FRONT + 2.25, FRONT + 2.45), (y, y + 0.2), (TOPZ + 0.18, TOPZ + 1.05), STEEL)
for y in (-2.0, 0.9):
    base = TOPZ + 0.18
    box("pump", (FRONT + 2.0, FRONT + 2.7), (y, y + 0.8), (base, base + 1.55), DARK)
    box("pump_cap", (FRONT + 1.95, FRONT + 2.75), (y - 0.05, y + 0.85), (base + 1.55, base + 1.7), WHITE)
    box("pump_display", (FRONT + 2.7, FRONT + 2.73), (y + 0.14, y + 0.66), (base + 0.95, base + 1.35), LIT)
    box("pump_keys", (FRONT + 2.7, FRONT + 2.72), (y + 0.2, y + 0.6), (base + 0.55, base + 0.8), STEEL)
    box("pump_nozzle", (FRONT + 2.2, FRONT + 2.5), (y + 0.8, y + 0.88), (base + 0.7, base + 1.2), STEEL)

# Kiosk to the right, set back: dark cladding, a shop window with mullions and stocked shelves
# behind it, a glass door, a flat roof with an overhang.
KX, KY, KZ = (FRONT - 4.5, FRONT), (2.6, 6.6), (TOPZ, TOPZ + 3.1)
box("kiosk_back", (KX[0], KX[0] + 0.15), KY, KZ, DARK)
box("kiosk_left", KX, (KY[0], KY[0] + 0.15), KZ, DARK)
box("kiosk_right", KX, (KY[1] - 0.15, KY[1]), KZ, DARK)
box("kiosk_plinth", (KX[1] - 0.15, KX[1]), (KY[0] + 1.1, KY[1]), (KZ[0], KZ[0] + 0.7), DARK)
box("kiosk_head", (KX[1] - 0.15, KX[1]), KY, (KZ[1] - 0.5, KZ[1]), DARK)
box("kiosk_door", (KX[1] - 0.1, KX[1] - 0.06), (KY[0] + 0.2, KY[0] + 1.05), (KZ[0], KZ[1] - 0.5), GLASS)
box("kiosk_door_bar", (KX[1] - 0.05, KX[1] - 0.02), (KY[0] + 0.85, KY[0] + 0.9), (KZ[0] + 0.9, KZ[0] + 1.5), STEEL)
box("kiosk_inside", (KX[0] + 0.15, KX[0] + 0.2), (KY[0] + 0.15, KY[1] - 0.15), KZ, INSIDE)
box("kiosk_floor", KX, KY, (KZ[0], KZ[0] + 0.03), SHELF)
for z in (0.9, 1.5, 2.1):
    box("kiosk_shelf", (KX[0] + 0.2, KX[0] + 0.55), (KY[0] + 1.3, KY[1] - 0.3), (KZ[0] + z, KZ[0] + z + 0.04), SHELF)
    for k in range(7):
        y = KY[0] + 1.4 + k * 0.36
        height = 0.22 + 0.12 * ((k * 3 + int(z * 10)) % 3)
        box("kiosk_goods", (KX[0] + 0.25, KX[0] + 0.5), (y, y + 0.26), (KZ[0] + z + 0.04, KZ[0] + z + 0.04 + height), GOODS[(k + int(z * 10)) % 3])
box("kiosk_counter", (KX[0] + 1.6, KX[0] + 2.2), (KY[0] + 1.5, KY[1] - 0.5), (KZ[0], KZ[0] + 1.0), STEEL)
for y in (KY[0] + 1.1, KY[0] + 2.25, KY[0] + 3.4):
    box("kiosk_mullion", (KX[1] - 0.1, KX[1]), (y, y + 0.06), (KZ[0] + 0.7, KZ[1] - 0.5), STEEL)
box("kiosk_roof", (KX[0] - 0.3, KX[1] + 0.8), (KY[0] - 0.3, KY[1] + 0.3), (KZ[1], KZ[1] + 0.16), ROOF)
box("kiosk_panel", (KX[0] + 1.0, KX[1] - 0.8), (KY[0] + 1.0, KY[1] - 0.8), (KZ[1] - 0.04, KZ[1] - 0.02), PANEL)

lamp((FRONT + 2.4, -0.8, TOP - 0.2), 1100, 6.5, 2.5)
lamp(((KX[0] + KX[1]) / 2, (KY[0] + KY[1]) / 2, KZ[1] - 0.15), 320, 2.5, 2.5)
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
