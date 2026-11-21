"""Build a stop's landmark and render it as stop scenery.

Run headless after stop_scene.py, in the same Blender process; nothing is saved:
    STOP=contact blender -b art/home/home.blend --python art/scripts/stop_scene.py --python art/scripts/landmark.py
    STOP=about   blender -b art/home/home.blend --python art/scripts/stop_scene.py --python art/scripts/landmark.py
LAYER_PERCENT=50 renders at half size for a look.

Which landmark follows from the stop (Andreas, 2026-11-21):
- contact: a lit phone box on the far verge, the place where you reach someone.
- about: a house, a workshop and an office with the silhouette of someone at work behind the glass.
(The Topobinder station at Projecten is older and has its own script, station.py; the helpers here
are the same as there.)

Writes art/renders/<stop>/layer_landmark.png: the landmark on its own slab, alone, lit and shaded
by the landscape. Like the station it stands on concrete that starts flush with the asphalt and
covers the verge under it: the stage draws stop scenery over the road layer, which stops at another
phase at every stop, so nothing of that layer may show through or in front of the landmark.
"""

import math
import os

import bmesh
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

STOP = os.environ["STOP"]
SAMPLES = int(os.environ.get("LAYER_SAMPLES", "160"))
PERCENT = int(os.environ.get("LAYER_PERCENT", "100"))
LAYERS = ["L_ridge", "L_hills", "L_trees", "L_road", "L_grass", "L_front"]
# The camera looks along -x from x = 40; screen right is +y. The parked car is at y = 0, and a phone
# shows about 7 m either side of it at the buildings' depth.
FRONT = -15.0  # x of the buildings' front walls
ROAD_EDGE = -5.3  # far edge of the asphalt, at z = 0
GROUND = 0.2  # height of the verge
TOPZ = GROUND + 0.05  # top of a slab once it has risen from the road
GLOW = (1.0, 0.24, 0.05)  # warm light, the one accent (light sources); the grade pulls it toward Den
FONT = bpy.path.abspath("//../assets/fonts/Syne-Bold.ttf")

scene = bpy.context.scene
landmark = bpy.data.collections.new("landmark")
scene.collection.children.link(landmark)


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


def mottled(name, light, dark, scale=0.35, bump=0.15, grain=9.0):
    """Two tones mixed by a large soft noise (wear, damp), a finer noise as bump: concrete, brick, tiles."""
    mat = material(name, light, roughness=0.9)
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    coords = nt.nodes.new("ShaderNodeNewGeometry")
    wear = nt.nodes.new("ShaderNodeTexNoise")
    wear.inputs["Scale"].default_value = scale
    wear.inputs["Detail"].default_value = 6.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[0].color = 0.35, (*dark, 1)
    ramp.color_ramp.elements[1].position, ramp.color_ramp.elements[1].color = 0.7, (*light, 1)
    fine = nt.nodes.new("ShaderNodeTexNoise")
    fine.inputs["Scale"].default_value = grain
    bump_node = nt.nodes.new("ShaderNodeBump")
    bump_node.inputs["Strength"].default_value = bump
    for tex in (wear, fine):
        nt.links.new(coords.outputs["Position"], tex.inputs["Vector"])
    nt.links.new(wear.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(fine.outputs["Fac"], bump_node.inputs["Height"])
    nt.links.new(bump_node.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


CONCRETE = mottled("lm_concrete", (0.33, 0.34, 0.33), (0.2, 0.21, 0.2))
JOINT = material("lm_joint", (0.1, 0.11, 0.1), roughness=1.0)
KERB = material("lm_kerb", (0.46, 0.47, 0.46), roughness=0.85)
DARK = material("lm_dark", (0.03, 0.04, 0.036), roughness=0.6)
STEEL = material("lm_steel", (0.2, 0.22, 0.21), roughness=0.4, metallic=0.8)
WHITE = material("lm_white", (0.68, 0.7, 0.68), roughness=0.45)
ROOF = material("lm_roof", (0.02, 0.025, 0.025), roughness=0.5, metallic=0.6)
# Emission is low next to the station's: these interiors are seen in shade or at dusk, where the
# station's strengths burn out to white and the accent is lost.
LIT = material("lm_lit", GLOW, emission=1.6)
PANEL = material("lm_panel", (1.0, 0.62, 0.36), emission=2.0)  # ceiling lights: paler, they light the place
PAVING = mottled("lm_paving", (0.13, 0.14, 0.135), (0.08, 0.085, 0.08))
INSIDE = material("lm_inside", (0.5, 0.33, 0.2))
SHELF = material("lm_shelf", (0.12, 0.13, 0.12), roughness=0.7)
GOODS = [material(f"lm_goods_{i}", c, roughness=0.6) for i, c in enumerate([(0.5, 0.42, 0.3), (0.25, 0.3, 0.27), (0.6, 0.55, 0.5)])]
GLASS = material("lm_glass", (0.02, 0.03, 0.03), roughness=0.05)


def link(name, mesh, mat):
    mesh.materials.append(mat)
    ob = bpy.data.objects.new(name, mesh)
    landmark.objects.link(ob)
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
    """A closed (x, z) outline extruded from y[0] to y[1]."""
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


def round_part(name, centre, radius, depth, mat, sphere=False):
    """An upright cylinder, or a sphere, around `centre`."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    if sphere:
        bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=radius)
    else:
        bmesh.ops.create_cone(bm, cap_ends=True, segments=28, radius1=radius, radius2=radius, depth=depth)
    for v in bm.verts:
        v.co += Vector(centre)
    for f in bm.faces:
        f.smooth = True
    bm.to_mesh(me)
    bm.free()
    return link(name, me, mat)


def text(body, x, y, z, size, mat):
    """Lettering facing the camera, centred on (y, z)."""
    curve = bpy.data.curves.new("lm_text", "FONT")
    curve.font = bpy.data.fonts.load(FONT)
    curve.body = body
    curve.size = size
    curve.extrude = 0.01
    curve.space_character = 1.08
    curve.align_x = "CENTER"
    curve.align_y = "CENTER"
    curve.materials.append(mat)
    ob = bpy.data.objects.new("lm_text", curve)
    ob.location = (x, y, z)
    ob.rotation_euler = (math.pi / 2, 0, math.pi / 2)
    landmark.objects.link(ob)


def lamp(location, power, size_x, size_y, color=(1.0, 0.55, 0.3)):
    data = bpy.data.lights.new("lm_lamp", "AREA")
    data.shape = "RECTANGLE"
    data.energy = power
    data.color = color
    data.size, data.size_y = size_x, size_y
    ob = bpy.data.objects.new("lm_lamp", data)
    ob.location = location
    landmark.objects.link(ob)


def slab(y, back, rise=2.5, joints=0, mat=CONCRETE):
    """Concrete that starts flush with the asphalt, rises to the verge's height and runs back to `back`.

    No front face, so it meets the road without a step; its underside stays at road level (a face
    below the asphalt would show as a dark band, since the road is not in this pass to hide it).
    """
    top = ROAD_EDGE - rise
    profile("slab", [(ROAD_EDGE + 0.15, 0.012), (ROAD_EDGE + 0.15, 0.0), (back, 0.0), (back, TOPZ), (top, TOPZ)], y, mat)
    for k in range(1, joints):
        at = y[0] + k * (y[1] - y[0]) / joints
        box("joint", (back, top), (at, at + 0.03), (TOPZ - 0.01, TOPZ + 0.002), JOINT)


def phone_box():
    """A phone box, glazed on three sides, lit from inside: a name band in the accent under the roof."""
    cx, cy, half, height = -8.3, 4.6, 0.5, 2.25
    x, y = (cx - half, cx + half), (cy - half, cy + half)
    # Dark paving: pale concrete catches the last low sun and reads as a white patch at dusk.
    slab((cy - 1.1, cy + 1.1), cx - 1.1, rise=1.2, mat=PAVING)
    base = TOPZ
    box("pb_plinth", (x[0] - 0.04, x[1] + 0.04), (y[0] - 0.04, y[1] + 0.04), (base, base + 0.1), DARK)
    for px in x:
        for py in y:
            box("pb_post", (px - 0.035, px + 0.035), (py - 0.035, py + 0.035), (base, base + height), DARK)
    # Glazing bars on the three open sides, and a kick panel at the bottom; the back is closed.
    for z in (0.75, 1.4):
        box("pb_bar", (x[1] - 0.02, x[1] + 0.02), y, (base + z, base + z + 0.03), DARK)
        for py in y:
            box("pb_bar", x, (py - 0.02, py + 0.02), (base + z, base + z + 0.03), DARK)
    box("pb_kick", (x[1] - 0.02, x[1] + 0.02), y, (base + 0.1, base + 0.42), DARK)
    for py in y:
        box("pb_kick", x, (py - 0.02, py + 0.02), (base + 0.1, base + 0.42), DARK)
    box("pb_back", (x[0] - 0.03, x[0] + 0.02), y, (base, base + height), DARK)
    box("pb_board", (x[0] + 0.02, x[0] + 0.04), (y[0] + 0.05, y[1] - 0.05), (base + 0.45, base + height - 0.05), INSIDE)
    box("pb_handle", (x[1] + 0.02, x[1] + 0.05), (y[1] - 0.16, y[1] - 0.12), (base + 0.95, base + 1.3), STEEL)
    # The phone on the back wall: body, handset, a shelf under it.
    box("pb_phone", (x[0] + 0.04, x[0] + 0.16), (cy - 0.16, cy + 0.16), (base + 1.05, base + 1.55), SHELF)
    box("pb_handset", (x[0] + 0.16, x[0] + 0.21), (cy - 0.14, cy - 0.07), (base + 1.1, base + 1.5), DARK)
    box("pb_keys", (x[0] + 0.16, x[0] + 0.17), (cy - 0.02, cy + 0.12), (base + 1.15, base + 1.35), STEEL)
    box("pb_shelf", (x[0] + 0.04, x[0] + 0.3), (y[0] + 0.06, y[1] - 0.06), (base + 0.9, base + 0.93), STEEL)
    # Roof: a lit name band on the three open sides, a dark cap over it.
    top = base + height
    box("pb_band", (x[0] - 0.03, x[1] + 0.03), (y[0] - 0.03, y[1] + 0.03), (top, top + 0.2), LIT)
    box("pb_cap", (x[0] - 0.08, x[1] + 0.08), (y[0] - 0.08, y[1] + 0.08), (top + 0.2, top + 0.27), ROOF)
    text("TELEFOON", x[1] + 0.035, cy, top + 0.1, 0.105, DARK)
    box("pb_ceiling", (x[0] + 0.1, x[1] - 0.1), (y[0] + 0.1, y[1] - 0.1), (top - 0.02, top), PANEL)
    lamp((cx, cy, top - 0.08), 16, 0.6, 0.6)


def cutout(name, points, x, mat):
    """A flat shape: a closed (y, z) outline, a few centimetres thick, standing at x."""
    n = len(points)
    verts = [(xx, py, pz) for xx in (x - 0.01, x + 0.01) for py, pz in points]
    faces = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))]
    faces += [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    return link(name, me, mat)


def silhouette(x, y):
    """Someone seated at a desk, facing +y, as one flat dark shape against the lit room.

    Andreas (2026-11-21): a silhouette in the window is enough, no modelled person. The outline runs
    up the back, over the head, down the front, along the arm to the keys, and down the legs.
    """
    head = [(y + 0.06 + 0.115 * math.cos(math.radians(a)), TOPZ + 1.42 + 0.115 * math.sin(math.radians(a))) for a in range(215, -36, -25)]
    outline = (
        [(y - 0.18, TOPZ + 0.5), (y - 0.2, TOPZ + 1.12), (y - 0.1, TOPZ + 1.27), (y - 0.03, TOPZ + 1.31)]
        + head
        + [(y + 0.13, TOPZ + 1.3), (y + 0.15, TOPZ + 1.12), (y + 0.5, TOPZ + 0.9), (y + 0.52, TOPZ + 0.82), (y + 0.17, TOPZ + 0.86)]
        + [(y + 0.13, TOPZ + 0.66), (y + 0.45, TOPZ + 0.66), (y + 0.45, TOPZ + 0.06), (y + 0.6, TOPZ + 0.06), (y + 0.6, TOPZ), (y + 0.31, TOPZ), (y + 0.31, TOPZ + 0.5)]
    )
    cutout("silhouette", outline, x, DARK)
    # The chair is furniture: a seat, a back, a post.
    box("chair_seat", (x - 0.24, x + 0.24), (y - 0.25, y + 0.25), (TOPZ + 0.42, TOPZ + 0.5), SHELF)
    box("chair_back", (x - 0.22, x + 0.22), (y - 0.3, y - 0.24), (TOPZ + 0.5, TOPZ + 1.05), SHELF)
    round_part("chair_post", (x, y, TOPZ + 0.22), 0.04, 0.44, STEEL)


def house():
    """A house, a workshop with its door open, and an office with a silhouette at work behind the glass."""
    back = FRONT - 7.5
    slab((-13.6, 8.4), back, joints=6)
    brick = mottled("lm_brick", (0.24, 0.19, 0.16), (0.14, 0.11, 0.095), scale=1.2, bump=0.3, grain=40.0)
    tiles = mottled("lm_tiles", (0.07, 0.075, 0.075), (0.035, 0.04, 0.04), scale=2.0, bump=0.4, grain=30.0)
    wall = mottled("lm_wall", (0.3, 0.3, 0.28), (0.2, 0.2, 0.19), scale=0.6)
    wood = material("lm_wood", (0.3, 0.2, 0.12))

    # House, on the left: one floor under a pitched roof, the eaves toward the road.
    hy, hb, eave, ridge = (-12.8, -6.0), FRONT - 7.0, TOPZ + 3.3, TOPZ + 6.3
    mid = (FRONT + hb) / 2
    # The wall profile in (x, z) is extruded along y; profile() takes (x, z) points.
    profile("h_body", [(FRONT, TOPZ), (FRONT, eave), (mid, ridge), (hb, eave), (hb, TOPZ)], hy, brick)
    slope = (ridge - eave) / (FRONT - mid)
    over = 0.45
    e0 = eave - over * slope
    profile(
        "h_roof",
        [(FRONT + over, e0), (FRONT + over, e0 + 0.16), (mid, ridge + 0.2), (hb - over, e0 + 0.16), (hb - over, e0), (mid, ridge + 0.02)],
        (hy[0] - 0.35, hy[1] + 0.35),
        tiles,
    )
    box("h_gutter", (FRONT + over - 0.02, FRONT + over + 0.1), (hy[0] - 0.35, hy[1] + 0.35), (e0 - 0.02, e0 + 0.1), STEEL)
    box("h_chimney", (mid - 1.6, mid - 1.0), (hy[0] + 0.9, hy[0] + 1.5), (ridge - 1.2, ridge + 0.7), brick)
    box("h_plinth", (FRONT, FRONT + 0.04), hy, (TOPZ, TOPZ + 0.45), DARK)
    for y0 in (hy[0] + 0.7, hy[1] - 2.3):
        box("h_window", (FRONT - 0.05, FRONT + 0.02), (y0, y0 + 1.6), (TOPZ + 1.0, TOPZ + 2.5), GLASS)
        box("h_sill", (FRONT, FRONT + 0.12), (y0 - 0.08, y0 + 1.68), (TOPZ + 0.93, TOPZ + 1.0), WHITE)
        for ya in (y0 - 0.05, y0 + 0.775, y0 + 1.6):
            box("h_frame", (FRONT, FRONT + 0.05), (ya, ya + 0.05), (TOPZ + 1.0, TOPZ + 2.5), WHITE)
        for za in (TOPZ + 0.98, TOPZ + 2.47):
            box("h_frame", (FRONT, FRONT + 0.05), (y0 - 0.05, y0 + 1.65), (za, za + 0.05), WHITE)
        box("h_curtain", (FRONT - 0.2, FRONT - 0.18), (y0, y0 + 1.6), (TOPZ + 1.0, TOPZ + 2.5), GOODS[2])
    door = hy[0] + 2.9
    box("h_door", (FRONT - 0.04, FRONT + 0.03), (door, door + 0.95), (TOPZ, TOPZ + 2.15), DARK)
    box("h_door_frame", (FRONT, FRONT + 0.05), (door - 0.06, door + 1.01), (TOPZ + 2.15, TOPZ + 2.22), WHITE)
    box("h_door_knob", (FRONT + 0.03, FRONT + 0.08), (door + 0.78, door + 0.82), (TOPZ + 1.0, TOPZ + 1.12), STEEL)
    box("h_step", (FRONT, FRONT + 0.4), (door - 0.15, door + 1.1), (TOPZ, TOPZ + 0.12), KERB)

    # Workshop, in the middle: dark cladding, the door rolled up, a bench and tyres inside.
    wy, wz, wb = (-5.6, 1.5), (TOPZ, TOPZ + 4.0), FRONT - 6.5
    gate = (-4.9, -0.5)
    box("w_back", (wb, wb + 0.15), wy, wz, DARK)
    box("w_left", (wb, FRONT), (wy[0], wy[0] + 0.15), wz, DARK)
    box("w_right", (wb, FRONT), (wy[1] - 0.15, wy[1]), wz, DARK)
    box("w_front_left", (FRONT - 0.15, FRONT), (wy[0], gate[0]), wz, DARK)
    box("w_front_right", (FRONT - 0.15, FRONT), (gate[1], wy[1]), wz, DARK)
    box("w_head", (FRONT - 0.15, FRONT), gate, (wz[0] + 3.1, wz[1]), DARK)
    box("w_roll", (FRONT - 0.5, FRONT - 0.15), gate, (wz[0] + 3.1, wz[0] + 3.45), STEEL)
    box("w_roof", (wb - 0.2, FRONT + 0.25), (wy[0] - 0.1, wy[1] + 0.1), (wz[1], wz[1] + 0.16), ROOF)
    box("w_floor", (wb, FRONT), wy, (wz[0], wz[0] + 0.02), CONCRETE)
    box("w_inside", (wb + 0.15, wb + 0.2), (wy[0] + 0.15, wy[1] - 0.15), wz, wall)
    box("w_bench", (wb + 0.2, wb + 0.95), (gate[0] + 0.2, gate[0] + 3.0), (wz[0] + 0.86, wz[0] + 0.92), INSIDE)
    for y0 in (gate[0] + 0.25, gate[0] + 2.85):
        box("w_bench_leg", (wb + 0.25, wb + 0.9), (y0, y0 + 0.08), (wz[0], wz[0] + 0.86), STEEL)
    box("w_drawers", (wb + 0.25, wb + 0.9), (gate[0] + 1.9, gate[0] + 2.8), (wz[0] + 0.1, wz[0] + 0.86), STEEL)
    box("w_board", (wb + 0.2, wb + 0.23), (gate[0] + 0.3, gate[0] + 2.9), (wz[0] + 1.25, wz[0] + 2.4), SHELF)
    for k in range(9):
        y0 = gate[0] + 0.45 + k * 0.27
        length = 0.3 + 0.18 * ((k * 5) % 3)
        box("w_tool", (wb + 0.23, wb + 0.26), (y0, y0 + 0.07 + 0.05 * (k % 2)), (wz[0] + 2.25 - length, wz[0] + 2.25), GOODS[k % 3])
    for k in range(4):
        round_part("w_tyre", (wb + 1.2, gate[1] - 0.7, wz[0] + 0.13 + k * 0.24), 0.33, 0.22, DARK)
    box("w_cabinet", (wb + 0.2, wb + 0.75), (gate[1] + 0.2, wy[1] - 0.3), (wz[0], wz[0] + 2.0), STEEL)
    for y0 in (-3.9, -1.5):
        box("w_panel", (FRONT - 4.0, FRONT - 2.2), (y0, y0 + 0.5), (wz[1] - 0.05, wz[1] - 0.03), PANEL)
    # Shelving with crates on the right wall, a second stack of tyres, a trolley jack on the floor.
    for z in (0.5, 1.2, 1.9):
        box("w_rack", (wb + 0.9, wb + 3.2), (gate[1] - 0.05, gate[1] + 0.4), (wz[0] + z, wz[0] + z + 0.04), STEEL)
        for k in range(4):
            x0 = wb + 1.0 + k * 0.55
            box("w_crate", (x0, x0 + 0.42), (gate[1] - 0.02, gate[1] + 0.36), (wz[0] + z + 0.04, wz[0] + z + 0.3 + 0.08 * ((k + int(z * 10)) % 2)), GOODS[(k + int(z * 10)) % 3])
    for k in range(3):
        round_part("w_tyre", (wb + 2.3, gate[1] - 1.5, wz[0] + 0.13 + k * 0.24), 0.33, 0.22, DARK)
    box("w_jack", (wb + 2.6, wb + 3.5), (gate[0] + 1.2, gate[0] + 1.5), (wz[0] + 0.02, wz[0] + 0.16), STEEL)
    lamp((FRONT - 3.1, (gate[0] + gate[1]) / 2, wz[1] - 0.2), 170, 3.0, 3.5)
    box("w_side_door", (FRONT - 0.02, FRONT + 0.03), (gate[1] + 0.5, gate[1] + 1.4), (wz[0], wz[0] + 2.1), STEEL)

    # Office, on the right, nearest the car: a glass front, a desk, a screen, someone at work.
    oy, oz, ob_ = (1.5, 7.6), (TOPZ, TOPZ + 3.0), FRONT - 4.5
    box("o_back", (ob_, ob_ + 0.15), oy, oz, DARK)
    box("o_right", (ob_, FRONT), (oy[1] - 0.15, oy[1]), oz, DARK)
    box("o_plinth", (FRONT - 0.15, FRONT), (oy[0] + 1.15, oy[1]), (oz[0], oz[0] + 0.35), DARK)
    box("o_head", (FRONT - 0.15, FRONT), oy, (oz[1] - 0.45, oz[1]), DARK)
    box("o_roof", (ob_ - 0.3, FRONT + 0.7), (oy[0], oy[1] + 0.3), (oz[1], oz[1] + 0.16), ROOF)
    box("o_floor", (ob_, FRONT), oy, (oz[0], oz[0] + 0.03), SHELF)
    box("o_inside", (ob_ + 0.15, ob_ + 0.2), (oy[0], oy[1] - 0.15), oz, wood)
    box("o_door", (FRONT - 0.1, FRONT - 0.06), (oy[0] + 0.2, oy[0] + 1.1), (oz[0], oz[1] - 0.45), GLASS)
    box("o_door_bar", (FRONT - 0.05, FRONT - 0.02), (oy[0] + 0.9, oy[0] + 0.95), (oz[0] + 0.9, oz[0] + 1.5), STEEL)
    for y0 in (oy[0] + 1.15, oy[0] + 2.75, oy[0] + 4.35):
        box("o_mullion", (FRONT - 0.1, FRONT), (y0, y0 + 0.06), (oz[0] + 0.35, oz[1] - 0.45), STEEL)
    # Shelves with books and boxes on the back wall.
    for z in (1.1, 1.65, 2.2):
        box("o_shelf", (ob_ + 0.2, ob_ + 0.5), (oy[0] + 1.6, oy[1] - 0.5), (oz[0] + z, oz[0] + z + 0.04), SHELF)
        for k in range(11):
            y0 = oy[0] + 1.7 + k * 0.36
            height = 0.2 + 0.1 * ((k * 3 + int(z * 10)) % 3)
            if (k + int(z * 10)) % 4:
                box("o_book", (ob_ + 0.25, ob_ + 0.45), (y0, y0 + 0.26), (oz[0] + z + 0.04, oz[0] + z + 0.04 + height), GOODS[(k + int(z * 10)) % 3])
    # The desk stands near the glass, along it; the silhouette sits at its left end and faces the screen.
    dx, dy = (FRONT - 2.0, FRONT - 1.1), (3.9, 6.3)
    box("o_desk", dx, dy, (oz[0] + 0.73, oz[0] + 0.77), wood)
    for y0 in (dy[0] + 0.05, dy[1] - 0.1):
        box("o_desk_leg", (dx[0] + 0.05, dx[1] - 0.05), (y0, y0 + 0.05), (oz[0], oz[0] + 0.73), STEEL)
    screen = material("lm_screen", (0.75, 0.95, 0.9), emission=3.0)
    sy = 4.75
    box("o_monitor", (dx[0] + 0.12, dx[1] - 0.12), (sy, sy + 0.04), (oz[0] + 0.92, oz[0] + 1.36), DARK)
    box("o_screen", (dx[0] + 0.15, dx[1] - 0.15), (sy - 0.005, sy), (oz[0] + 0.95, oz[0] + 1.33), screen)
    box("o_stand", (dx[0] + 0.4, dx[1] - 0.4), (sy + 0.04, sy + 0.09), (oz[0] + 0.77, oz[0] + 1.0), STEEL)
    box("o_keys", (dx[0] + 0.25, dx[1] - 0.25), (sy - 0.42, sy - 0.26), (oz[0] + 0.77, oz[0] + 0.79), SHELF)
    box("o_mug", (dx[0] + 0.1, dx[0] + 0.18), (sy + 0.5, sy + 0.58), (oz[0] + 0.77, oz[0] + 0.87), GOODS[2])
    round_part("o_lamp_post", (dx[0] + 0.15, dy[1] - 0.3, oz[0] + 1.0), 0.015, 0.46, STEEL)
    box("o_lamp_shade", (dx[0] + 0.05, dx[0] + 0.3), (dy[1] - 0.55, dy[1] - 0.25), (oz[0] + 1.23, oz[0] + 1.27), LIT)
    silhouette((dx[0] + dx[1]) / 2, sy - 0.75)
    box("o_panel", (FRONT - 3.0, FRONT - 1.5), (3.6, 5.6), (oz[1] - 0.04, oz[1] - 0.02), PANEL)
    lamp((FRONT - 2.2, 4.6, oz[1] - 0.15), 150, 2.5, 3.0)
    lamp((FRONT - 1.5, sy - 0.1, oz[0] + 1.15), 6, 0.3, 0.3, color=(0.75, 0.95, 0.9))


{"contact": phone_box, "about": house}[STOP]()
bpy.context.view_layer.update()

scene.render.engine = "CYCLES"
scene.cycles.device = "GPU"
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.color_depth = "8"
scene.render.resolution_percentage = PERCENT
bpy.data.collections["car"].hide_render = True

# Only the landmark shows; the landscape still lights and shades it.
for name in LAYERS:
    for ob in bpy.data.collections[name].all_objects:
        ob.visible_camera = False

# Border: the landmark's box on screen.
points = []
for ob in landmark.objects:
    if ob.type in {"MESH", "FONT"}:
        points += [world_to_camera_view(scene, scene.camera, ob.matrix_world @ Vector(c)) for c in ob.bound_box]
r = scene.render
r.use_border, r.use_crop_to_border = True, False
r.border_min_x, r.border_max_x = max(0, min(p.x for p in points) - 0.01), min(1, max(p.x for p in points) + 0.01)
r.border_min_y, r.border_max_y = max(0, min(p.y for p in points) - 0.02), min(1, max(p.y for p in points) + 0.02)
out_dir = bpy.path.abspath("//../renders/" + scene.name + "/")
os.makedirs(out_dir, exist_ok=True)
r.filepath = out_dir + "layer_landmark.png"
bpy.ops.render.render(write_still=True)
print("landmark: rendered", r.filepath)
