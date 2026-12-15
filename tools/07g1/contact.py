"""Inspect evaluated shoe soles at every key in the Blender project."""

import bpy
import numpy as np

scene = bpy.context.scene
actor = next(o for o in scene.objects if o.type == "ARMATURE")
model = scene.objects["Relay"]


def coords():
    obj = model.evaluated_get(bpy.context.evaluated_depsgraph_get())
    verts = obj.data.vertices
    points = np.empty(len(verts) * 3, dtype=np.float32)
    verts.foreach_get("co", points)
    return points.reshape(-1, 3)


actor.animation_data.action = bpy.data.actions["Stand"]
scene.frame_set(0)
pts = coords()
soles = [(pts[:, 2] < 0.030) & (pts[:, 0] * k > 0) for k in (1, -1)]
for action in sorted(bpy.data.actions, key=lambda a: a.name):
    actor.animation_data.action = action
    ground = []
    for i in range(round(action.frame_range[1]) + 1):
        scene.frame_set(i)
        p = coords()
        ground.append([p[mask, 2].min() for mask in soles])
    values = np.array(ground) * 1000
    print("SOLE", action.name, values.min().round(2), values.min(axis=1).max().round(2))
