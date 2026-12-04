"""The picture of the 404 page: the car left the road and sits stuck in the mud of the verge.

Run headless on the Home scene; home.blend is never saved:
    blender -b art/home/home.blend --python art/scripts/stuck.py

Writes art/renders/stuck/stuck_wide.png and stuck_tall.png (transparent sky), which art/scripts/export_stuck.mjs grades,
sets on the Home sky and exports to static/notfound/.

The car stands on the near verge, nose toward the camera, leaning into a mud patch with its near
wheels sunk in; two ruts run back to the road it came from. Same sun, fog and landscape as Home,
so the picture belongs to the same world as the stage. A camera of its own, closer and lower;
the car has its lights on.
"""

import math
import os

import bmesh
import bpy
from mathutils import Euler, Vector

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "art", "renders", "stuck")
PERCENT = int(os.environ.get("STUCK_PERCENT", "100"))
SAMPLES = int(os.environ.get("STUCK_SAMPLES", "128"))

# Where the car ends up: on the near verge (x 1.8 to 13.5, the road is x -5.3 to 1.8).
SPOT = Vector((5.6, 0.4, 0.0))
HEADING = math.radians(-38.0)  # from facing +y, clockwise: the nose swings toward the camera
SINK = 0.23  # m the wheels stand in the mud
ROLL = math.radians(5.5)  # leaning to its near side
PITCH = math.radians(4.0)  # nose down

scene = bpy.context.scene

# The landscape that would stand in the way or travel with the stage is not in this picture.
for name in ("kempen_poles",):
    bpy.data.collections[name].hide_render = True

car = bpy.data.objects["car"]
rest_location, rest_rotation = car.location.copy(), car.rotation_quaternion.copy()
car.rotation_mode = "QUATERNION"
turn = Euler((0.0, 0.0, HEADING)).to_quaternion()
# Roll about the car's length and pitch about its width, both after the turn.
lean = Euler((PITCH, ROLL, 0.0)).to_quaternion()
car.rotation_quaternion = turn @ lean @ rest_rotation


def mud_material():
    mat = bpy.data.materials.new("stuck_mud")
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = next(n for n in nodes if n.type == "BSDF_PRINCIPLED")
    coords = nodes.new("ShaderNodeTexCoord")
    big = nodes.new("ShaderNodeTexNoise")
    big.inputs["Scale"].default_value = 0.9
    big.inputs["Detail"].default_value = 6.0
    fine = nodes.new("ShaderNodeTexNoise")
    fine.inputs["Scale"].default_value = 9.0
    fine.inputs["Detail"].default_value = 8.0
    links.new(coords.outputs["Object"], big.inputs["Vector"])
    links.new(coords.outputs["Object"], fine.inputs["Vector"])
    # Wet, dark earth with drier, lighter crusts.
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.35
    ramp.color_ramp.elements[0].color = (0.05, 0.034, 0.022, 1)
    ramp.color_ramp.elements[1].position = 0.7
    ramp.color_ramp.elements[1].color = (0.17, 0.115, 0.07, 1)
    links.new(big.outputs["Fac"], ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    wet = nodes.new("ShaderNodeMapRange")
    wet.inputs["From Min"].default_value = 0.3
    wet.inputs["From Max"].default_value = 0.7
    wet.inputs["To Min"].default_value = 0.22
    wet.inputs["To Max"].default_value = 0.8
    links.new(big.outputs["Fac"], wet.inputs["Value"])
    links.new(wet.outputs["Result"], bsdf.inputs["Roughness"])
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.9
    bump.inputs["Distance"].default_value = 0.05
    links.new(fine.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    # Where the grid says there is little mud, the grass shows through, broken up by the noise.
    amount = nodes.new("ShaderNodeAttribute")
    amount.attribute_name = "mud"
    edge = nodes.new("ShaderNodeMath")
    edge.operation = "ADD"
    links.new(amount.outputs["Fac"], edge.inputs[0])
    links.new(fine.outputs["Fac"], edge.inputs[1])
    cut = nodes.new("ShaderNodeMath")
    cut.operation = "GREATER_THAN"
    cut.inputs[1].default_value = 0.95
    links.new(edge.outputs["Value"], cut.inputs[0])
    links.new(cut.outputs["Value"], bsdf.inputs["Alpha"])
    return mat


def inside(x, y, centre, rx, ry, turn):
    """How far a point lies in an irregular oval: under 1 is inside."""
    dx, dy = x - centre[0], y - centre[1]
    u = dx * math.cos(turn) + dy * math.sin(turn)
    v = -dx * math.sin(turn) + dy * math.cos(turn)
    a = math.atan2(v / ry, u / rx)
    r = 1 + 0.18 * math.sin(3 * a + 1.3) + 0.11 * math.sin(5 * a + 0.4) + 0.05 * math.sin(11 * a)
    return math.hypot(u / rx, v / ry) / r


verge = bpy.data.objects["verge_near"]
to_verge = verge.matrix_world.inverted()


def ground(x, y):
    hit, where, _, _ = verge.ray_cast(to_verge @ Vector((x, y, 5.0)), Vector((0.0, 0.0, -1.0)))
    return (verge.matrix_world @ where).z if hit else 0.0


CENTRE = (SPOT.x + 0.2, SPOT.y + 0.1)
RADII = (3.1, 4.3)
forward = Vector((-math.sin(HEADING), math.cos(HEADING)))
side = Vector((forward.y, -forward.x))
# Two ruts from the road to the rear wheels: the way it came, bending off the road.
RUTS = []
for sign in (-1, 1):
    wheel = Vector((SPOT.x, SPOT.y)) + side * (0.8 * sign) - forward * 1.3
    road = Vector((1.9, wheel.y - 7.0 - 0.9 * sign))
    RUTS.append((wheel, road))


def rut_depth(x, y):
    """1 on the line of a rut, 0 from 0.3 m beside it."""
    best = 0.0
    for wheel, road in RUTS:
        along = road - wheel
        t = max(0.0, min(1.0, (Vector((x, y)) - wheel).dot(along) / along.length_squared))
        # A bend: the rut leaves the road almost along it and turns in toward the car.
        point = wheel + along * t + Vector((1.6 * math.sin(math.pi * t) * (1 - t), 0.0))
        best = max(best, 1.0 - (Vector((x, y)) - point).length / 0.3)
    return max(0.0, best)


def mud_amount(x, y):
    """1 in the mud, 0 on the grass, with a soft edge."""
    patch = 1.0 - inside(x, y, CENTRE, *RADII, HEADING)
    return max(0.0, min(1.0, max(patch * 4.0, rut_depth(x, y) * 3.0)))


# The mud is a fine grid that lies just over the verge, following its height (the verge itself
# stays, so the mud cannot lie lower than it), and is see-through where there is none (its amount is a vertex colour the material reads).
STEP = 0.07
xs = [1.9 + STEP * i for i in range(int((12.5 - 1.9) / STEP))]
ys = [-9.0 + STEP * j for j in range(int(15.0 / STEP))]
mesh = bpy.data.meshes.new("stuck_mud")
bm = bmesh.new()
layer = bm.verts.layers.float.new("mud")
grid = {}
for i, x in enumerate(xs):
    for j, y in enumerate(ys):
        amount = mud_amount(x, y)
        if amount <= 0.0:
            continue
        # Thick in the middle, thinning out into the verge at its edge.
        z = ground(x, y) - 0.02 + 0.09 * min(1.0, amount * 0.6 + max(0.0, 1.0 - inside(x, y, CENTRE, *RADII, HEADING)) * 2.0)
        vert = bm.verts.new((x, y, z))
        vert[layer] = amount
        grid[i, j] = vert
for (i, j), vert in grid.items():
    corners = [grid.get(k) for k in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))]
    if all(corners):
        bm.faces.new(corners).smooth = True
bm.to_mesh(mesh)
bm.free()
mud = bpy.data.objects.new("stuck_mud", mesh)
bpy.data.collections["L_road"].objects.link(mud)
mesh.materials.append(mud_material())
texture = bpy.data.textures.new("stuck_mud", "CLOUDS")
texture.noise_scale = 0.35
churn = mud.modifiers.new("churned", "DISPLACE")
churn.texture = texture
churn.strength = 0.1
churn.direction = "Z"
# Churned up in the middle, lying flat where it thins out, so its edge does not curl up.
thick = mud.vertex_groups.new(name="thick")
for vertex in mesh.vertices:
    thick.add([vertex.index], mesh.attributes["mud"].data[vertex.index].value ** 2, "REPLACE")
churn.vertex_group = "thick"

# The car stands on the bottom of the mud, not on the road.
car.location = rest_location + SPOT + Vector((0.0, 0.0, ground(SPOT.x, SPOT.y) + 0.07 - SINK))

# No grass where the mud is: the blades would stand up through it and through the car. The verge
# scatters its grass with one node group; points within a hand of the mud are dropped there.
group = bpy.data.objects["verge_near_grass"].modifiers[0].node_group
nodes, links = group.nodes, group.links
points = next(n for n in nodes if n.bl_idname == "GeometryNodeDistributePointsOnFaces")
instance = next(n for n in nodes if n.bl_idname == "GeometryNodeInstanceOnPoints")
info = nodes.new("GeometryNodeObjectInfo")
info.inputs["Object"].default_value = mud
info.transform_space = "RELATIVE"
near = nodes.new("GeometryNodeProximity")
near.target_element = "FACES"
links.new(info.outputs["Geometry"], near.inputs[0])
close = nodes.new("FunctionNodeCompare")
close.operation = "LESS_THAN"
links.new(near.outputs["Distance"], close.inputs[0])
close.inputs[1].default_value = 0.16
drop = nodes.new("GeometryNodeDeleteGeometry")
links.new(points.outputs["Points"], drop.inputs["Geometry"])
links.new(close.outputs["Result"], drop.inputs["Selection"])
links.new(drop.outputs["Geometry"], instance.inputs["Points"])

# Its lights are on, as a car that is waiting for help: headlights warm, tail lights in the accent.
for name, (color, strength) in {"hl_front": ((1.0, 0.86, 0.66), 30.0), "hl_goback": ((1.0, 0.16, 0.05), 12.0)}.items():
    bsdf = next(n for n in bpy.data.materials[name].node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Emission Color"].default_value = (*color, 1)
    bsdf.inputs["Emission Strength"].default_value = strength

# The camera: lower and closer than the stage's, three quarters on the car's front. Two pictures,
# for a wide screen and for a phone held upright: the page fills the screen with one of them.
VIEWS = {
    # name: (size, lens in mm, where it stands, what it looks at)
    "wide": ((2560, 1440), 27, (13.0, -4.6, 1.3), (SPOT.x - 0.6, SPOT.y - 1.9, 0.75)),
    "tall": ((1200, 2000), 26, (13.2, -3.6, 1.45), (SPOT.x, SPOT.y - 0.1, -1.0)),
}
data = bpy.data.cameras.new("stuck_cam")
data.sensor_width = 36
camera = bpy.data.objects.new("stuck_cam", data)
scene.collection.objects.link(camera)
camera.rotation_mode = "QUATERNION"
scene.camera = camera

scene.render.engine = "CYCLES"
scene.cycles.device = "GPU"
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.use_border = False
scene.render.resolution_percentage = PERCENT
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.color_depth = "8"
os.makedirs(OUT, exist_ok=True)
for name, (size, lens, stands, looks) in VIEWS.items():
    if os.environ.get("STUCK_VIEW", name) != name:
        continue
    data.lens = lens
    camera.location = stands
    camera.rotation_quaternion = (Vector(looks) - camera.location).to_track_quat("-Z", "Y")
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.filepath = os.path.join(OUT, f"stuck_{name}.png")
    bpy.ops.render.render(write_still=True)
    print("stuck: wrote", scene.render.filepath)
