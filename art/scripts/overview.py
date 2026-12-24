"""One picture of how a stop's scene is built, seen from above and aside: a film set, with only what
the side camera sees. For docs/renders/ (previews.mjs converts it), not for the site.

Run headless; the scene is never saved:
    blender -b art/home/home.blend --python art/scripts/overview.py
"""

import os

import bpy
from mathutils import Vector

OUT = os.path.join(os.path.dirname(os.path.dirname(bpy.data.filepath)), "renders", "home", "overview.png")
EXTRA = ("car", "kempen_church", "kempen_poles", "kempen_trees")

scene = bpy.context.scene
# Workbench: the shapes without light or textures, in a second. Its object colours crash on this
# scene (Blender 5.2), its material colours do not.
scene.render.engine = "BLENDER_WORKBENCH"
shading = scene.display.shading
shading.light = "STUDIO"
shading.color_type = "MATERIAL"
shading.show_cavity = True
shading.background_type = "VIEWPORT"
shading.background_color = (0.86, 0.91, 0.89)
scene.render.film_transparent = False
scene.render.use_compositing = False
scene.render.use_sequencer = False

# The render passes use a view layer per depth layer; here one shows them all.
for layer in scene.view_layers:
    layer.use = layer == scene.view_layers[0]


def show(layer_collection):
    name = layer_collection.collection.name
    if name.startswith("L_") or name in EXTRA:
        layer_collection.exclude = False
    for child in layer_collection.children:
        show(child)


show(scene.view_layers[0].layer_collection)

camera = bpy.data.objects.new("overview", bpy.data.cameras.new("overview"))
scene.collection.objects.link(camera)
scene.camera = camera
camera.location = (95, -70, 62)
camera.rotation_euler = (Vector((-55, 6, 0)) - camera.location).to_track_quat("-Z", "Y").to_euler()
camera.data.lens = 34
camera.data.clip_end = 5000

scene.render.resolution_x = 1800
scene.render.resolution_y = 900
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
