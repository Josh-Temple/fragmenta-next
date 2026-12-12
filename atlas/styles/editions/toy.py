"""Original tug model. Blender 4.3, background rendering. See README for export."""

from math import pi, sin, cos, radians
import os
from pathlib import Path
import bpy
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.render.resolution_x = int(os.getenv("WIDTH", 1600))
scene.render.resolution_y = scene.render.resolution_x * 4 // 5
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.view_settings.view_transform = "Standard"
scene.cycles.samples = int(os.getenv("SAMPLES", 24))
scene.cycles.use_denoising = os.getenv("DENOISE") == "1"
scene.cycles.max_bounces = 3
scene.cycles.diffuse_bounces = 2
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.026
scene.world = bpy.data.worlds.new("Softbox")
scene.world.color = (0.32, 0.35, 0.48)
hard = os.getenv("SQUARE") == "1"
flat = os.getenv("UNLIT") == "1"
out = Path(os.getenv("OUT", "/tmp"))
scene.render.filepath = str(
    out / ("clay" + ("-block" if hard else "") + ("-flat" if flat else "") + ".png")
)
bpy.ops.object.camera_add(location=(-7, -17, 7.6))
cam = scene.camera = bpy.context.object
cam.data.type = "ORTHO"
cam.data.ortho_scale = 10
cam.rotation_euler = (Vector((0, 0, 0)) - cam.location).to_track_quat("-Z", "Y").to_euler()
q = cam.rotation_euler.to_quaternion()


def color(value):
    def linear(s):
        x = int(s, 16) / 255
        return x / 12.92 if x < 0.04045 else ((x + 0.055) / 1.055) ** 2.4

    return tuple(linear(value[i : i + 2]) for i in (0, 2, 4)) + (1,)


def clay(paint):
    mat = bpy.data.materials.new(paint)
    mat.use_nodes = True
    if flat:
        node = mat.node_tree.nodes.new("ShaderNodeEmission")
        node.inputs["Color"].default_value = color(paint)
        mat.node_tree.links.new(node.outputs[0], mat.node_tree.nodes["Material Output"].inputs[0])
        scene.cycles.samples = 6
    else:
        shader = mat.node_tree.nodes["Principled BSDF"]
        shader.inputs["Base Color"].default_value = color(paint)
        shader.inputs["Roughness"].default_value = 0.59
        shader.inputs["Specular IOR Level"].default_value = 0.27
        noise = mat.node_tree.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 65
        bump = mat.node_tree.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.18
        bump.inputs["Distance"].default_value = 0.012
        mat.node_tree.links.new(noise.outputs[0], bump.inputs["Height"])
        mat.node_tree.links.new(bump.outputs[0], shader.inputs["Normal"])
    return mat


ice, ivory, white, red, coral, orange, marigold, lemon, navy, blue, azure, teal, foam, ink = map(
    clay,
    "c9b7f5 fff4da ffffff f13b3c fe655c ff8927 ffb932 ffe864 282c74 3568df 30beee 48e5cd adfcf1 24204c".split(),
)


def finish(o, mat, bevel=0):
    o.data.materials.append(mat)
    if bevel:
        b = o.modifiers.new("Finger smoothing", "BEVEL")
        b.width = bevel * (0.07 if hard else 1)
        b.segments = 2 if hard else 8
        b.harden_normals = True
        b.limit_method = "ANGLE"
        o.modifiers.new("Face normals", "WEIGHTED_NORMAL")
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def box(p, dims, mat, r=0.15, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=p, rotation=rot)
    o = bpy.context.object
    o.scale = Vector(dims) / 2
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, mat, r)


def puff(p, r, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=28, location=p)
    o = bpy.context.object
    o.scale = (r, r, r) if isinstance(r, (float, int)) else r
    return finish(o, mat)


def cyl(p, r, h, mat, b=0.09, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=56, radius=r, depth=h, location=p, rotation=rot)
    return finish(bpy.context.object, mat, b)


def cord(pts, mat, r=0.04):
    path = bpy.data.curves.new("cord", "CURVE")
    path.dimensions = "3D"
    path.bevel_depth = r
    path.bevel_resolution = 5
    line = path.splines.new("BEZIER")
    line.bezier_points.add(len(pts) - 1)
    for a, v in zip(line.bezier_points, pts):
        a.co = v
        a.handle_left_type = a.handle_right_type = "AUTO"
    o = bpy.data.objects.new("cord", path)
    bpy.context.collection.objects.link(o)
    path.materials.append(mat)
    for v in (pts[0], pts[-1]):
        puff(v, r, mat)


def light(loc, power, size, colour):
    bpy.ops.object.light_add(type="AREA", location=loc)
    lamp = bpy.context.object
    lamp.rotation_euler = (-lamp.location).to_track_quat("-Z", "Y").to_euler()
    lamp.data.shape = "DISK"
    lamp.data.energy = power
    lamp.data.size = size
    lamp.data.color = colour


light((-5, -4, 9), 780, 5, (1, 0.93, 0.86))
light((5, 1, 5), 330, 4, (1, 0.78, 0.72))
light((2, -6, 2), 160, 5, (0.72, 0.86, 1))


def screen(x, y, z=0):
    return q @ Vector((x, y, z))


box(screen(0, 0, -3.6), (32, 32, 0.1), ice, 0, cam.rotation_euler)


# A single mould with flared sides, wider at the gunwale.
def hull(z0, z1, w0, w1, length0, length1, mat, b):
    verts = []
    for z, w, l in ((z0, w0, length0), (z1, w1, length1)):
        for x, y in [
            (-1, 0),
            (-0.77, -0.83),
            (-0.50, -1),
            (0.82, -1),
            (1, -0.68),
            (1, 0.68),
            (0.82, 1),
            (-0.50, 1),
            (-0.77, 0.83),
        ]:
            verts.append((x * l, y * w, z))
    faces = [tuple(range(8, -1, -1)), tuple(range(9, 18))]
    for i in range(9):
        faces.append((i, (i + 1) % 9, 9 + (i + 1) % 9, 9 + i))
    mesh = bpy.data.meshes.new("hull")
    mesh.from_pydata(verts, [], faces)
    o = bpy.data.objects.new("hull", mesh)
    bpy.context.collection.objects.link(o)
    finish(o, mat, b)


hull(-1.85, -0.82, 1.02, 1.36, 2.26, 3.17, red, 0.31)
hull(-1.10, -0.35, 1.33, 1.52, 3.03, 3.55, blue, 0.25)
hull(-0.64, -0.21, 1.50, 1.54, 3.44, 3.63, ivory, 0.21)
# Wheelhouse and wraparound windows.
box((-0.18, 0, 0.27), (4.40, 2.31, 1.36), ivory, 0.44)
for x in [-1.64, -0.91, -0.18, 0.55, 1.28]:
    box((x, -1.08, 0.39), (0.58, 0.31, 0.62), navy, 0.145)
    box((x - 0.13, -1.24, 0.49), (0.11, 0.02, 0.22), blue, 0.01, (0, 0.23, 0))
for y in [-0.57, 0.57]:
    box((-2.354, y, 0.38), (0.17, 0.82, 0.63), navy, 0.08)
box((-0.2, 0, 0.97), (4.8, 2.63, 0.37), marigold, 0.182)
box((-0.48, 0, 1.46), (2.8, 1.97, 0.99), ivory, 0.34)
for x in [-1.20, -0.47, 0.26]:
    box((x, -0.926, 1.50), (0.57, 0.29, 0.49), teal, 0.144)
for y in [-0.41, 0.41]:
    box((-1.845, y, 1.50), (0.17, 0.62, 0.48), teal, 0.084)
box((-0.50, 0, 1.98), (3.14, 2.22, 0.35), blue, 0.17)
# Flag, twin stack, pilot lamp and horn.
for p, r, h, m in [
    ((0.12, 0, 2.50), 0.40, 0.91, red),
    ((0.12, 0, 2.55), 0.415, 0.29, ivory),
    ((0.12, 0, 2.95), 0.49, 0.25, navy),
    ((-1.39, -0.13, 2.72), 0.065, 1.44, marigold),
]:
    cyl(p, r, h, m, min(h * 0.465, 0.085))
puff((-1.39, -0.13, 3.45), 0.119, marigold)
box((-0.975, -0.13, 3.08), (0.725, 0.14, 0.47), red, 0.07)
cyl((-1.33, -0.67, 2.185), 0.246, 0.11, navy, 0.04)
puff((-1.33, -0.67, 2.286), (0.20, 0.20, 0.22), lemon)
for y in [-0.89, 0.89]:
    cyl((-2.72, y, -0.055), 0.145, 0.43, navy)
    cyl((-2.72, y, 0.093), 0.194, 0.141, navy, 0.06)

# Lifebuoy with alternating slip covers, raised on the hull.
for i in range(8):
    pts = [
        (1.22 + 0.461 * cos(t), -1.557, -0.47 + 0.461 * sin(t))
        for t in [pi * (i + j / 8) / 4 for j in range(9)]
    ]
    cord(pts, white if i % 2 else coral, 0.14 if i % 2 else 0.153)
for x in [-1.44, -0.87, -0.30, 0.27]:
    cyl((x, -1.46, -0.813), 0.188, 0.17, ivory, 0.06, (pi / 2, 0, 0))
    cyl((x, -1.53, -0.813), 0.133, 0.09, ink, 0.04, (pi / 2, 0, 0))
for y in [-1, 1]:
    for x in [2.23, 2.5, 2.77]:
        cyl((x, y, -0.09), 0.04, 0.48, marigold, 0.02)
    cord([(2.23, y, 0.16), (2.77, y, 0.16)], marigold, 0.051)

# A plump ribbon of water and spray.
for j, (x, y, w, d, c) in enumerate(
    [(-0.1, 0, 3.92, 1.66, azure), (0.41, -0.68, 3.15, 1.33, teal), (-0.23, -1.13, 2.4, 0.98, foam)]
):
    puff((x, y, -1.742 - 0.057 * j), (w, d, 0.35 - 0.035 * j), c)
for i in range(13):
    a = i * 0.65
    puff(
        (-2.8 + i * 0.45, -1.24 - 0.36 * sin(a), -1.52 + 0.074 * sin(3 * a)),
        (0.51, 0.37, 0.27 + 0.13 * cos(2 * a)),
        foam if i % 4 else white,
    )
for x, y, r, m in [
    (-3.68, -0.65, 0.25, foam),
    (-3.99, -0.12, 0.103, white),
    (-3.13, -1.57, 0.20, teal),
    (3.49, -1.18, 0.32, azure),
    (3.97, -0.76, 0.18, foam),
    (3.70, -0.39, 0.11, white),
    (-2.52, -2.23, 0.104, white),
    (3.11, -1.86, 0.12, white),
]:
    puff(screen(x, y, 2.1), r, m)
# Sky ornaments.
for x, y, s, z in [(-3.45, 2.01, 0.90, -1.2), (3.38, 1.46, 0.91, -1.5)]:
    for dx, dy, r in [(-0.63, 0, 0.40), (-0.24, 0.27, 0.53), (0.25, 0.15, 0.43), (0.61, -0.035, 0.35)]:
        puff(screen(x + dx * s, y + dy * s, z), (r * s, 0.42 * s, r * s), white)
    box(screen(x, y - 0.13, z), (1.71 * s, 0.56 * s, 0.52 * s), white, 0.25 * s, cam.rotation_euler)
puff(screen(2.91, 2.47, -2.1), 0.84, marigold)
for x, y, r in [(1.08, 2.67, 0.28), (1.6, 3.05, 0.18), (1.31, 3.48, 0.104)]:
    puff(screen(x, y, -0.54), r, white)
for x, y, a in [(-3.54, 0.67, -0.25), (4.07, 2.45, 0.35), (-2.47, 3.04, -0.25)]:
    for angle in [a, a + pi / 2]:
        d = Vector((cos(angle), sin(angle))) * 0.19
        cord([screen(x - d.x, y - d.y), screen(x + d.x, y + d.y)], lemon, 0.066)
bpy.ops.render.render(write_still=True)
