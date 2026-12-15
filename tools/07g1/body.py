"""blender -b -t 1 -P tools/07g1/body.py"""

import sys
from pathlib import Path
import bpy
from math import sin, cos, tau
from mathutils import Vector, Quaternion, Matrix

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here))
from rest import REST as bind

# Mid-bend joints distribute flexion without blending opposite matrices.
REST = bind.copy()
correctors = {}
for suffix in (".L", ".R"):
    for name, driver in (("elbow", "fore"), ("knee", "shin")):
        n = name + suffix
        child = driver + suffix
        correctors[n] = child
        a, b, _ = bind[child]
        REST[n] = a, Vector(a).lerp(Vector(b), 0.1), 0
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 24
colors = dict(Ink="172138", Clay="bd785b", Ember="e74428", Chalk="fff1d7", Moss="325360")
materials = []
for name, h in colors.items():
    m = bpy.data.materials.new(name)
    m.diffuse_color = [(int(h[i : i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)] + [1]
    materials.append(m)
V, F, C, W = [], [], [], []


def loft(rows, mat, n=12):
    """Closed horizontal contours. Measures mm, asymmetric centres.
    Each row z, x radius, y radius, x centre, y centre, weights."""
    start = len(V)
    for j, (z, w, d, x, y, weights) in enumerate(rows):
        for i in range(n):
            a = i * tau / n
            V.append(((x + w * cos(a)) * 0.001, (y + d * sin(a)) * 0.001, z * 0.001))
            W.append({weights: 1} if isinstance(weights, str) else weights)
            if j:
                p = start + j * n + i
                q = start + j * n + (i + 1) % n
                F.append((p - n, q - n, q, p))
                C.append(mat if isinstance(mat, int) else mat[j - 1])
    F.extend([tuple(reversed(range(start, start + n))), tuple(range(len(V) - n, len(V)))])
    C.extend([C[-1] if isinstance(mat, int) else mat[0], C[-1]])


def orb(bone, mat, x, y, z, w, d, h, n=10):
    loft(
        [
            (z + h * sin(a), w * cos(a), d * cos(a), x, y, bone)
            for a in (-1.35, -0.85, -0.4, 0, 0.4, 0.85, 1.35)
        ],
        mat,
        n,
    )


def mix(a, b, t):
    return {a: 1 - t, b: t}


P, S, T, N, H = "pelvis spine chest neck head".split()
loft(
    [
        (849, 76, 69, 0, 15, P),
        (875, 155, 108, 0, 12, P),
        (940, 185, 117, 0, 10, P),
        (1010, 156, 99, 0, 4, P),
        (1050, 151, 95, 0, 2, mix(P, S, 0.3)),
    ],
    4,
)
loft(
    [
        (1004, 162, 104, 0, 3, P),
        (1020, 161, 104, 0, 2, P),
        (1041, 164, 107, 0, 1, mix(P, S, 0.4)),
        (1060, 159, 102, 0, 0, mix(P, S, 0.6)),
        (1090, 143, 91, 0, -6, S),
        (1130, 139, 93, 0, -5, S),
        (1230, 155, 104, 0, -2, mix(S, T, 0.55)),
        (1290, 181, 113, 0, -3, T),
        (1355, 197, 132, 0, -6, T),
        (1410, 203, 108, 0, 3, T),
        (1450, 215, 81, 0, 9, T),
        (1478, 153, 70, 0, 6, T),
        (1500, 80, 64, 0, 1, T),
        (1505, 56, 55, 0, -4, T),
    ],
    [4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0],
    16,
)
loft(
    [
        (1430, 84, 66, 0, 0, T),
        (1500, 55, 54, 0, 0, mix(T, N, 0.55)),
        (1550, 51, 56, 0, -9, N),
        (1620, 63, 60, 0, -17, H),
    ],
    1,
)
loft(
    [
        (1541, 28, 28, 0, -88, H),
        (1558, 50, 56, 0, -65, H),
        (1580, 68, 80, 0, -39, H),
        (1632, 82, 99, 0, -21, H),
        (1653, 79, 94, 0, -21, H),
        (1687, 81, 101, 0, -22, H),
        (1747, 76, 85, 0, -13, H),
        (1776, 21, 41, 0, -12, H),
    ],
    1,
    16,
)
loft([(1607, 14, 11, 0, -115, H), (1619, 16, 23, 0, -118, H), (1663, 9, 11, 0, -108, H)], 1, 8)
loft(
    [
        (1666, 87, 109, 0, -18, H),
        (1683, 90, 112, 0, -16, H),
        (1697, 90, 112, 0, -16, H),
        (1740, 91, 115, 0, -11, H),
        (1779, 64, 85, 0, 5, H),
        (1794, 27, 36, 0, 9, H),
    ],
    [0, 3, 0, 0, 0],
    16,
)
orb(H, 0, 0, 46, 1662, 81, 57, 89)
for side, k in [("L", 1), ("R", -1)]:
    clav, a, b, h, u, v, f = [t + "." + side for t in "clav arm fore hand thigh shin foot".split()]
    orb(H, 1, 78 * k, -8, 1624, 14, 17, 28)
    orb(H, 0, 31 * k, -111, 1651, 19, 4, 4)

    def profile(rows, mat, n=12):
        loft([(z, w, d, x * k, y, bone) for z, w, d, x, y, bone in rows], mat, n)

    profile(
        [
            (874, 29, 30, 291, -49, h),
            (911, 30, 32, 289, -42, b),
            (975, 39, 42, 284, -22, b),
            (1057, 50, 56, 276, -3, b),
            (1110, 46, 46, 269, 7, b),
            (1145, 43, 48, 265, 15, "elbow." + side),
            (1181, 43, 45, 257, 11, a),
            (1270, 53, 60, 232, 2, a),
            (1358, 54, 63, 211, 3, a),
            (1437, 50, 51, 193, 2, a),
        ],
        1,
    )
    profile(
        [
            (1290, 60, 69, 227, 4, a),
            (1300, 61, 69, 226, 4, a),
            (1313, 61, 70, 224, 4, a),
            (1380, 76, 86, 211, 0, a),
            (1444, 75, 86, 191, 0, mix(clav, a, 0.55)),
            (1480, 62, 64, 169, 0, clav),
            (1491, 32, 50, 142, 0, clav),
        ],
        [0, 3, 2, 2, 2, 2],
    )
    profile(
        [
            (794, 17, 38, 298, -65, h),
            (833, 25, 46, 294, -56, h),
            (868, 23, 33, 292, -49, h),
            (912, 25, 30, 289, -43, mix(b, h, 0.45)),
        ],
        1,
    )
    for i in range(4):
        y = -94 + 19 * i
        z = [739, 723, 731, 748][i]
        profile(
            [
                (z, 6, 7, 282, y - 13, h),
                (z + 21, 9, 10, 297, y - 10, h),
                (792, 11, 10, 303, y - 6, h),
                (826, 11, 11, 296, y, h),
            ],
            1,
            8,
        )
    profile(
        [
            (788, 9, 9, 268, -110, h),
            (807, 14, 13, 272, -109, h),
            (842, 16, 19, 278, -88, h),
            (871, 14, 14, 287, -69, h),
        ],
        1,
        8,
    )
    profile(
        [
            (63, 32, 39, 96, -2, f),
            (95, 34, 41, 96, 0, mix(v, f, 0.55)),
            (137, 32, 37, 96, 0, v),
            (195, 33, 38, 96, 7, v),
            (280, 49, 60, 99, 13, v),
            (350, 63, 73, 103, 8, v),
            (404, 60, 67, 103, -2, v),
            (463, 49, 55, 97, -21, v),
            (506, 56, 65, 96, -29, "knee." + side),
            (554, 58, 59, 96, -25, u),
            (600, 67, 73, 96, -20, u),
            (716, 72, 88, 95, -16, u),
            (760, 63, 71, 92, -6, u),
        ],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    )
    profile(
        [
            (674, 86, 102, 96, -19, u),
            (686, 88, 105, 96, -19, u),
            (700, 89, 105, 96, -19, u),
            (809, 100, 117, 93, -6, u),
            (901, 101, 122, 89, 10, mix(u, P, 0.2)),
            (959, 96, 111, 85, 10, mix(u, P, 0.55)),
            (996, 80, 97, 78, 4, P),
        ],
        [2, 0, 4, 4, 4, 4],
    )
    profile(
        [
            (0, 49, 125, 96, -74, f),
            (1, 54, 134, 96, -74, f),
            (23, 56, 136, 96, -75, f),
            (29, 56, 136, 96, -75, f),
            (47, 54, 132, 96, -74, f),
            (65, 51, 119, 96, -63, f),
            (71, 49, 74, 96, -24, f),
            (110, 44, 61, 96, -6, f),
            (122, 43, 53, 96, -1, f),
        ],
        [0, 3, 2, 3, 3, 4, 4, 0],
        16,
    )
mesh = bpy.data.meshes.new("Relay")
mesh.from_pydata(V, [], F)
model = bpy.data.objects.new("Relay", mesh)
scene.collection.objects.link(model)
for m in materials:
    mesh.materials.append(m)
for poly, c in zip(mesh.polygons, C):
    poly.material_index = c
    poly.use_smooth = True
groups = {n: model.vertex_groups.new(name=n) for n in REST}
for i, weights in enumerate(W):
    for n, w in weights.items():
        groups[n].add([i], w, "REPLACE")
bpy.context.view_layer.objects.active = model
sub = model.modifiers.new("Tailoring", "SUBSURF")
sub.levels = 1
bpy.ops.object.modifier_apply(modifier=sub.name)
rig = bpy.data.armatures.new("Athlete")
actor = bpy.data.objects.new("Athlete", rig)
scene.collection.objects.link(actor)
bpy.context.view_layer.objects.active = actor
bpy.ops.object.mode_set(mode="EDIT")
parents = dict(spine="pelvis", chest="spine", neck="chest", head="neck")
for side in ".L", ".R":
    for chain in ["chest clav arm fore hand", "pelvis thigh shin foot"]:
        names = chain.split()
        for i, t in enumerate(names[1:]):
            parents[t + side] = names[i] + (side if i else "")
for n, driver in correctors.items():
    parents[n] = parents[driver]
for n, (start, end, _) in REST.items():
    bone = rig.edit_bones.new(n)
    bone.head = start
    bone.tail = end
    if n in parents:
        bone.parent = rig.edit_bones[parents[n]]
bpy.ops.object.mode_set(mode="OBJECT")
model.parent = actor
modifier = model.modifiers.new("Deform", "ARMATURE")
modifier.object = actor
if (here / "motion.py").exists():
    import motion

    animation = actor.animation_data_create()
    for name, frames in motion.clips().items():
        action = bpy.data.actions.new(name)
        animation.action = action
        previous = {}
        for i, frame in enumerate(frames):
            transforms = {}
            rotations = {}
            for n, (a, b, _) in REST.items():
                if n in correctors:
                    driver = correctors[n]
                    p = frame[driver][0]
                    rot = rotations[parents[n]].slerp(rotations[driver], 0.5)
                else:
                    p, q, r = frame[n]
                    direction = Vector(q) - Vector(p)
                    rot = Quaternion(direction, r) @ (Vector(b) - Vector(a)).rotation_difference(
                        direction
                    )
                rotations[n] = rot
                rest = rig.bones[n].matrix_local
                target = rot.to_matrix().to_4x4() @ rest
                target.translation = Vector(p)
                transforms[n] = target
                local = rest.inverted()
                if n in parents:
                    parent = parents[n]
                    local = local @ rig.bones[parent].matrix_local @ transforms[parent].inverted()
                pose = actor.pose.bones[n]
                pose.matrix_basis = local @ target
                if n in previous and pose.rotation_quaternion.dot(previous[n]) < 0:
                    pose.rotation_quaternion.negate()
                previous[n] = pose.rotation_quaternion.copy()
                for prop in ("rotation_quaternion", "location"):
                    pose.keyframe_insert(prop, frame=i, group=n)
        action.use_fake_user = True
        animation.action = None
    animation.action = bpy.data.actions["Stand"]
    scene.frame_start = 0
    scene.frame_set(0)
import os

project = Path(os.environ.get("BLEND_PATH", "Relay.blend")).resolve()
bpy.ops.wm.save_as_mainfile(filepath=str(project), compress=True)
bpy.ops.export_scene.gltf(
    filepath=str(here.parents[1] / "atlas/07g1/body.glb"),
    export_force_sampling=False,
    export_animation_mode="ACTIONS",
)
