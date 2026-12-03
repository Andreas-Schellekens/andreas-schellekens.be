"""
The game controller that lies in the glovebox of "Onderweg" (Offroad.svelte): rendered as a
turntable, so the page can turn it under the pointer without a 3D library.

Source: Poly Haven "Gamepad" (CC0, ASSETS.md), glTF in art/assets/gamepad/. The model is one
mesh with its cable; the cable and the plug are cut off, the pad has no brand on it.

    blender -b --python art/scripts/controller.py

Writes art/renders/controller/f_00.png .. f_23.png (transparent), which
art/scripts/export_controller.mjs packs into one sheet.
"""
import math
import os

import bpy
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SOURCE = os.path.join(ROOT, 'art', 'assets', 'gamepad', 'gamepad_1k.gltf')
OUT = os.path.join(ROOT, 'art', 'renders', 'controller')
FRAMES = 24
SIZE = (320, 240)
# The pad itself in the model's own space (metres); everything outside is cable.
PAD = ((-0.06, 0.10), (-0.23, -0.155))

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SOURCE)
mesh = next(o for o in bpy.data.objects if o.type == 'MESH')
bpy.context.view_layer.objects.active = mesh
mesh.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.separate(type='LOOSE')
bpy.ops.object.mode_set(mode='OBJECT')

keep = []
for part in [o for o in bpy.data.objects if o.type == 'MESH']:
    corners = [part.matrix_world @ Vector(c) for c in part.bound_box]
    inside = all(PAD[0][0] <= c.x <= PAD[0][1] and PAD[1][0] <= c.y <= PAD[1][1] for c in corners)
    if inside:
        keep.append(part)
    else:
        bpy.data.objects.remove(part, do_unlink=True)

bpy.ops.object.select_all(action='DESELECT')
for part in keep:
    part.select_set(True)
bpy.context.view_layer.objects.active = keep[0]
bpy.ops.object.join()
pad = bpy.context.view_layer.objects.active
# Bake the import's transform into the mesh and centre it on the origin, so it turns round its middle.
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
points = [v.co for v in pad.data.vertices]
low = Vector([min(p[i] for p in points) for i in range(3)])
high = Vector([max(p[i] for p in points) for i in range(3)])
pad.data.transform(__import__('mathutils').Matrix.Translation(-(low + high) / 2))
pad.rotation_mode = 'XYZ'
bpy.ops.object.shade_smooth()
reach = max(high - low) / 2

scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 96
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = SIZE
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'

world = bpy.data.worlds.new('world')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.75, 0.85, 0.82, 1)
world.node_tree.nodes['Background'].inputs[1].default_value = 0.7
scene.world = world

# One key light from the upper left, like the stage; the world fills the rest.
key = bpy.data.objects.new('key', bpy.data.lights.new('key', 'AREA'))
key.data.energy = 6
key.data.size = 0.4
key.location = (-0.25, -0.2, 0.4)
key.rotation_euler = (Vector((0, 0, 0)) - key.location).to_track_quat('-Z', 'Y').to_euler()
scene.collection.objects.link(key)

# The camera looks down at 52 degrees through a long lens, so the pad barely distorts as it turns.
camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
camera.data.lens = 120
elevation = math.radians(52)
distance = reach * 8.6
camera.location = (0, -math.cos(elevation) * distance, math.sin(elevation) * distance)
camera.rotation_euler = (Vector((0, 0, 0)) - camera.location).to_track_quat('-Z', 'Y').to_euler()
scene.collection.objects.link(camera)
scene.camera = camera

os.makedirs(OUT, exist_ok=True)
for frame in range(FRAMES):
    pad.rotation_euler = (0, 0, math.radians(360 * frame / FRAMES))
    scene.render.filepath = os.path.join(OUT, f'f_{frame:02d}.png')
    bpy.ops.render.render(write_still=True)
print('DONE', FRAMES, 'frames, reach', round(reach, 4))
