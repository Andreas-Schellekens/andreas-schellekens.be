"""The screen of Projecten (Showcase.svelte): a curved ultrawide monitor, seen from the front, with
a hole where its picture is, so the page can show a project's site behind it.

Modelled here, no asset of anyone else and no brand on it: the proportions of a 34 inch 21:9
panel with an 1800R curve on a flat foot, as the one on Andreas's desk.

    blender -b --python art/scripts/monitor.py

Writes art/renders/monitor/monitor.png (transparent, the screen a hole, the foot's shadow in the
alpha) and prints where the screen lies in the picture, in fractions of its width and height:
art/scripts/export_monitor.mjs and Showcase.svelte use those numbers.
"""

import json
import math
import os

import bmesh
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "art", "renders", "monitor")
SIZE = (2000, 1180)
SAMPLES = int(os.environ.get("MONITOR_SAMPLES", "128"))
PERCENT = int(os.environ.get("MONITOR_PERCENT", "100"))

# The panel, in metres. The picture is 21:9; the curve is a circle of radius R round the viewer.
PICTURE = (0.797, 0.334)
RADIUS = 1.8
BEZEL = 0.006  # top and sides
CHIN = 0.014
DEPTH = 0.016
CENTRE_Z = 0.36  # height of the picture's middle above the desk

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def material(name, color, metallic=0.0, roughness=0.5):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    return mat


def holdout(name):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    nodes.clear()
    out = nodes.new("ShaderNodeOutputMaterial")
    links.new(nodes.new("ShaderNodeHoldout").outputs[0], out.inputs["Surface"])
    return mat


def bend(x, y, z):
    """A point of the flat panel (x across, y toward the viewer, z up) on the curve: the viewer sits at y = +RADIUS."""
    angle = x / RADIUS
    r = RADIUS - y
    return Vector((r * math.sin(angle), RADIUS - r * math.cos(angle), z))


def slab(name, x0, x1, z0, z1, y0, y1, mat, cuts=48):
    """A box in the panel's flat space, bent onto the curve."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    front, back = [], []
    for i in range(cuts + 1):
        x = x0 + (x1 - x0) * i / cuts
        front.append((bm.verts.new(bend(x, y1, z0)), bm.verts.new(bend(x, y1, z1))))
        back.append((bm.verts.new(bend(x, y0, z0)), bm.verts.new(bend(x, y0, z1))))
    for i in range(cuts):
        bm.faces.new((front[i][0], front[i + 1][0], front[i + 1][1], front[i][1]))
        bm.faces.new((back[i + 1][0], back[i][0], back[i][1], back[i + 1][1]))
        bm.faces.new((front[i][1], front[i + 1][1], back[i + 1][1], back[i][1]))
        bm.faces.new((front[i + 1][0], front[i][0], back[i][0], back[i + 1][0]))
    bm.faces.new((front[0][0], front[0][1], back[0][1], back[0][0]))
    bm.faces.new((front[-1][1], front[-1][0], back[-1][0], back[-1][1]))
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    ob = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(ob)
    mesh.materials.append(mat)
    return ob


def box(name, centre, size, mat, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=centre)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        modifier = ob.modifiers.new("bevel", "BEVEL")
        modifier.width = bevel
        modifier.segments = 4
    ob.data.materials.append(mat)
    return ob


shell = material("shell", (0.006, 0.012, 0.01), roughness=0.4)
metal = material("metal", (0.16, 0.2, 0.19), metallic=1.0, roughness=0.36)
hw, hh = PICTURE[0] / 2, PICTURE[1] / 2
z_mid = CENTRE_Z
# The body behind the picture, and the picture itself a hair in front of it, as a hole.
slab("body", -hw - BEZEL, hw + BEZEL, z_mid - hh - CHIN, z_mid + hh + BEZEL, -DEPTH, 0.0, shell)
slab("picture", -hw, hw, z_mid - hh, z_mid + hh, 0.0, 0.0006, holdout("hole"))
# The thicker middle of the back, where the foot's arm takes hold.
slab("spine", -0.2, 0.2, z_mid - 0.1, z_mid + 0.1, -DEPTH - 0.03, -DEPTH, shell, cuts=12)

# The foot: a flat plate on the desk and a slim arm up to the back of the panel.
box("plate", (0.0, -0.11, 0.004), (0.3, 0.2, 0.008), metal, bevel=0.003)
box("arm", (0.0, -0.085, 0.16), (0.07, 0.014, 0.31), metal, bevel=0.003)

# The desk only catches the shadow of the foot and the panel.
bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 0, 0))
desk = bpy.context.active_object
desk.is_shadow_catcher = True

world = bpy.data.worlds.new("world")
world.use_nodes = True
background = world.node_tree.nodes["Background"]
background.inputs[0].default_value = (0.82, 0.9, 0.87, 1)
background.inputs[1].default_value = 0.75
scene.world = world

for name, location, energy, size in (("key", (-0.7, 2.0, 2.6), 160, 2.2), ("rim", (1.6, -0.6, 1.2), 50, 1.0)):
    light = bpy.data.objects.new(name, bpy.data.lights.new(name, "AREA"))
    light.data.energy = energy
    light.data.size = size
    light.location = location
    light.rotation_mode = "QUATERNION"
    light.rotation_quaternion = (Vector((0, 0, z_mid)) - Vector(location)).to_track_quat("-Z", "Y")
    scene.collection.objects.link(light)

# The camera: in front, a little above the middle of the picture, far enough that the curve only
# shows as a slight bow of the top and bottom edges.
data = bpy.data.cameras.new("cam")
data.lens = 70
camera = bpy.data.objects.new("cam", data)
scene.collection.objects.link(camera)
camera.location = (0.0, 2.3, z_mid + 0.1)
camera.rotation_mode = "QUATERNION"
camera.rotation_quaternion = (Vector((0.0, 0.0, z_mid - 0.085)) - camera.location).to_track_quat("-Z", "Y")
scene.camera = camera

scene.render.engine = "CYCLES"
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = SIZE
scene.render.resolution_percentage = PERCENT
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"
bpy.context.view_layer.update()

# Where the picture lies in the frame: the box round its corners and the middle of its edges.
points = []
for i in range(25):
    x = -hw + PICTURE[0] * i / 24
    for z in (z_mid - hh, z_mid + hh):
        u, v, _ = world_to_camera_view(scene, camera, bend(x, 0.0006, z))
        points.append((u, 1 - v))
screen = {
    "left": min(p[0] for p in points),
    "right": max(p[0] for p in points),
    "top": min(p[1] for p in points),
    "bottom": max(p[1] for p in points),
}
os.makedirs(OUT, exist_ok=True)
with open(os.path.join(OUT, "screen.json"), "w") as handle:
    json.dump({"size": SIZE, "screen": screen}, handle, indent=1)
print("monitor: screen", json.dumps(screen))
scene.render.filepath = os.path.join(OUT, "monitor.png")
bpy.ops.render.render(write_still=True)
print("monitor: wrote", scene.render.filepath)
