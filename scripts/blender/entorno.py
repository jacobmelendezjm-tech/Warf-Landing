"""blender -b --factory-startup --disable-autoexec --python entorno.py -- <material> <salida> <px> <muestras> <escena...>

Pinta el lugar por el que anda cada animal con SU MISMA cámara: por eso el suelo
queda en la perspectiva de las patas. <material> es una carpeta con modelos y
texturas de Poly Haven (CC0). Escenas: tigre-dia, tigre-noche, lobo-noche,
rata-dia, rata-noche. De cada una salen <escena>-fondo.png (cielo transparente)
y <escena>-frente.png (lo que pasa por delante de las patas).
"""
import math
import os
import re
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector, noise

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pieles import PIEL  # noqa: E402

ANCHO, ARRIBA, ABAJO = 2.8, 1.3, .3  # lo que abarca la lámina, en anchos del animal

# Luz: (giro desde la derecha de cámara hacia el fondo, altura) en grados, fuerza, color, suavidad.
LUZ = {
    "tigre-dia": dict(sol=(104, 52, 5.2, (1, .80, .54), 3), cielo=((.80, .80, .86), 1.15), niebla=((1.0, .74, .46), 1.0, 9, 30), expo=.2),
    "tigre-noche": dict(sol=(104, 52, 2.3, (1, .42, .22), 4), cielo=((.30, .30, .42), .34), niebla=((.40, .10, .075), .24, 8, 24), expo=.1),
    "lobo-noche": dict(sol=(104, 52, 1.9, (.62, .76, 1), 2), cielo=((.20, .29, .46), .42), niebla=((.10, .15, .23), .55, 8, 24), expo=.1),
    "rata-dia": dict(sol=(104, 52, 4.4, (1, .88, .68), 3), cielo=((.70, .82, .78), .85), niebla=((.84, .93, .56), .85, 8.2, 15), expo=.25),
    "rata-noche": dict(sol=(104, 52, 3.4, (.78, .88, 1), 3), cielo=((.28, .38, .42), .62), niebla=((.06, .10, .095), .62, 8.2, 14), expo=.1),
}


def ejes(name):
    look, wide, ratio = PIEL[name]["vista"]
    d = Vector((-1, -.34, .07)).normalized()
    fwd = Vector((-d.x, -d.y, 0)).normalized()
    right = fwd.cross(Vector((0, 0, 1)))
    return Vector(look), wide, ratio, d, right, fwd


def sol_y_cielo(sc, name, esc):
    _, _, _, _, right, fwd = ejes(name)
    L = LUZ[esc]
    g, h, fuerza, color, suave = L["sol"]
    g, h = math.radians(g), math.radians(h)
    v = (right * math.cos(g) + fwd * math.sin(g)) * math.cos(h) + Vector((0, 0, math.sin(h)))
    s = bpy.data.objects.new("sol", bpy.data.lights.new("sol", "SUN"))
    s.data.energy, s.data.color, s.data.angle = fuerza, color, math.radians(suave)
    s.rotation_euler = v.to_track_quat("Z", "Y").to_euler()
    sc.collection.objects.link(s)
    w = bpy.data.worlds.new("w")
    sc.world = w
    w.use_nodes = True
    b = w.node_tree.nodes["Background"]
    b.inputs[0].default_value = (*L["cielo"][0], 1)
    b.inputs[1].default_value = L["cielo"][1]


def motor(sc, spp, expo):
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
    cy.max_bounces = 6
    cy.transparent_max_bounces = 24
    sc.render.film_transparent = True
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    sc.view_settings.exposure = expo
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"


def main():
    src, out, px, spp, *escenas = sys.argv[sys.argv.index("--") + 1:]
    for esc in escenas:
        escena(os.path.abspath(src), out, int(px), int(spp), esc)


def escena(src, out, px, spp, esc):
    name = esc.split("-")[0]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    bpy.ops.preferences.addon_enable(module="cycles")
    look, wide, ratio, d, right, fwd = ejes(name)
    rng = np.random.default_rng(11)
    L = LUZ[esc]
    niebla, fuerza, d0, D = L["niebla"]
    P = lambda r, f, z=0.: right * r + fwd * f + Vector((0, 0, z))

    def vestir(m, tono=None, nieve=0.):
        """Añade a un material la niebla por distancia, un cambio de tono y nieve encima."""
        if m is None or not m.use_nodes or m.get("vestido"):
            return
        m["vestido"] = 1
        t = m.node_tree
        N, K = t.nodes, t.links
        pb = next((n for n in N if n.type == "BSDF_PRINCIPLED"), None)
        om = next((n for n in N if n.type == "OUTPUT_MATERIAL" and n.is_active_output), None)
        if not om or not om.inputs[0].links:
            return
        if pb and (tono or nieve):
            c = pb.inputs["Base Color"]
            s = c.links[0].from_socket if c.links else None
            if tono:
                h = N.new("ShaderNodeHueSaturation")
                h.inputs["Hue"].default_value, h.inputs["Saturation"].default_value, h.inputs["Value"].default_value = tono
                if s:
                    K.new(s, h.inputs["Color"])
                else:
                    h.inputs["Color"].default_value = c.default_value
                s = h.outputs[0]
            if nieve:
                g, sx, mr, mx = (N.new(k) for k in ("ShaderNodeNewGeometry", "ShaderNodeSeparateXYZ", "ShaderNodeMapRange", "ShaderNodeMix"))
                mx.data_type = "RGBA"
                K.new(g.outputs["Normal"], sx.inputs[0])
                K.new(sx.outputs["Z"], mr.inputs["Value"])
                mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = .15, .6
                mr.inputs["To Max"].default_value = nieve
                K.new(mr.outputs[0], mx.inputs["Factor"])
                if s:
                    K.new(s, mx.inputs[6])
                mx.inputs[7].default_value = (.82, .87, .95, 1)
                s = mx.outputs[2]
            K.new(s, c)
        sup = om.inputs[0].links[0].from_socket
        cam, ma, em, mix, lp, mu = (N.new(k) for k in ("ShaderNodeCameraData", "ShaderNodeMath", "ShaderNodeEmission", "ShaderNodeMixShader", "ShaderNodeLightPath", "ShaderNodeMath"))
        # 1 - e^-(dist - d0)/D
        a, b, e = ma, N.new("ShaderNodeMath"), N.new("ShaderNodeMath")
        a.operation, b.operation, e.operation = "SUBTRACT", "DIVIDE", "EXPONENT"
        K.new(cam.outputs["View Distance"], a.inputs[1])
        a.inputs[0].default_value = d0
        K.new(a.outputs[0], b.inputs[0])
        b.inputs[1].default_value = D
        K.new(b.outputs[0], e.inputs[0])
        r = N.new("ShaderNodeMath")
        r.operation, r.use_clamp = "SUBTRACT", True
        r.inputs[0].default_value = 1
        K.new(e.outputs[0], r.inputs[1])
        mu.operation = "MULTIPLY"
        K.new(r.outputs[0], mu.inputs[0])
        K.new(lp.outputs["Is Camera Ray"], mu.inputs[1])
        em.inputs[0].default_value = (*niebla, 1)
        em.inputs[1].default_value = fuerza
        haz = em.outputs[0]
        if pb and pb.inputs["Alpha"].links:  # el hueco de las hojas sigue siendo hueco
            tr, m2 = N.new("ShaderNodeBsdfTransparent"), N.new("ShaderNodeMixShader")
            K.new(pb.inputs["Alpha"].links[0].from_socket, m2.inputs[0])
            K.new(tr.outputs[0], m2.inputs[1])
            K.new(haz, m2.inputs[2])
            haz = m2.outputs[0]
        K.new(mu.outputs[0], mix.inputs[0])
        K.new(sup, mix.inputs[1])
        K.new(haz, mix.inputs[2])
        K.new(mix.outputs[0], om.inputs[0])

    def traer(asset, patron, tono=None, nieve=0.):
        """Mallas del modelo cuyo nombre casa con el patrón."""
        with bpy.data.libraries.load(f"{src}/{asset}/{asset}.blend") as (a, b):
            b.objects = [o for o in a.objects if re.search(patron, o)]
        ms = []
        for o in b.objects:
            if o is None or o.type != "MESH":
                continue
            m = o.data
            m.transform(Matrix.Diagonal((*o.scale, 1)) if not o.parent else o.matrix_world)
            for s in o.material_slots:
                vestir(s.material, tono, nieve)
            ms.append(m)
        assert ms, (asset, patron)
        return ms

    frente = []

    def alto(r, f):
        """Relieve: llano en la senda y ondulado fuera."""
        q = min(1, max(0, (abs(f) - .55) / 2.2))
        amp = {"tigre": .16, "lobo": .24, "rata": .20}[name]
        n = noise.noise(Vector((r * .35, f * .35, 3))) + .5 * noise.noise(Vector((r * .9, f * .9, 8)))
        return n * amp * q + noise.noise(Vector((r * 3, f * 3, 1))) * .012 * (.4 + q)

    def poner(ms, r, f, s, z=0., gira=None, tumba=0.):
        o = bpy.data.objects.new("x", ms[rng.integers(len(ms))])
        g = rng.uniform(0, 6.28) if gira is None else gira
        o.matrix_world = Matrix.Translation(P(r, f, alto(r, f) + z)) @ Matrix.Rotation(rng.normal(0, .08) + tumba, 4, "X") @ Matrix.Rotation(g, 4, "Z") @ Matrix.Scale(s, 4)
        sc.collection.objects.link(o)
        if f < -.38:
            frente.append(o)
        return o

    def sembrar(ms, n, f0, f1, s, mancha=None, hondo=1.0, z=0., borde=0.):
        """n matas entre dos profundidades, repartidas por igual en pantalla; con
        borde, la linde de la senda sale irregular."""
        for _ in range(n):
            f = f0 + (f1 - f0) * rng.random() ** hondo
            half = (7 + f) * (wide * ANCHO / 14) * 1.12 + .5
            r = rng.uniform(-half, half)
            if mancha and noise.noise(Vector((r * mancha[0], f * mancha[0], 21))) < mancha[1]:
                continue
            if borde and f < f0 + borde * (.5 + .7 * noise.noise(Vector((r * .55, 5, 2))) + .5 * noise.noise(Vector((r * 1.7, 9, 4)))):
                continue
            poner(ms, r, f, s * rng.uniform(.65, 1.3) * (1 + .35 * noise.noise(Vector((r * .8, f * .8, 33)))), z)

    def suelo(tex, metros, tono=None):
        with bpy.data.libraries.load(f"{src}/{tex}/{tex}.blend") as (a, b):
            b.materials = [m for m in a.materials if m == tex]
        mat = b.materials[0]
        vestir(mat, tono)
        F = np.r_[np.arange(-4.5, 3, .035), np.geomspace(3, 160, 150)]
        U = np.linspace(-1, 1, 420)
        v, uv = [], []
        for f in F:
            half = max(2.5, (7 + f) * (wide * ANCHO / 14) * 1.3 + 1)
            for q in U:
                r = q * half
                v.append(P(r, f, alto(r, f)))
                uv.append((r / metros, f / metros))
        n = len(U)
        fc = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(len(F) - 1) for j in range(n - 1)]
        me = bpy.data.meshes.new("suelo")
        me.from_pydata(v, [], fc)
        me.polygons.foreach_set("use_smooth", np.ones(len(fc), bool))
        ul = me.uv_layers.new(name="UVMap")
        li = np.empty(len(me.loops), "i")
        me.loops.foreach_get("vertex_index", li)
        ul.data.foreach_set("uv", np.array(uv, "f")[li].ravel())
        me.materials.append(mat)
        sc.collection.objects.link(bpy.data.objects.new("suelo", me))

    ESCENAS[name](traer, sembrar, poner, suelo, rng, esc.endswith("noche"))

    sol_y_cielo(sc, name, esc)
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c"))
    sc.collection.objects.link(cam)
    sc.camera = cam
    cam.location = look + d * 7
    cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    c = cam.data
    c.sensor_width, c.sensor_fit = 36, "HORIZONTAL"
    c.lens = 36 * 7 / (wide * ANCHO)
    eye = cam.location
    q = -eye
    arriba = right.cross(-d)
    pie = q.dot(arriba) * 7 / q.dot(-d) / wide  # del centro de la imagen al suelo
    c.shift_y = (pie + (ARRIBA - ABAJO) / 2) / ANCHO
    c.clip_end = 500
    c.dof.use_dof = True
    c.dof.focus_distance = 7
    c.dof.aperture_fstop = c.lens / 1000 / {"tigre": .05, "lobo": .05, "rata": .09}[name]
    motor(sc, spp, L["expo"])
    sc.render.resolution_x, sc.render.resolution_y = px, round(px * (ARRIBA + ABAJO) / ANCHO)
    cerca = set(frente)
    todo = [o for o in sc.objects if o.type == "MESH"]
    for capa in ("fondo", "frente"):
        for o in todo:
            o.visible_camera = (o in cerca) == (capa == "frente")
        sc.render.filepath = os.path.abspath(f"{out}/{esc}-{capa}.png")
        bpy.ops.render.render(write_still=True)
        print("INFO", sc.render.filepath, len(todo), len(cerca), flush=True)


def tigre(traer, sembrar, poner, suelo, rng, noche):
    """Claro de hierba alta y árboles con bruma."""
    suelo("withered_grass", 1.7, (.485, 1.0, .42))
    seca, oro, verde = (.425, .8, 1.7), (.40, .95, 2.1), (.45, .85, 1.45)
    alta = traer("grass_medium_01", r"^grass_medium_01_tall_._LOD0", seca)
    dorada = traer("grass_medium_01", r"^grass_medium_01_tall_._LOD1", oro)
    media = traer("grass_medium_02", r"^grass_medium_02_[a-e]$", verde)
    baja = traer("grass_bermuda_01", r"^grass_bermuda_01_(small|medium)_.$", seca)
    sembrar(baja, 5200, -.42, 1.2, 1.15, (1.1, -.12))
    sembrar(media, 330, -.36, .7, .34, (1.0, .10))
    sembrar(media, 2400, .45, 6, .75, borde=1.3)
    sembrar(dorada, 4200, .55, 6, 1.7, hondo=1.3, borde=1.7)
    sembrar(alta, 2600, .8, 7, 2.0, (.7, -.05), hondo=1.3, borde=1.7)
    sembrar(dorada, 6500, 4, 28, 2.9, hondo=1.2)
    mata = traer("shrub_02", r"_LOD0", (.47, .8, .9))
    sembrar(mata, 34, 5, 22, 1.0)
    sembrar(traer("searsia_burchellii", r"^searsia_burchellii_(large|medium)_LOD1"), 26, 8, 34, 1.0)
    arbol = traer("island_tree_01", r"^island_tree_01_LOD1")
    for r, f, s in ((-6.2, 9, 1.0), (7.0, 11, 1.15), (-3.0, 19, 1.3), (4.2, 23, 1.4), (-14, 21, 1.5), (13.5, 20, 1.4), (-9, 30, 1.7), (10, 34, 1.8), (0.5, 38, 1.7), (-20, 36, 1.8), (21, 36, 1.7)):
        poner(arbol, r, f, s)
    piedra = traer("namaqualand_boulder_05", r"LOD0")
    for r, f, s in ((-2.5, 1.1, .5), (2.9, 1.5, .7), (3.5, 1.2, .3)):
        poner(piedra, r, f, s, -.05)
    # por delante: matas bajas que tapan un poco las patas
    sembrar(dorada, 260, -1.1, -.40, .55, (1.0, .06))
    sembrar(media, 170, -1.3, -.42, .42, (1.0, .0))
    sembrar(dorada, 90, -2.6, -1.7, .85, (.8, .1))


def lobo(traer, sembrar, poner, suelo, rng, noche):
    """Claro nevado en un bosque de abetos."""
    suelo("snow_02", 2.4)
    abeto = traer("fir_tree_01", r"^fir_tree_01_[abc]_LOD1", None, .85)
    joven = traer("fir_sapling_medium", r"^fir_sapling_medium_[abc]_LOD1", None, .85)
    brote = traer("fir_sapling", r"^fir_sapling_[abc]$", None, .8)
    for _ in range(150):
        f = rng.uniform(13, 60)
        lado = rng.uniform(-1, 1) * .62
        if not -.005 < lado < .15:  # un claro para que se vea la luna
            poner(abeto, lado * (7 + f), f, rng.uniform(.6, 1.05))
    for r, f, s in ((-5.4, 6.5, .75), (5.8, 7.5, .8), (-7.6, 9, 1.0), (8.0, 11, 1.0), (3.6, 13, .8), (-3.4, 14, .8)):
        poner(joven, r, f, s)
    for r, f, s in ((-3.1, 2.4, .8), (3.4, 3.0, .9), (-1.2, 5.0, .8), (1.9, 6.4, 1.0), (4.6, 4.4, 1.1)):
        poner(brote, r, f, s)
    piedra = traer("namaqualand_boulder_02", r"LOD0", None, 1.0)
    for r, f, s in ((2.7, 1.7, .55), (-4.0, 3.4, 1.0), (.4, 7, 1.0)):
        poner(piedra, r, f, s, -.12)
    poner(traer("dead_tree_trunk_02", r"LOD0", None, 1.0), -1.9, 3.3, .8, 0, .5)
    seca = traer("grass_medium_01", r"^grass_medium_01_tall_._LOD0", (.45, .45, .8), .5)
    sembrar(seca, 240, .8, 6, 1.5, (.9, .12))
    sembrar(seca, 60, -1.2, -.42, .8, (1.1, .15))
    sembrar(seca, 34, -2.4, -1.5, 1.1, (.8, .1))


def rata(traer, sembrar, poner, suelo, rng, noche):
    """Suelo de bosque a ras de musgo: todo es enorme para una rata."""
    suelo("forest_leaves_03", 5.5, (.5, .95, .85))
    K = 3.6
    musgo = traer("moss_01", r"^moss_01_(?!.*(geonodes|sphere)).*LOD0", (.49, 1.05, 1.0))
    hierba = traer("grass_medium_01", r"^grass_medium_01_(tall|mid)_._LOD0", (.49, 1.0, .95))
    trebol = traer("celandine_01", r"^celandine_01_(?!.*(geonodes|sphere)).*LOD0", (.49, 1, .95))
    helecho = traer("fern_02", r"^fern_02_.$")
    sembrar(musgo, 1500, .3, 4, 2.8, (.8, -.12), borde=.6)
    sembrar(trebol, 60, .8, 4, 2.4, (.8, .0))
    sembrar(hierba, 700, .6, 7, 3.0, (.7, -.05))
    sembrar(helecho, 70, 1.6, 9, 2.3)
    sembrar(helecho, 60, 7, 24, 3.6)
    sembrar(hierba, 1100, 6, 22, 4.4)
    corteza = traer("bark_debris_01", r"LOD0")
    sembrar(corteza, 12, .5, 2.6, 1.3, z=.03)
    rama = traer("dry_branches_medium_01", r"^dry_branches_medium_01_.$")
    for r, f, s, g in ((-1.7, .75, 1.3, .3), (1.9, 1.0, 1.2, 1.1), (.4, 1.7, 1.5, 2.0)):
        poner(rama, r, f, s, .05, g)
    piedra = traer("rock_moss_set_01", r"rock0[1-6]$")
    for r, f, s in ((-2.9, 2.2, .5), (3.0, 2.6, .62), (-6, 7, 1.2), (6.4, 8, 1.4), (1.2, 5.5, .6)):
        poner(piedra, r, f, s, -.08)
    poner(traer("tree_stump_01", "tree_stump_01$"), -1.0, 4.6, 1.7, -.05)
    tronco = traer("fir_tree_01", r"^fir_tree_01_[ab]_LOD2")
    for _ in range(34):
        f = rng.uniform(20, 60)
        poner(tronco, rng.uniform(-1, 1) * (7 + f) * .5, f, rng.uniform(2.2, 3.4))
    for r, f, s in ((-5.0, 11, 2.6), (5.6, 13, 3.0), (-1.7, 18, 2.6), (2.4, 24, 2.8)):
        poner(tronco, r, f, s)
    # por delante
    sembrar(musgo, 130, -1.0, -.42, 1.3, (1.0, .05))
    sembrar(hierba, 60, -1.3, -.55, 1.3, (1.0, .12))
    sembrar(trebol, 16, -1.7, -1.0, 1.5, (.8, .05))


ESCENAS = dict(tigre=tigre, lobo=lobo, rata=rata)
if __name__ == "__main__":
    main()
