"""blender -b --factory-startup --python pesos.py -- <modelo.blend> <animal> <salida.npz>
Calcula a qué hueso obedece cada punto de la piel (pesos por calor sobre un molde cerrado)."""
import os
import sys

import bpy
import numpy as np
from mathutils.kdtree import KDTree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bestias  # noqa: E402

src, name, dst = sys.argv[sys.argv.index("--") + 1:]
bpy.ops.wm.open_mainfile(filepath=src)
skin = bpy.data.objects["skin"]
px = skin.copy()
px.data = skin.data.copy()
bpy.context.scene.collection.objects.link(px)
bpy.ops.object.select_all(action="DESELECT")
bpy.context.view_layer.objects.active = px
px.select_set(True)
px.modifiers.clear()
px.vertex_groups.clear()
m = px.modifiers.new("v", "REMESH")
m.mode = "VOXEL"
m.voxel_size = .011 if name != "rata" else .007
bpy.ops.object.modifier_apply(modifier="v")
B = bestias.bones(name)
arm = bpy.data.objects.new("arm", bpy.data.armatures.new("arm"))
bpy.context.scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode="EDIT")
for n, h, t in B:
    b = arm.data.edit_bones.new(n)
    b.head, b.tail = h, t
bpy.ops.object.mode_set(mode="OBJECT")
bpy.ops.object.select_all(action="DESELECT")
px.select_set(True)
arm.select_set(True)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.parent_set(type="ARMATURE_AUTO")
W = np.zeros((len(px.data.vertices), len(B)))
idx = {g.index: [b[0] for b in B].index(g.name) for g in px.vertex_groups}
for v in px.data.vertices:
    for g in v.groups:
        W[v.index, idx[g.group]] = g.weight
bad = W.sum(1) < 1e-4
kd = KDTree(len(px.data.vertices))
for v in px.data.vertices:
    if not bad[v.index]:
        kd.insert(v.co, v.index)
kd.balance()
O = np.zeros((len(skin.data.vertices), len(B)), "f")
for v in skin.data.vertices:
    for _, i, d in kd.find_n(v.co, 4):
        O[v.index] += W[i] / (d + 1e-4)
O /= O.sum(1, keepdims=True)
# las patas no tiran de la barriga: su peso se apaga al alejarse del hueso
V = np.array([v.co for v in skin.data.vertices])
names = [b[0] for b in B]
RAD = dict(escapula=.13, brazo=.12, antebrazo=.075, mano=.06, dedos=.07, muslo=.15, pierna=.085, pie=.06, garra=.07)
K = dict(tigre=1, lobo=1, rata=.75)[name]
trunk = [names.index(n) for n in ("pelvis", "lomo", "pecho", "cruz")]
mid = np.array([(np.array(B[i][1]) + B[i][2]) / 2 for i in trunk])
T = np.exp(-((V[:, None, 1] - mid[None, :, 1]) / .13) ** 2) + 1e-6
T /= T.sum(1, keepdims=True)
for i, (n, h, t) in enumerate(B):
    r = RAD.get(n.split(".")[0])
    if not r:
        continue
    h, d = np.array(h), np.subtract(t, h)
    u = np.clip((V - h) @ d / (d @ d), 0, 1)[:, None]
    q = np.clip((np.linalg.norm(V - h - u * d, axis=1) / (r * K) - 1) / .8, 0, 1)
    q = q * q * (3 - 2 * q) * (V[:, 2] > (.3 if name != "rata" else .09))
    # solo por el lado de la barriga: por detrás de las delanteras y por delante de las traseras
    s = -1 if n.split(".")[0] in ("muslo", "pierna", "pie", "garra") else 1
    q *= np.clip(s * (V[:, 1] - (h + u * d)[:, 1]) / .06, 0, 1)
    lost = O[:, i] * q
    O[:, i] -= lost
    O[:, trunk] += (lost[:, None] * T).astype("f")
E = np.empty(len(skin.data.edges) * 2, "i")
skin.data.edges.foreach_get("vertices", E)
E = E.reshape(-1, 2)
deg = np.bincount(E.ravel(), minlength=len(O))[:, None] + 1
def smooth(O, n):
    for _ in range(n):
        S = O.copy()
        for j in range(O.shape[1]):
            S[:, j] += np.bincount(E[:, 0], O[E[:, 1], j], len(O)) + np.bincount(E[:, 1], O[E[:, 0], j], len(O))
        O = (S / deg).astype("f")
    return O


O = smooth(O, 14)
np.savez_compressed(dst, w=O)
print("INFO", name, "molde", len(px.data.vertices), "sin peso", int(bad.sum()), "huesos vacios", [B[i][0] for i in np.where(O.max(0) < .3)[0]])
