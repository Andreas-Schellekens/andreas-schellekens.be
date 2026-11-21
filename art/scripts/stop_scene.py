"""Derive a stop's scene from the Home scene: its time of day and what stands in its landscape.

Run headless, with the stop to make; home.blend is never changed:
    STOP=projects SAVE=1 blender -b art/home/home.blend --python art/scripts/stop_scene.py
With SAVE=1 it writes art/<stop>/<stop>.blend (not in git). Without it nothing is saved, so a look
can be rendered by running render_layers.py after this script in the same Blender process:
    STOP=contact LAYER_PERCENT=50 blender -b art/home/home.blend \
        --python art/scripts/stop_scene.py --python art/scripts/render_layers.py

The journey is one day (CLAUDE.md section 2): early morning at Home, late morning at Over mij,
afternoon at Projecten, dusk at Contact. Each stop is a preset below: where the sun stands and how
warm and strong it is, how much the sky fills in, how thick the fog lies, which of Home's landmarks
are gone, and whether the car's lights are on.

The camera, the road and the layer collections stay as they are, so the frame, the tile and the
parallax factors match Home by construction (the stage relies on that, see scene.ts FRAME).

Sun: azimuth from the view direction toward screen left (negative: to the right), elevation. It
stays well outside the 72 degree frame at every stop, or the two ends of a tile differ in
brightness where they wrap (DECISIONS.md, 2026-11-19). It rises on the left and sets on the right.
"""

import math
import os

import bpy
from mathutils import Vector

STOPS = {
    # Late morning: the sun higher, still on the left; the morning fog half gone. No poles, as at
    # Projecten: the buildings are a wide sprite (landmark.py).
    "about": {
        "sun": {"azimuth": 68.0, "elevation": 24.0, "energy": 4.6, "angle": 2.0, "color": (1.0, 0.97, 0.92)},
        "world": 0.55,
        "fog": 0.6,
        "hidden": ["kempen_church", "kempen_poles"],
        "lights": False,
    },
    # Afternoon: high sun on the other side. No poles: one would end up behind the station's
    # sprite while standing in front of it (station.py).
    "projects": {
        "sun": {"azimuth": -75.0, "elevation": 34.0, "energy": 4.0, "angle": 1.5, "color": (1.0, 0.96, 0.9)},
        "world": 0.6,
        "fog": 0.35,
        "hidden": ["kempen_church", "kempen_poles"],
        "lights": False,
    },
    # Dusk: a low, warm, weak sun on the right, little sky fill, fog rising again; lights on. No
    # poles: after a drive one could stand where the phone box does.
    "contact": {
        "sun": {"azimuth": -72.0, "elevation": 5.0, "energy": 2.6, "angle": 4.0, "color": (1.0, 0.72, 0.5)},
        "world": 0.22,
        "fog": 0.8,
        "hidden": ["kempen_church", "kempen_poles"],
        "lights": True,
    },
}
# The car's lamps (materials of the model): headlights warm white, tail lights in the accent.
LAMPS = {"hl_front": ((1.0, 0.86, 0.66), 30.0), "hl_goback": ((1.0, 0.16, 0.05), 12.0)}

stop = os.environ["STOP"]
preset = STOPS[stop]
scene = bpy.context.scene
scene.name = stop

sun_preset = preset["sun"]
az, el = math.radians(sun_preset["azimuth"]), math.radians(sun_preset["elevation"])
to_sun = Vector((-math.cos(az) * math.cos(el), -math.sin(az) * math.cos(el), math.sin(el)))
sun = bpy.data.objects["sun"]
sun.rotation_mode = "QUATERNION"
sun.rotation_quaternion = to_sun.to_track_quat("Z", "Y")
sun.data.energy = sun_preset["energy"]
sun.data.angle = math.radians(sun_preset["angle"])
sun.data.color = sun_preset["color"]
background = next(n for n in scene.world.node_tree.nodes if n.type == "BACKGROUND")
background.inputs["Strength"].default_value = preset["world"]

for name in preset["hidden"]:
    bpy.data.collections[name].hide_render = True

# Fog: scale the density of every volume material.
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
            scale.inputs[1].default_value = preset["fog"]
            mat.node_tree.links.new(link.from_socket, scale.inputs[0])
            mat.node_tree.links.new(scale.outputs[0], density)
        else:
            density.default_value *= preset["fog"]

if preset["lights"]:
    for name, (color, strength) in LAMPS.items():
        bsdf = next(n for n in bpy.data.materials[name].node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        bsdf.inputs["Emission Color"].default_value = (*color, 1)
        bsdf.inputs["Emission Strength"].default_value = strength

print("stop_scene:", stop, preset)
if os.environ.get("SAVE") == "1":
    out = os.path.normpath(os.path.join(os.path.dirname(bpy.data.filepath), "..", stop))
    os.makedirs(out, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out, stop + ".blend"))
    print("stop_scene: saved", bpy.data.filepath)
