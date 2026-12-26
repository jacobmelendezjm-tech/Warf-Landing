"""blender -b --factory-startup --disable-autoexec --python sombras.py -- <trabajo> <salida> <muestras> <animal> <fotograma...>

La sombra que el animal echa en el suelo de su escena, fotograma a fotograma:
mismo esqueleto, misma cámara y mismo sol que entorno.py. empaquetar_entorno.py
las junta en una sola imagen.
"""
import math
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bestias  # noqa: E402
import entorno  # noqa: E402

PX, ANCHO, ARRIBA, ABAJO = 640, 1.2, .07, .13  # recuadro, en anchos del animal

work, out, spp, name, *frames = sys.argv[sys.argv.index("--") + 1:]
bpy.ops.wm.open_mainfile(filepath=f"{work}/{name}2.blend")
sc = bpy.context.scene
ob = bpy.data.objects["skin"]
for o in list(sc.objects):
    if o is not ob:
        bpy.data.objects.remove(o)
me = ob.data
ob.vertex_groups.clear()
ob.modifiers.clear()
n = len(me.vertices)
V = np.empty(n * 3, "f")
me.vertices.foreach_get("co", V)
H = np.c_[V.reshape(-1, 3).astype(float), np.ones(n)]
W = np.load(f"{work}/{name}-w.npz")["w"].astype(float)
ob.visible_camera = False
bpy.ops.mesh.primitive_plane_add(size=40)
bpy.context.object.is_shadow_catcher = True

entorno.sol_y_cielo(sc, name, {"lobo": "lobo-noche"}.get(name, name + "-dia"))
look, wide, ratio, d, right, fwd = entorno.ejes(name)
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c"))
sc.collection.objects.link(cam)
sc.camera = cam
cam.location = look + d * 7
cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
cam.data.sensor_width = 36
cam.data.sensor_fit = "HORIZONTAL"
cam.data.lens = 36 * 7 / (wide * ANCHO)
q = -cam.location
pie = q.dot(right.cross(-d)) * 7 / q.dot(-d) / wide
cam.data.shift_y = (pie + (ARRIBA - ABAJO) / 2) / ANCHO
entorno.motor(sc, int(spp), 0)
sc.render.resolution_x, sc.render.resolution_y = PX, math.ceil(PX * (ARRIBA + ABAJO) / ANCHO)
for f in frames:
    i, m = map(int, f[1:].split("/"))
    P = bestias.pose(name, i / m) if f[0] == "p" else bestias.gesto(name, i / (m - 1))
    X = np.einsum("vb,bij,vj->vi", W, P[:, :3], H, optimize=True)
    if f[0] == "p" and i == 0:
        print("INFO suela z min", X[:, 2].min(), flush=True)
    me.vertices.foreach_set("co", X.astype("f").ravel())
    me.update()
    sc.render.filepath = os.path.abspath(f"{out}/{name}-{f[0]}{i:02d}.png")
    bpy.ops.render.render(write_still=True)
print("INFO listo", name, flush=True)
