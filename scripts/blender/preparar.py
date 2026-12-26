"""blender -b --factory-startup --python preparar.py -- <modelo.glb> <salida.blend> <caras> <giro inicial> <giro para enderezar>

Une y limpia el modelo, lo reduce, pone el morro hacia -Y y el suelo en z = 0,
y lo deja con 2 de largo. La rata viene tumbada: giro inicial "rata".
"""
import math
import sys

import bpy
import numpy as np
from mathutils import Matrix

src, dst, faces, first, yaw = sys.argv[sys.argv.index("--") + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
M = [x for x in bpy.data.objects if x.type == "MESH" and x.name != "Icosphere"]
for x in list(bpy.data.objects):
    x.select_set(x in M)
bpy.context.view_layer.objects.active = M[0]
bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
if len(M) > 1:
    bpy.ops.object.join()
ob = bpy.context.view_layer.objects.active
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for x in list(bpy.data.objects):
    if x is not ob:
        bpy.data.objects.remove(x)
if first == "rata":
    ob.data.transform(Matrix.Rotation(math.pi, 4, "Z") @ Matrix.Rotation(-math.pi / 2, 4, "Y"))
else:
    ob.data.transform(Matrix.Rotation(math.radians(float(first)), 4, "Z"))
bpy.context.view_layer.update()
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.mesh.remove_doubles(threshold=2e-5 * max(ob.dimensions))
bpy.ops.object.mode_set(mode="OBJECT")
n = len(ob.data.polygons)
if n > int(faces):
    m = ob.modifiers.new("d", "DECIMATE")
    m.ratio = int(faces) / n
    bpy.ops.object.modifier_apply(modifier="d")
if first == "rata":
    m = ob.modifiers.new("s", "SUBSURF")
    m.levels = 2
    bpy.ops.object.modifier_apply(modifier="s")
v = np.empty(len(ob.data.vertices) * 3, "f")
ob.data.vertices.foreach_get("co", v)
v = v.reshape(-1, 3).astype(float)
a = math.radians(float(yaw))
v[:, :2] = v[:, :2] @ np.array([[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]])
lo, hi = v.min(0), v.max(0)
k = 2 / (hi[1] - lo[1])
low = v[v[:, 2] < lo[2] + .12 / k]
x = np.median(low[:, 0]) if first != "rata" else (lo[0] + hi[0]) / 2
v = (v - [x, (lo[1] + hi[1]) / 2, lo[2]]) * k
ob.data.vertices.foreach_set("co", v.astype("f").ravel())
ob.data.update()
ob.name = "skin"
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=dst)
