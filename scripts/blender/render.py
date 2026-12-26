"""blender -b --factory-startup --python render.py -- <trabajo> <animal> <salida> <px> <muestras> <pelos> <fotograma...>

Pinta el animal con pelo de verdad (una curva por pelo) y fondo transparente.
<trabajo> tiene <animal>2.blend, <animal>-w.npz (pesos.py) y <animal>-col4.png (color).
Fotograma: "p12/32" = paso 12 de un ciclo de 32; "g5/16" = gesto final 5 de 16;
"v3/28" = media vuelta; "r12/32" = paso 12 de regreso.
"""
import os
import sys

import bpy
import numpy as np
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bestias  # noqa: E402
from pieles import PIEL  # noqa: E402

work, name, out, px, spp, nhair, *frames = sys.argv[sys.argv.index("--") + 1:]
px, spp, nhair = int(px), int(spp), int(nhair)
C = PIEL[name]
rng = np.random.default_rng(7)
bpy.ops.wm.open_mainfile(filepath=f"{work}/{name}2.blend")
sc = bpy.context.scene
ob = bpy.data.objects["skin"]
me = ob.data
ob.vertex_groups.clear()
ob.modifiers.clear()
n = len(me.vertices)
V = np.empty(n * 3, "f")
me.vertices.foreach_get("co", V)
V = V.reshape(-1, 3).astype(float)
W = np.load(f"{work}/{name}-w.npz")["w"].astype(float)
W = bestias.separa_cola(name, V, W)
names = [b[0] for b in bestias.bones(name)]
B = [(b[0].split(".")[0].rstrip("0123456789"), np.array(b[1]), np.array(b[2])) for b in bestias.bones(name)]
me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))

# --- triángulos, normales y color ---------------------------------------------------------
me.calc_loop_triangles()
nt = len(me.loop_triangles)
T, TL = np.empty(nt * 3, "i"), np.empty(nt * 3, "i")
me.loop_triangles.foreach_get("vertices", T)
me.loop_triangles.foreach_get("loops", TL)
T, TL = T.reshape(-1, 3), TL.reshape(-1, 3)
uv = np.empty(len(me.loops) * 2, "f")
me.uv_layers[0].data.foreach_get("uv", uv)
uv = uv.reshape(-1, 2)
img = bpy.data.images.load(f"{work}/{name}-col4.png")
iw, ih = img.size
tex = np.empty(iw * ih * 4, "f")
img.pixels.foreach_get(tex)
tex = tex.reshape(ih, iw, 4)[:, :, :3]


def grade(c):
    """Ajuste de color hacia el pelaje real (en sRGB)."""
    l = c @ [.3, .59, .11]
    c = l[:, None] + (c - l[:, None]) * C["sat"]
    if "ocre" in C:  # el amarillo pintado de la figura pasa a naranja de tigre
        y = np.clip((np.minimum(c[:, 0], c[:, 1]) - c[:, 2]) * 2.2, 0, 1) * C["ocre"]
        c = np.c_[c[:, 0], c[:, 1] * (1 - .16 * y), c[:, 2] + .10 * y * c[:, 0]]
    c = c * C["tint"]
    return np.clip(c, 0, 1) ** C["gamma"]


lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
cr = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
area = np.linalg.norm(cr, axis=1) / 2
VN = np.zeros((n, 3))
for k in range(3):
    np.add.at(VN, T[:, k], cr)
VN /= np.linalg.norm(VN, axis=1, keepdims=True) + 1e-12

# --- largo del pelo y dirección en cada vértice ------------------------------------------------
LEN = W @ np.array([C["largo"][b[0]] for b in B])
for (c, r, v) in C["zonas"]:  # (centro o segmento, radio, factor)
    c = np.atleast_2d(np.array(c, float))
    h, d = c[0], (c[-1] - c[0])
    u = np.clip((V - h) @ d / max(d @ d, 1e-9), 0, 1)[:, None]
    q = np.linalg.norm(V - h - u * d, axis=1) / r
    k = np.clip((q - .75) / .5, 0, 1)
    k = k * k * (3 - 2 * k)
    LEN = LEN * (v + (1 - v) * k)
LEN *= np.clip((V[:, 2] - C["suela"]) / .02, 0, 1)  # almohadillas sin pelo
flow = np.zeros((n, 3))
nose = np.array(bestias.A[name]["spine"][-1])
for i, (b, h, t) in enumerate(B):
    d = (t - h) / np.linalg.norm(t - h)
    if b in ("pelvis", "lomo", "pecho", "cruz", "cuello"):
        d = -d + [0, 0, -.45]
    if b in ("cabeza", "mandibula"):
        q = V - nose
        flow += W[:, i:i + 1] * (q / (np.linalg.norm(q, axis=1, keepdims=True) + 1e-9))
    else:
        flow += W[:, i:i + 1] * d

# --- raíces -----------------------------------------------------------------------------------
tl = LEN[T].mean(1)
p = area * (tl > C["min"]) * (.02 / np.clip(tl, .006, .05)) ** .9 * (1 + C["cara"] * W[T[:, 0]][:, [names.index("cabeza"), names.index("mandibula")]].sum(1))
tri = rng.choice(nt, nhair, p=p / p.sum())
a, b = rng.random(nhair), rng.random(nhair)
fl = a + b > 1
a[fl], b[fl] = 1 - a[fl], 1 - b[fl]
bc = np.c_[1 - a - b, a, b]
mixv = lambda F: np.einsum("nk,nkc->nc", bc, F[T[tri]])
root, nor, fw = mixv(V), mixv(VN), mixv(flow)
Wr = np.einsum("nk,nkb->nb", bc, W[T[tri]])
L = np.einsum("nk,nk->n", bc, LEN[T[tri]])
nor /= np.linalg.norm(nor, axis=1, keepdims=True) + 1e-9
fw -= (fw * nor).sum(1, keepdims=True) * nor
fw /= np.linalg.norm(fw, axis=1, keepdims=True) + 1e-9
side = np.cross(nor, fw)
U = np.einsum("nk,nkc->nc", bc, uv[TL[tri]])
col = grade(tex[np.clip((U[:, 1] % 1 * ih).astype(int), 0, ih - 1), np.clip((U[:, 0] % 1 * iw).astype(int), 0, iw - 1)])


def noise(P, f, s):
    """Ruido suave barato: suma de senos con fases fijas."""
    r = np.random.default_rng(s)
    o = np.zeros(len(P))
    for _ in range(7):
        k = r.normal(size=3)
        k *= f * r.uniform(.6, 1.6) / np.linalg.norm(k)
        o += np.sin(P @ k + r.uniform(0, 6.28))
    return o / 2.6


guard = rng.random(nhair) < C["capa"]  # pelo largo exterior; el resto es borra
LL = L * rng.uniform(.65, 1.15, nhair) * np.where(guard, C["guarda"], .8)
yaw = .28 * noise(root, 26, 1) + .16 * noise(root, 90, 2) + rng.normal(0, .13, nhair)
lift = np.clip(C["alza"] + .16 * noise(root, 40, 3) + rng.normal(0, .09, nhair), .08, 1.1)
dirv = fw * np.cos(yaw)[:, None] + side * np.sin(yaw)[:, None]
NP = 6
u = np.linspace(0, 1, NP)[None, :, None]
S = (root - nor * .0012)[:, None] + LL[:, None, None] * (dirv[:, None] * (u * .55 + u * u * .45) + nor[:, None] * lift[:, None, None] * (u - .62 * u * u))
S[:, :, 2] -= (LL[:, None] * u[:, :, 0] ** 2 * C["cae"])
# mechones: las puntas se juntan con las del vecino guía
from mathutils.kdtree import KDTree  # noqa: E402
ng = max(200, nhair // C["mechon"])
g = rng.choice(nhair, ng, replace=False)
kd = KDTree(ng)
for i, j in enumerate(g):
    kd.insert(root[j], i)
kd.balance()
near = np.array([g[kd.find(r)[1]] for r in root])
k = (C["junta"] * rng.uniform(.3, 1, nhair))[:, None, None] * u ** 1.5
S += (S[near] - root[near][:, None] + (root[near] - root)[:, None] * .75 - (S - root[:, None])) * k
br = np.clip(rng.normal(1, C["vario"], nhair) * (1 + .10 * noise(root, 30, 5)), .5, 1.6)
colh = np.clip(lin(col) * br[:, None], .002, .95)

# --- bigotes ------------------------------------------------------------------------------------
wh = []
for sd in (1, -1):
    c0, rr, cnt, ln = C["bigotes"]
    base = np.array([c0[0] + sd * rr[0], c0[1], c0[2]])
    for i in range(cnt):
        q = base + [0, rng.uniform(-rr[1], rr[1]), rng.uniform(-rr[2], rr[2])]
        j = np.argmin(np.linalg.norm(V - q, axis=1))
        d = np.array([sd * rng.uniform(.75, 1.05), rng.uniform(.05, .75), rng.uniform(-.45, .2)])
        d /= np.linalg.norm(d)
        le = ln * rng.uniform(.6, 1.1)
        uu = np.linspace(0, 1, NP)[:, None]
        wh.append((V[j] + d * uu * le + np.array([0, .18, -.22]) * le * uu ** 2, W[j]))
WS = np.array([w[0] for w in wh])
S = np.concatenate([S, WS])
Wr = np.concatenate([Wr, [w[1] for w in wh]])
colh = np.concatenate([colh, np.tile(C["bigote"], (len(wh), 1))])
NH = len(S)
rad = np.empty((NH, NP), "f")
rad[:nhair] = (C["grosor"] * np.where(guard, 1.15, .8) * rng.uniform(.75, 1.2, nhair))[:, None] * (1 - u[0, :, 0] ** 1.6 * .88)
rad[nhair:] = C["grosor"] * 1.7 * (1 - u[0, :, 0] * .85)

hc = bpy.data.hair_curves.new("pelo")
hc.add_curves([NP] * NH)
ho = bpy.data.objects.new("pelo", hc)
sc.collection.objects.link(ho)
hc.attributes.new("radius", "FLOAT", "POINT") if "radius" not in hc.attributes else None
hc.attributes["radius"].data.foreach_set("value", rad.ravel())
at = hc.attributes.new("tono", "FLOAT_COLOR", "CURVE")
at.data.foreach_set("color", np.c_[colh, np.ones(NH)].astype("f").ravel())

# --- materiales ----------------------------------------------------------------------------------
mh = bpy.data.materials.new("pelo")
mh.use_nodes = True
nt_ = mh.node_tree
nt_.nodes.clear()
o = nt_.nodes.new("ShaderNodeOutputMaterial")
h = nt_.nodes.new("ShaderNodeBsdfHairPrincipled")
h.parametrization = "COLOR"
at = nt_.nodes.new("ShaderNodeAttribute")
at.attribute_name = "tono"
h.inputs["Roughness"].default_value = C["rug"]
h.inputs["Radial Roughness"].default_value = .55
h.inputs["Coat"].default_value = .0
h.inputs["Random Roughness"].default_value = .2
nt_.links.new(at.outputs["Color"], h.inputs["Color"])
nt_.links.new(h.outputs[0], o.inputs["Surface"])
hc.materials.append(mh)

ms = bpy.data.materials.new("piel")
ms.use_nodes = True
bs = ms.node_tree.nodes["Principled BSDF"]
va = ms.node_tree.nodes.new("ShaderNodeVertexColor")
va.layer_name = "piel"
ro = ms.node_tree.nodes.new("ShaderNodeAttribute")
ro.attribute_name = "brillo"
ms.node_tree.links.new(va.outputs[0], bs.inputs["Base Color"])
ms.node_tree.links.new(ro.outputs["Fac"], bs.inputs["Roughness"])
bs.inputs["Subsurface Weight"].default_value = .12
bs.inputs["Subsurface Scale"].default_value = .01
if os.path.exists(f"{work}/{name}-nor.png"):
    ni = ms.node_tree.nodes.new("ShaderNodeTexImage")
    ni.image = bpy.data.images.load(f"{work}/{name}-nor.png")
    ni.image.colorspace_settings.name = "Non-Color"
    nm = ms.node_tree.nodes.new("ShaderNodeNormalMap")
    ms.node_tree.links.new(ni.outputs[0], nm.inputs["Color"])
    ms.node_tree.links.new(nm.outputs[0], bs.inputs["Normal"])
# color de la piel en textura para que ojos y morro conserven su detalle
flat = tex.reshape(-1, 3)
ti = bpy.data.images.new("piel", iw, ih)
g4 = np.ones((iw * ih, 4), "f")
for i in range(0, len(flat), 1 << 20):
    g4[i:i + (1 << 20), :3] = grade(flat[i:i + (1 << 20)])
ti.pixels.foreach_set(g4.ravel())
tn = ms.node_tree.nodes.new("ShaderNodeTexImage")
tn.image = ti
uvn = ms.node_tree.nodes.new("ShaderNodeUVMap")
uvn.uv_map = me.uv_layers[0].name
ms.node_tree.links.new(uvn.outputs[0], tn.inputs[0])
ms.node_tree.links.new(tn.outputs[0], bs.inputs["Base Color"])
wet = np.full(n, .62)
for c, r, v in C["humedo"]:
    c = np.atleast_2d(np.array(c, float))
    h0, d = c[0], c[-1] - c[0]
    uu = np.clip((V - h0) @ d / max(d @ d, 1e-9), 0, 1)[:, None]
    q = np.linalg.norm(V - h0 - uu * d, axis=1)
    wet[q < r] = v
ab = me.attributes.new("brillo", "FLOAT", "POINT")
ab.data.foreach_set("value", wet.astype("f"))
me.materials.clear()
me.materials.append(ms)

# --- colmillos: conos curvos que siguen a la cabeza o a la mandíbula -----------------------------------
teeth = []
md = bpy.data.materials.new("diente")
md.use_nodes = True
bd = md.node_tree.nodes["Principled BSDF"]
bd.inputs["Base Color"].default_value = (.78, .68, .5, 1)
bd.inputs["Roughness"].default_value = .22
bd.inputs["Subsurface Weight"].default_value = .15
for bone, h0, h1, rr in C.get("colmillos", []):
    h0, h1 = np.array(h0), np.array(h1)
    pts, fc = [], []
    for i, q in enumerate(np.linspace(0, 1, 9)):
        c = h0 + (h1 - h0) * q + np.array([0, .10, 0]) * abs(h1[2] - h0[2]) * q * q
        for k in range(12):
            t = k / 12 * 6.2832
            pts.append(c + rr * (1 - q ** 1.7 * .93) * np.array([np.cos(t) * .8, np.sin(t), 0]))
            if i:
                j, k2 = (i - 1) * 12, (k + 1) % 12
                fc.append((j + k, j + k2, j + 12 + k2, j + 12 + k))
    m3 = bpy.data.meshes.new("d")
    m3.from_pydata([tuple(q) for q in pts], [], fc)
    m3.polygons.foreach_set("use_smooth", np.ones(len(fc), bool))
    m3.materials.append(md)
    sc.collection.objects.link(bpy.data.objects.new("d", m3))
    teeth.append((m3, names.index(bone), np.c_[np.array(pts), np.ones(len(pts))]))

# --- luz y cámara ----------------------------------------------------------------------------------
sc.render.engine = "CYCLES"
pr = bpy.context.preferences.addons["cycles"].preferences
pr.compute_device_type = "OPTIX"
pr.get_devices()
for d in pr.devices:
    d.use = d.type == "OPTIX"
cy = sc.cycles
cy.device = "GPU"
cy.samples = spp
cy.use_adaptive_sampling = True
cy.adaptive_threshold = .02
cy.use_denoising = True
cy.denoiser = "OPTIX"
cy.denoising_input_passes = "RGB_ALBEDO_NORMAL"
cy.max_bounces = 10
cy.transparent_max_bounces = 16
sc.render.film_transparent = True
sc.render.use_persistent_data = False
sc.render.hair_type = "STRAND" if hasattr(sc.render, "hair_type") else None
sc.cycles_curves.shape = "RIBBONS"
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Medium High Contrast"
sc.view_settings.exposure = C["expo"]
w = bpy.data.worlds.new("w")
sc.world = w
w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (.62, .7, .85, 1)
w.node_tree.nodes["Background"].inputs[1].default_value = .35


def area_light(loc, to, size, power, color):
    l = bpy.data.objects.new("luz", bpy.data.lights.new("luz", "AREA"))
    l.data.size, l.data.energy, l.data.color = size, power, color
    l.location = loc
    l.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    sc.collection.objects.link(l)


area_light((-2.6, -1.8, 3.0), (0, 0, .5), 1.6, 130, (1, .95, .88))
area_light((-3.2, 1.6, 1.2), (0, 0, .5), 2.2, 34, (.8, .9, 1))
area_light((2.2, 1.6, 2.6), (0, 0, .6), 1.2, 150, (1, .97, .94))
area_light((1.8, -2.4, 1.8), (0, -.6, .7), 1.0, 70, (1, .93, .86))
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c"))
sc.collection.objects.link(cam)
sc.camera = cam
d = Vector((-1, -.34, .07)).normalized()
VW = C["vista"] if not os.environ.get("CERCA") else eval(os.environ["CERCA"])
cam.location = Vector(VW[0]) + d * 7
cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
cam.data.sensor_width = 36
cam.data.lens = 36 * 7 / VW[1]
sc.render.resolution_x = px
sc.render.resolution_y = round(px * VW[2])
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA"

H = np.c_[V, np.ones(n)]
for f in frames:
    i, m = map(int, f[1:].split("/"))
    P = bestias.fotograma(name, f)
    X = np.einsum("vb,bij,vj->vi", W, P[:, :3], H, optimize=True)
    me.vertices.foreach_set("co", X.astype("f").ravel())
    me.update()
    for m3, bi, q in teeth:
        m3.vertices.foreach_set("co", (q @ P[bi][:3].T).astype("f").ravel())
        m3.update()
    Mr = np.einsum("nb,bij->nij", Wr, P[:, :3], optimize=True)
    Y = np.einsum("nij,nkj->nki", Mr[:, :, :3], S, optimize=True) + Mr[:, None, :, 3]
    hc.attributes["position"].data.foreach_set("vector", Y.astype("f").ravel())
    hc.update_tag()
    sc.render.filepath = f"{out}/{name}-{f[0]}{i:02d}.png"
    bpy.ops.render.render(write_still=True)
    print("INFO", sc.render.filepath, flush=True)
