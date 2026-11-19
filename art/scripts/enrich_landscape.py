"""Enrich a stop scene's landscape: morning backlight, ground fog, and Kempen landmarks. Idempotent.

Run headless, with the features to apply (default: all):
    FEATURES=light,fog blender -b art/home/home.blend --python art/scripts/enrich_landscape.py
Add SAVE=1 to write the .blend; without it nothing is saved, so a variant can be rendered by running
render_layers.py after this script in the same Blender process.

Features:
- light: a low sun ahead and to the left of the camera (backlight), so the trees stand dark against
  a bright haze, the meadow gets long tree shadows and the car a rim of light along its roof. Less
  sky fill, so there is a key direction at all (the M2 render read overcast).
- fog: ground fog as a volume lying on the meadow and between the trees (in the tree layer), and a
  thin valley fog among the hills (in the hill layer). It separates the depth planes and glows in
  the backlight. Volumes belong to one layer collection, so each pass carries its own fog.
- poles: a line of wooden telephone poles on the far verge, in the road layer (they cast shadows
  on the verge, which must move with them), two per tile so the line tiles seamlessly.
- trees: a row of poplars and a few broadleaf trees on the meadow, breaking the wall of firs.
- church: a village church tower on a hill, a landmark above the forest line. The hill layer
  moves at 0.06 of the road, so it never comes by twice in one drive.

Models: Poly Haven `modular_electricity_poles` and `tree_small_02` (CC0), downloaded to
art/assets/polyhaven/ (see ASSETS.md). Their images are packed into the .blend on save.
"""

import math
import os
import random

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

FEATURES = set(filter(None, os.environ.get("FEATURES", "light,fog,poles,trees,church").split(",")))
scene = bpy.context.scene

REPO = os.path.abspath(os.path.join(os.path.dirname(bpy.data.filepath), "..", ".."))
ASSETS = os.path.join(REPO, "art", "assets", "polyhaven")
H_PER_M = 24 / 84.9  # frame heights per metre of distance (vertical sensor fit, 84.9 mm lens)
CAMERA_X = 40.0  # the camera looks along -x from here; screen right is +y
TILE = 4.0  # tile width in frame heights

# Sun direction: azimuth from the camera's view direction (-x) toward screen left (-y), elevation.
# The frame spans about 36 degrees each side of the view direction. A sun near its edge (first tried
# at 35 degrees) makes everything that depends on the viewing angle (glare on the asphalt, sheen on
# the meadow, the fog's forward glow) far brighter at one end of the frame, so the tiles no longer
# matched where they wrap. At 75 degrees the sun is well outside the frame and the scene still reads
# backlit (DECISIONS.md, 2026-11-19).
SUN = {
    "azimuth": float(os.environ.get("SUN_AZ", "75")),
    "elevation": float(os.environ.get("SUN_EL", "10")),
    "energy": 5.0,
    "angle": 3.0,
}
FOG_ANISOTROPY = float(os.environ.get("FOG_ANISO", "0.3"))  # some forward glow, little left-right slope
WORLD_STRENGTH = 0.45


def frame_metres(depth):
    """One frame height in metres at a camera distance."""
    return H_PER_M * depth


def material(name, color, roughness):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = roughness
    return mat


def child_collection(layer, name):
    """An empty child collection of a layer collection (emptied if it exists): rebuilding is idempotent."""
    col = bpy.data.collections.get(name)
    if col is None:
        col = bpy.data.collections.new(name)
        bpy.data.collections[layer].children.link(col)
    for ob in list(col.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    return col


def append(folder, blend, kind, names):
    """Appends data blocks from a downloaded model and makes its image paths absolute, so they load."""
    with bpy.data.libraries.load(os.path.join(ASSETS, folder, blend), link=False) as (src, dst):
        setattr(dst, kind, [n for n in getattr(src, kind) if n in names])
    for im in bpy.data.images:
        if im.packed_file or not im.filepath.startswith("//"):
            continue
        candidate = os.path.normpath(os.path.join(ASSETS, folder, im.filepath[2:]))
        if os.path.exists(candidate):
            im.filepath = candidate
    return getattr(dst, kind)


# --- light ---------------------------------------------------------------------------------


def set_light():
    az, el = math.radians(SUN["azimuth"]), math.radians(SUN["elevation"])
    to_sun = Vector((-math.cos(az) * math.cos(el), -math.sin(az) * math.cos(el), math.sin(el)))
    sun = bpy.data.objects["sun"]
    sun.rotation_mode = "QUATERNION"
    sun.rotation_quaternion = to_sun.to_track_quat("Z", "Y")
    sun.data.energy = SUN["energy"]
    sun.data.angle = math.radians(SUN["angle"])
    bg = next(n for n in scene.world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Strength"].default_value = WORLD_STRENGTH


# --- fog -----------------------------------------------------------------------------------


def fog_material(name, density, falloff, base_z=0.0, variation=0.5, scale=0.012):
    """Volume whose density falls off with height: density * exp(-(z - base_z) / falloff),
    broken up by a large, soft noise so it lies in banks rather than as a flat sheet."""
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    vol = nt.nodes.new("ShaderNodeVolumePrincipled")
    vol.inputs["Color"].default_value = (1, 1, 1, 1)
    vol.inputs["Anisotropy"].default_value = FOG_ANISOTROPY
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    xyz = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(geo.outputs["Position"], xyz.inputs["Vector"])

    def op(operation, a, b):
        n = nt.nodes.new("ShaderNodeMath")
        n.operation = operation
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                nt.links.new(v, n.inputs[i])
        return n.outputs[0]

    height = op("SUBTRACT", xyz.outputs["Z"], base_z)
    profile = op("EXPONENT", op("DIVIDE", height, -falloff), 0)
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale
    noise.inputs["Detail"].default_value = 3
    nt.links.new(geo.outputs["Position"], noise.inputs["Vector"])
    banks = op("ADD", op("MULTIPLY", op("SUBTRACT", noise.outputs["Fac"], 0.5), 2 * variation), 1)
    density_out = op("MULTIPLY", op("MULTIPLY", profile, banks), density)
    nt.links.new(op("MAXIMUM", density_out, 0), vol.inputs["Density"])
    nt.links.new(vol.outputs["Volume"], out.inputs["Volume"])
    return mat


def fog_box(name, collection, x0, x1, half_y, z1, mat):
    """Box from x0 to x1 (world), y in [-half_y, half_y], z in [-1, z1]."""
    ob = bpy.data.objects.get(name)
    if ob is None:
        me = bpy.data.meshes.new(name)
        verts = [(x, y, z) for x in (0, 1) for y in (0, 1) for z in (0, 1)]
        faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        me.from_pydata(verts, [], faces)
        ob = bpy.data.objects.new(name, me)
        bpy.data.collections[collection].objects.link(ob)
    ob.location = (min(x0, x1), -half_y, -1)
    ob.scale = (abs(x1 - x0), 2 * half_y, z1 + 1)
    ob.data.materials.clear()
    ob.data.materials.append(mat)
    ob.visible_shadow = False  # fog dims light by scattering, not by hard shadows on the ground
    return ob


def add_fog():
    # Tree layer: from just behind the far verge (depth 70 m) to past the forest band (340 m). Capped
    # at 9 m: higher up the fog is under a fifth of its ground density, and a taller box drew a faint
    # veil over the whole sky near the camera, which made the tree layer taller and heavier for nothing.
    fog_box("fog_trees", "L_trees", -30, -300, 260, 9, fog_material("fog_ground", 0.0065, 4.5, variation=0.85, scale=0.02))
    # Hill layer: valley fog among the hills (340 to 990 m), lying in the low ground.
    fog_box("fog_hills", "L_hills", -300, -950, 700, 45, fog_material("fog_valley", 0.0022, 14.0, scale=0.003))
    scene.cycles.volume_step_rate = 4.0  # large, soft volumes: coarser steps are invisible and much faster


# --- poles ---------------------------------------------------------------------------------


def collection_objects(collection):
    """Objects of a collection and its children. (`all_objects` crashes on a collection that is not
    linked to a scene, as an appended one is.)"""
    for ob in collection.objects:
        yield ob
    for child in collection.children:
        yield from collection_objects(child)


def joined_mesh(collection, name, origin):
    """One mesh holding every mesh object of a collection, transforms applied, origin moved to `origin`."""
    bm = bmesh.new()
    materials = []
    for ob in collection_objects(collection):
        if ob.type != "MESH":
            continue
        tmp = ob.data.copy()
        tmp.transform(Matrix.Translation(-origin) @ ob.matrix_world)
        offset = len(materials)
        materials.extend(tmp.materials)
        for poly in tmp.polygons:
            poly.material_index += offset
        bm.from_mesh(tmp)
        bpy.data.meshes.remove(tmp)
    me = bpy.data.meshes.get(name) or bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.clear()
    for m in materials:
        me.materials.append(m)
    return me


def darken(mat, tint):
    """Multiplies a material's base colour texture by a tint (once: a rerun finds the node in place)."""
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    socket = bsdf.inputs["Base Color"]
    mix = nt.nodes.get("darken")
    if mix is None:
        if not socket.links:
            return
        source = socket.links[0].from_socket
        mix = nt.nodes.new("ShaderNodeMix")
        mix.name = "darken"
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1.0
        # The Mix node has float, vector and colour sockets of the same names; take the colour ones.
        a, b = (s for s in mix.inputs if s.type == "RGBA")
        nt.links.new(source, a)
        nt.links.new(next(s for s in mix.outputs if s.type == "RGBA"), socket)
    next(s for s in mix.inputs if s.type == "RGBA" and s.name == "B").default_value = (*tint, 1)


def add_poles():
    """Telephone poles every half tile along the far verge, with three sagging wires."""
    col = child_collection("L_road", "kempen_poles")
    preset = bpy.data.collections.get("preset_02")
    if preset is None:
        preset = append("modular_electricity_poles", "modular_electricity_poles_1k.blend", "collections", ["preset_02"])[0]
    template = joined_mesh(preset, "telephone_pole", Vector((-4.5, 0.0, 0.0)))  # the preset's pole foot
    darken(bpy.data.materials["modular_electricity_poles"], (0.42, 0.38, 0.34))  # weathered, tarred wood

    x = -8.0  # world x of the line: 48 m from the camera, on the far verge
    depth = CAMERA_X - x
    period = TILE * frame_metres(depth) / 2  # two poles per tile at this depth
    scale = 1.2  # 7.2 m poles
    first = -6.0  # a pole just left of the parked car
    # One pole past each frame edge (2.3 H from the middle), so the wires reach both edges: the seam
    # cut blends the two ends of the frame, and a wire missing at one end left a gap there.
    span = 2.3 * frame_metres(depth) + period
    k = math.floor((-span - first) / period)
    ys = []
    while first + k * period < span:
        ys.append(first + k * period)
        k += 1
    for i, y in enumerate(ys):
        ob = bpy.data.objects.new(f"pole_{i:02d}", template)
        ob.location = (x, y, 0.25)
        ob.scale = (scale, scale, scale)
        col.objects.link(ob)

    wire = material("wire", (0.02, 0.02, 0.02), 0.6)
    top = 0.25 + scale * 5.95
    for j, dx in enumerate((-0.5, 0.5, 0.0)):
        z0 = top if dx else top + 0.35
        curve = bpy.data.curves.new(f"wire_{j}", "CURVE")
        curve.dimensions = "3D"
        curve.bevel_depth = 0.008
        curve.bevel_resolution = 1
        spline = curve.splines.new("POLY")
        points = []
        for a, b in zip(ys, ys[1:]):
            for t in range(12):
                u = t / 12
                points.append((x + dx * scale, a + (b - a) * u, z0 - 0.45 * 4 * u * (1 - u)))
        points.append((x + dx * scale, ys[-1], z0))
        spline.points.add(len(points) - 1)
        for p, co in zip(spline.points, points):
            p.co = (*co, 1)
        ob = bpy.data.objects.new(f"wire_{j}", curve)
        ob.data.materials.append(wire)
        col.objects.link(ob)
    print("poles:", len(ys), "every", round(period, 2), "m at", depth, "m")


# --- trees ---------------------------------------------------------------------------------


def inside_tile(y, depth, margin=1.6):
    """True if y (world) stays out of the strips where the tile wraps (0.6 H at each frame edge)."""
    return abs(y) < margin * frame_metres(depth)


def add_trees():
    col = child_collection("L_trees", "kempen_trees")
    tree = bpy.data.objects.get("tree_small_02_LOD1")
    if tree is None:
        tree = append("tree_small_02", "tree_small_02_1k.blend", "objects", ["tree_small_02_LOD1"])[0]
    me = tree.data
    rng = random.Random(7)
    # A row of poplars along a field edge, 100 m out: narrow, tall, evenly spaced. Each poplar is three
    # stretched trees turned 120 degrees apart, for a dense column instead of an airy crown.
    x, depth, y, poplars = -60.0, 100.0, -12.0, 0
    while inside_tile(y, depth):
        s = rng.uniform(0.95, 1.08)
        turn = rng.uniform(0, math.tau)
        for third in range(3):
            ob = bpy.data.objects.new(f"poplar_{poplars:02d}_{third}", me)
            ob.location = (x + rng.uniform(-0.4, 0.4), y + rng.uniform(-0.25, 0.25), 0.2)
            ob.rotation_euler = (0, 0, turn + third * math.tau / 3)
            ob.scale = (0.85 * s, 0.85 * s, 2.7 * s)  # about 12 m tall, 2.6 m wide
            col.objects.link(ob)
        y += rng.uniform(8.0, 9.5)
        poplars += 1
    # Broadleaf trees standing free on the meadow, between the loose firs.
    broadleaf = 0
    for j, (x, y) in enumerate([(-44.0, -38.0), (-50.0, -21.0), (-41.0, 14.0), (-47.0, 56.0), (-58.0, -60.0)]):
        if not inside_tile(y, CAMERA_X - x):
            continue
        ob = bpy.data.objects.new(f"broadleaf_{j:02d}", me)
        s = rng.uniform(2.3, 2.9)
        ob.location = (x, y, 0.1)
        ob.rotation_euler = (0, 0, rng.uniform(0, math.tau))
        ob.scale = (s, s, s)
        col.objects.link(ob)
        broadleaf += 1
    print("trees:", poplars, "poplars and", broadleaf, "broadleaf")


# --- church --------------------------------------------------------------------------------


def add_church():
    """Square stone tower with an octagonal slate spire and a nave, on the highest hill right of the car."""
    col = child_collection("L_hills", "kempen_church")
    hills = bpy.data.objects["hills"]
    verts = [hills.matrix_world @ v.co for v in hills.data.vertices]
    ground = BVHTree.FromPolygons(verts, [p.vertices for p in hills.data.polygons])
    best = None
    for x in range(-560, -700, -10):
        for y in range(20, 120, 5):
            hit = ground.ray_cast(Vector((x, y, 500)), Vector((0, 0, -1)))
            if hit[0] is not None and (best is None or hit[0].z > best.z):
                best = hit[0]
    stone = material("church_stone", (0.42, 0.38, 0.33), 0.85)
    slate = material("church_slate", (0.06, 0.065, 0.07), 0.5)

    def solid(name, build, mat):
        bm = bmesh.new()
        build(bm)
        me = bpy.data.meshes.get(name) or bpy.data.meshes.new(name)
        bm.to_mesh(me)
        bm.free()
        me.materials.clear()
        me.materials.append(mat)
        ob = bpy.data.objects.new(name, me)
        ob.location = best
        col.objects.link(ob)

    def tower(bm):
        bmesh.ops.create_cube(bm, size=1.0)
        bmesh.ops.scale(bm, vec=(7, 7, 32), verts=bm.verts)
        bmesh.ops.translate(bm, vec=(0, 0, 12), verts=bm.verts)  # 4 m into the hill, top at 28 m

    def spire(bm):
        bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=4.6, radius2=0.05, depth=17)
        bmesh.ops.translate(bm, vec=(0, 0, 36.5), verts=bm.verts)

    def nave(bm):
        bmesh.ops.create_cube(bm, size=1.0)
        bmesh.ops.scale(bm, vec=(12, 26, 13), verts=bm.verts)
        bmesh.ops.translate(bm, vec=(0, 16, 3.5), verts=bm.verts)

    solid("church_tower", tower, stone)
    solid("church_spire", spire, slate)
    solid("church_nave", nave, stone)
    print("church at", tuple(round(c, 1) for c in best), "depth", round(CAMERA_X - best.x))


if "light" in FEATURES:
    set_light()
if "fog" in FEATURES:
    add_fog()
if "poles" in FEATURES:
    add_poles()
if "trees" in FEATURES:
    add_trees()
if "church" in FEATURES:
    add_church()

print("enriched:", sorted(FEATURES))
if os.environ.get("SAVE") == "1":
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_mainfile()
    print("saved", bpy.data.filepath)
