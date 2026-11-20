"""Derive the rough Projecten stop from the Home scene: afternoon light, no church, no poles. Rough on purpose.

Run headless; writes art/projects/projects.blend (not in git) and leaves home.blend untouched:
    blender -b art/home/home.blend --python art/scripts/stop_projects.py

The camera, the road and the layer collections stay as they are, so the frame, the tile and the
parallax factors match Home by construction (the stage relies on that, see scene.ts FRAME).
Milestone 4, step 1: this stop only has to differ visibly from Home, to prove a drive between two
art sets. Its landmark, the Topobinder station, is built and rendered by station.py as stop scenery;
the telephone poles go because one would end up behind that sprite while standing in front of it.
"""

import math
import os

import bpy
from mathutils import Vector

# Sun: azimuth from the view direction toward screen left (negative: to the right), elevation.
# Higher than Home's morning sun and on the other side, still well outside the 72 degree frame.
SUN = {"azimuth": -75.0, "elevation": 34.0, "energy": 4.0, "angle": 1.5}
WORLD_STRENGTH = 0.6
FOG_DENSITY = 0.35  # of Home's morning fog
HIDDEN = ["kempen_church", "kempen_poles"]  # Home's landmark; the poles, see above

scene = bpy.context.scene
scene.name = "projects"

az, el = math.radians(SUN["azimuth"]), math.radians(SUN["elevation"])
to_sun = Vector((-math.cos(az) * math.cos(el), -math.sin(az) * math.cos(el), math.sin(el)))
sun = bpy.data.objects["sun"]
sun.rotation_mode = "QUATERNION"
sun.rotation_quaternion = to_sun.to_track_quat("Z", "Y")
sun.data.energy = SUN["energy"]
sun.data.angle = math.radians(SUN["angle"])
background = next(n for n in scene.world.node_tree.nodes if n.type == "BACKGROUND")
background.inputs["Strength"].default_value = WORLD_STRENGTH

for name in HIDDEN:
    bpy.data.collections[name].hide_render = True

# Thinner fog: scale the density of every volume material.
for mat in bpy.data.materials:
    if mat.node_tree is None:
        continue
    for node in mat.node_tree.nodes:
        if node.type != "PRINCIPLED_VOLUME":
            continue
        density = node.inputs["Density"]
        if density.is_linked:
            link = density.links[0]
            scale = mat.node_tree.nodes.new("ShaderNodeMath")
            scale.operation = "MULTIPLY"
            scale.inputs[1].default_value = FOG_DENSITY
            mat.node_tree.links.new(link.from_socket, scale.inputs[0])
            mat.node_tree.links.new(scale.outputs[0], density)
        else:
            density.default_value *= FOG_DENSITY
        print("stop_projects: fog", mat.name)

out = os.path.normpath(os.path.join(os.path.dirname(bpy.data.filepath), "..", "projects"))
os.makedirs(out, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out, "projects.blend"))
print("stop_projects: saved", bpy.data.filepath)
