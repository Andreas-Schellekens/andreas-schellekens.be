"""Set a stop scene's camera and layer extents for the stage frame. Idempotent.

Run headless:
    blender -b art/home/home.blend --python art/scripts/stage_frame.py

Frame (see DECISIONS.md, "Stage frame for C and B"):
- About 20% clear sky above the ridge, so the header can sit on sky on the band stops.
- The road 12% above the frame bottom, so the fade into Mist does not reach the road.
- 4.6 frame heights wide: one 4H tile plus 0.6H of overlap for the seam (see tile.mjs).
Every layer's ground must cover the frame width at its far edge, and the
centre-line dash period must divide the tile width at the line's depth.
"""

import bmesh
import bpy

LENS = 84.9  # mm, vertical sensor fit (24 mm)
CAR_DISTANCE = 40.0  # m, camera to car
CAMERA_HEIGHT = 3.209  # m
ROAD_FROM_BOTTOM = 0.12  # fraction of the frame height
ASPECT = 4.6  # frame width in frame heights
TILE = 4.0  # tile width in frame heights
HEIGHT_PX = 1300  # 2x density; 1x is a downscale
CENTRE_LINE_X = -1.75  # m, world x of the centre line (camera looks along -x from x = 40)
DASH = 3.0  # m

scene = bpy.context.scene
cam = scene.camera.data
cam.sensor_fit = "VERTICAL"
cam.lens = LENS
metres_per_frame = 24 / LENS  # frame height per metre of distance
h = metres_per_frame * CAR_DISTANCE
cam.shift_y = ((h / 2 - ROAD_FROM_BOTTOM * h) - CAMERA_HEIGHT) / h
scene.render.resolution_x = round(HEIGHT_PX * ASPECT)
scene.render.resolution_y = HEIGHT_PX
scene.render.resolution_percentage = 100


def half_width(distance):
    """Half the frame width in metres at a distance, with 5% margin."""
    return 1.05 * ASPECT / 2 * metres_per_frame * distance


def cover_y(name):
    """Stretch a ground grid sideways until it covers the frame at its far edge."""
    ob = bpy.data.objects[name]
    me = ob.data
    far = CAR_DISTANCE - min(v.co.x for v in me.vertices)
    need = half_width(far)
    have = max(abs(v.co.y) for v in me.vertices)
    if have < need:
        for v in me.vertices:
            v.co.y *= need / have
        me.update()
    return name, round(far), round(max(have, need))


extents = [cover_y(n) for n in ("ridge", "hills", "meadow", "forest_band", "loose_trees", "verge_far")]

# The near verge now reaches the frame bottom, so the front strips must not draw their own
# ground. The scatter modifiers need the ground mesh to pass instances on (Keep Ground), so
# the ground gets a fully transparent material instead: invisible, and it casts no shadow.
invisible = bpy.data.materials.get("invisible_ground") or bpy.data.materials.new("invisible_ground")
invisible.use_nodes = True
nodes = invisible.node_tree.nodes
nodes.clear()
out = nodes.new("ShaderNodeOutputMaterial")
clear = nodes.new("ShaderNodeBsdfTransparent")
invisible.node_tree.links.new(clear.outputs[0], out.inputs["Surface"])
for name in ("front_left", "front_right"):
    ob = bpy.data.objects[name]
    ob.data.materials.clear()
    ob.data.materials.append(invisible)
    for m in ob.modifiers:
        if m.type == "NODES":
            for it in m.node_group.interface.items_tree:
                if getattr(it, "in_out", None) == "INPUT" and it.name == "Keep Ground":
                    getattr(m.properties.inputs, it.identifier).value = True

# The near verge's grass stands between the camera and the car, so it gets its own layer
# (L_grass), drawn over the car in the stage. Otherwise the blades cut holes in the car pass
# that slide over the road as soon as the car moves. verge_near keeps the ground only; a
# second object on the same mesh scatters the grass with the same seed, so nothing moves.
def scatter_inputs(m):
    return {it.name: it.identifier for it in m.node_group.interface.items_tree if getattr(it, "in_out", None) == "INPUT"}


verge = bpy.data.objects["verge_near"]
scatter = next(m for m in verge.modifiers if m.type == "NODES")
ids = scatter_inputs(scatter)
grass = bpy.data.objects.get("verge_near_grass")
if grass is None:
    grass = bpy.data.objects.new("verge_near_grass", verge.data)
    layer = bpy.data.collections.get("L_grass") or bpy.data.collections.new("L_grass")
    if layer.name not in scene.collection.children:
        scene.collection.children.link(layer)
    layer.objects.link(grass)
    gm = grass.modifiers.new("Scatter", "NODES")
    gm.node_group = scatter.node_group
    for name in ("Collection", "Density", "Scale Min", "Scale Max", "Seed"):
        getattr(gm.properties.inputs, ids[name]).value = getattr(scatter.properties.inputs, ids[name]).value
    getattr(gm.properties.inputs, ids["Keep Ground"]).value = False
    getattr(scatter.properties.inputs, ids["Density"]).value = 0.0

# A ground plate under the road layer fills hairline gaps between asphalt and verges (they
# rendered at alpha 0.85 to 0.97). It sits below every surface, so it only shows through gaps.
plate = bpy.data.objects.get("road_underlay")
if plate is None:
    me = bpy.data.meshes.new("road_underlay")
    plate = bpy.data.objects.new("road_underlay", me)
    bpy.data.collections["L_road"].objects.link(plate)
bm = bmesh.new()
vs = [bm.verts.new(co) for co in ((-26.0, -46.0, -0.6), (14.0, -46.0, -0.6), (14.0, 46.0, -0.6), (-26.0, 46.0, -0.6))]
bm.faces.new(vs)
bm.to_mesh(plate.data)
bm.free()
plate.data.materials.clear()
plate.data.materials.append(bpy.data.objects["verge_near"].active_material)

# Centre-line dashes: a whole number per tile width at the line's depth.
tile_m = TILE * metres_per_frame * (CAR_DISTANCE - CENTRE_LINE_X)
period = tile_m / round(tile_m / 12.0)
lines = bpy.data.objects["road_lines"]
z = max(v.co.z for v in lines.data.vertices)
bm = bmesh.new()


def quad(x0, x1, y0, y1):
    bm.faces.new([bm.verts.new((x0, y0, z)), bm.verts.new((x1, y0, z)), bm.verts.new((x1, y1, z)), bm.verts.new((x0, y1, z))])


quad(-5.2, -5.08, -40, 40)
quad(1.58, 1.7, -40, 40)
y = -40.0
while y < 40:
    quad(-1.81, -1.69, y, min(y + DASH, 40))
    y += period
bm.to_mesh(lines.data)
bm.free()
lines.data.update()

bpy.ops.wm.save_mainfile()
print("stage_frame: lens", LENS, "shift_y", round(cam.shift_y, 4), "res", scene.render.resolution_x, "x", scene.render.resolution_y)
print("stage_frame: extents (name, far edge m, half width m)", extents)
print("stage_frame: dash period", round(period, 3), "m")
