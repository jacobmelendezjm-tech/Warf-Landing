"""Datos anatómicos de cada animal y su movimiento (solo numpy).

Ejes del modelo: el morro mira hacia -Y, Z es arriba, el suelo está en z = 0 y
el animal mide 2 de largo. Las patas se resuelven con dos huesos en el plano
del paso; el pie apoyado retrocede a velocidad constante, así que no patina.
"""
import numpy as np

A = {}
A["tigre"] = dict(
    spine=[(.09, .45, .72), (.06, .15, .72), (.04, -.2, .70), (.03, -.45, .70), (.02, -.6, .68), (.015, -.74, .68), (.01, -.98, .58)],
    tail=[(.11, .60, .70), (.14, .67, .53), (.16, .76, .39), (.18, .86, .30), (.20, .95, .33), (.205, .98, .42)],
    jaw=[(.015, -.78, .56), (.015, -.90, .43)],
    fore={+1: [(.10, -.42, .82), (.15, -.45, .55), (.17, -.16, .37), (.15, -.155, .14), (.14, -.2, .05), (.14, -.29, .04)],
          -1: [(-.03, -.40, .80), (-.08, -.50, .55), (-.10, -.40, .36), (-.07, -.64, .13), (-.065, -.72, .065), (-.065, -.80, .055)]},
    hind={+1: [(.17, .47, .68), (.21, .50, .34), (.22, .79, .21), (.22, .73, .05), (.22, .67, .04)],
          -1: [(-.01, .42, .68), (-.07, .22, .37), (-.06, .385, .19), (-.06, .24, .05), (-.06, .15, .04)]},
    gait=dict(duty=.66, fore=(-.46, .44), hind=(.46, .44), lift=(.075, .06), bob=.007, sway=1.0),
)
W_F = [(.09, -.30, .92), (.14, -.42, .64), (.15, -.25, .50), (.13, -.28, .15), (.13, -.34, .05), (.13, -.44, .03)]
W_H = [(.11, .42, .80), (.15, .33, .50), (.13, .57, .26), (.13, .50, .05), (.13, .40, .03)]
R_F = [(.05, -.50, .42), (.07, -.58, .27), (.075, -.53, .16), (.05, -.63, .078), (.04, -.68, .04), (.035, -.74, .02)]
R_H = [(.09, -.08, .27), (.11, -.24, .14), (.08, -.14, .06), (.065, -.28, .03), (.06, -.36, .022)]
mir = lambda L: {+1: L, -1: [(-x, y, z) for x, y, z in L]}
A["lobo"] = dict(
    spine=[(0, .42, .86), (0, .1, .85), (0, -.2, .84), (0, -.42, .86), (0, -.58, .95), (0, -.72, 1.0), (0, -.99, .90)],
    tail=[(0, .60, .86), (0, .72, .70), (0, .82, .55), (0, .90, .42), (0, .98, .26)],
    jaw=[(0, -.80, .93), (0, -.95, .87)],
    fore=mir(W_F), hind=mir(W_H),
    gait=dict(duty=.62, fore=(-.35, .40), hind=(.50, .40), lift=(.09, .07), bob=.008, sway=.8),
)
A["rata"] = dict(
    spine=[(0, -.05, .32), (0, -.25, .38), (0, -.45, .36), (0, -.58, .36), (0, -.68, .39), (0, -.76, .40), (0, -.98, .36)],
    tail=[(0, .05, .14), (0, .25, .08), (0, .45, .04), (0, .62, .03), (0, .8, .05), (0, 1, .065)],
    jaw=[(0, -.80, .345), (0, -.93, .325)],
    fore=mir(R_F), hind=mir(R_H),
    gait=dict(duty=.6, fore=(-.67, .185), hind=(-.25, .185), lift=(.04, .03), bob=.006, sway=1.2),
)


def bones(name):
    """Lista de (nombre, cabeza, cola) para pesar la malla."""
    a, B = A[name], []
    s = a["spine"]
    for i, n in enumerate(["pelvis", "lomo", "pecho", "cruz", "cuello", "cabeza"]):
        B.append((n, s[i], s[i + 1]))
    B.append(("mandibula", *a["jaw"]))
    for i in range(len(a["tail"]) - 1):
        B.append((f"cola{i}", a["tail"][i], a["tail"][i + 1]))
    for sd in (1, -1):
        k = "i" if sd > 0 else "d"
        for i, n in enumerate(["escapula", "brazo", "antebrazo", "mano", "dedos"]):
            B.append((f"{n}.{k}", a["fore"][sd][i], a["fore"][sd][i + 1]))
        for i, n in enumerate(["muslo", "pierna", "pie", "garra"]):
            B.append((f"{n}.{k}", a["hind"][sd][i], a["hind"][sd][i + 1]))
    return B


def separa_cola(name, V, W):
    """Retoque de pesos.py: en la figura de partida la cola del tigre roza el
    talón izquierdo y se contagiaban los pesos (el talón salía tirando de la cola)."""
    if name != "tigre":
        return W
    names = [b[0].split(".")[0] for b in bones(name)]
    cola = [i for i, n in enumerate(names) if n.startswith("cola")]
    pata = [i for i, n in enumerate(names) if n in ("muslo", "pierna", "pie", "garra")]
    W = W.copy()
    c, p = W[:, cola].sum(1), W[:, pata].sum(1)
    low = (V[:, 2] < .5) & (c > 0) & (p > 0)  # más arriba, en la grupa, sí se mezclan
    for mine, other in ((pata, cola), (cola, pata)):
        r = low & (W[:, mine].sum(1) >= W[:, other].sum(1))
        W[np.ix_(r, mine)] *= ((c + p)/np.maximum(W[:, mine].sum(1), 1e-9))[r, None]
        W[np.ix_(r, other)] = 0
    return W


def R(ax, d):
    a = np.radians(d)
    c, s = np.cos(a), np.sin(a)
    m = np.eye(3)
    i, j = [(1, 2), (2, 0), (0, 1)][ax]
    m[i, i] = m[j, j] = c
    m[i, j], m[j, i] = -s, s
    return m


def M(rot, head, to):
    m = np.eye(4)
    m[:3, :3] = rot
    m[:3, 3] = np.asarray(to) - rot @ np.asarray(head)
    return m


def cyc(keys, t):
    """Curva cíclica suave por claves [(t, valor)...]."""
    k = np.array(keys, float)
    T = np.r_[k[-1, 0] - 1, k[:, 0], k[0, 0] + 1]
    V = np.r_[k[-1, 1], k[:, 1], k[0, 1]]
    D = np.gradient(V, T)
    D[0], D[-1] = D[-2], D[1]
    t %= 1
    i = np.clip(np.searchsorted(T, t, "right") - 1, 0, len(T) - 2)
    h = T[i + 1] - T[i]
    u = (t - T[i]) / h
    return ((2*u**3 - 3*u*u + 1)*V[i] + (u**3 - 2*u*u + u)*h*D[i] + (-2*u**3 + 3*u*u)*V[i + 1] + (u**3 - u*u)*h*D[i + 1])


def ang(v):
    return np.degrees(np.arctan2(v[2], v[1]))


def leg(J, mats, top, kind, g, ph, w, giro=None):
    """Resuelve una pata. J: articulaciones en reposo; top: matriz que lleva la primera."""
    J = [np.array(j, float) for j in J]
    hip, knee, ank, ball, toe = J
    d, (cy, L), lift = g["duty"], g[kind], g["lift"][kind == "hind"]
    p = ph % 1
    if p > d:  # al detenerse, la pata en el aire termina su paso y se apoya
        p = min(p + (1 - p)*(1 - w), .9999)
    if p < d:
        u = p / d
        y, z = -L/2 + L*u, 0.
    else:
        u = (p - d) / (1 - d)
        e = u*u*(3 - 2*u)
        # sale y llega con la velocidad del suelo: sin tirones al despegar ni al posarse
        y = L/2 - L*e + .06*L*np.sin(np.pi*u)*(1 - 2*u)
        z = lift*np.sin(np.pi*u**.85)**1.3
    if kind == "fore":
        a = cyc([(0, 48), (.18, 34), (d*.75, 20), (d, -8), (d + (1 - d)*.42, -62), (d + (1 - d)*.8, 18)], p)
        tp = cyc([(0, 0), (d*.8, 0), (d, 28), (d + (1 - d)*.4, 78), (d + (1 - d)*.8, 0), (d + (1 - d)*.92, -10)], p)
        bend = 1
    else:
        a = cyc([(0, 44), (.2, 42), (d*.75, 30), (d, 4), (d + (1 - d)*.4, 8), (d + (1 - d)*.8, 40)], p)
        tp = cyc([(0, 0), (d*.8, 0), (d, 34), (d + (1 - d)*.4, 58), (d + (1 - d)*.8, 0), (d + (1 - d)*.92, -8)], p)
        bend = -1
    if g.get("planta"):  # la rata apoya el pie entero
        a = a*.35 + 58 if kind == "hind" else a*.6 + 22
    x = ball[0]
    dx = yaw = 0.
    if giro:  # en la vuelta, el pie apoyado se queda clavado mientras el cuerpo gira
        qx, y, yaw = giro.pie(x, cy + y*giro.anda, ph, d)
        dx, y = qx - x, y - cy
        yaw = 22*np.tanh(yaw/22)
    B = np.array([x, cy + y, 0.])
    B[2] = g["suelo"][kind] + z + max(0, np.sin(np.radians(max(tp, 0))))*abs(toe[1] - ball[1])*.55
    m = np.hypot(*(ank - ball)[1:])
    H = (top @ np.r_[hip, 1])[:3]
    if dx:  # la pata se abre desde la cadera: más larga y después inclinada
        h = H[2] - B[2]
        dx = .5*h*np.tanh(dx/(.5*h))
        B[2] -= np.hypot(h, dx) - h
    K = B + [ank[0] - ball[0], m*np.sin(np.radians(a)), m*np.cos(np.radians(a))]
    l1, l2 = np.hypot(*(knee - hip)[1:]), np.hypot(*(ank - knee)[1:])
    v = (K - H)[1:]
    D = np.hypot(*v)
    r = np.clip(D, abs(l1 - l2)*1.05, (l1 + l2)*.992)
    if D > r:  # no llega: el talón cede en vez de estirar el hueso
        K[1:] = H[1:] + v/D*r
        q = (K - B)[1:]
        q = q/np.hypot(*q)*m
        K[1:] = K[1:]*.5 + (B[1:] + q)*.5
        v = (K - H)[1:]
        D = np.hypot(*v)
        r = min(D, (l1 + l2)*.999)
    c = np.arccos(np.clip((l1*l1 + r*r - l2*l2)/(2*l1*r), -1, 1))
    b = np.arctan2(v[1], v[0]) + bend*c
    E = H.copy()
    E[1:] += l1*np.array([np.cos(b), np.sin(b)])
    E[0] = H[0] + (knee[0] - hip[0])
    rot = lambda new, old: R(0, ang(new) - ang(old))
    K[0] = E[0] + (ank[0] - knee[0])
    B[0] = x
    Q = np.eye(4)
    if dx:
        Q = M(R(1, -np.degrees(np.arctan2(dx, h))), H, H)
    mats += [Q @ M(rot(E - H, knee - hip), hip, H), Q @ M(rot(K - E, ank - knee), knee, E),
             Q @ M(rot(B - K, ball - ank), ank, K), M(R(2, yaw) @ R(0, tp), ball, (Q @ np.r_[B, 1])[:3])]


class Giro:
    """Media vuelta de cara a la cámara, u: 0..1, dando PASOS ciclos de paso.

    Va de andar hacia un lado a andar hacia el otro con el mismo escorzo.
    """
    PASOS = 2
    TOTAL = -2*(90 - np.degrees(np.arctan2(.34, 1)))

    def __init__(self, u):
        self.u = u
        self.e = np.sin(np.pi*u**.85)  # cuánto se curva: primero, y al final nada
        self.anda = 1 - .8*np.sin(np.pi*u)

    @classmethod
    def cuerpo(cls, u):
        """Dónde está el cuerpo: gira y se aparta un poco para no echarse encima."""
        u = np.clip(u, 0, 1)
        s = u**3*(u*(6*u - 15) + 10)
        lejos = .30*np.sin(np.pi*s)
        return M(R(2, cls.TOTAL*s), (0, 0, 0), np.array([1, .34, 0])/np.hypot(1, .34)*lejos), cls.TOTAL*s

    @classmethod
    def apoyo(cls, x, y, n, off, d):
        """La pisada número n de una pata: punto del suelo y hacia dónde mira."""
        G, a = cls.cuerpo((n + d/2 + off)/cls.PASOS)
        return (G @ [x, y, 0, 1])[:3], a

    def pie(self, x, y, ph, d):
        n, off = np.floor(ph), self.u*self.PASOS - ph
        p, a = self.apoyo(x, y, n, off, d)
        q = ph - n
        if q > d:
            v = (q - d)/(1 - d)
            v = v*v*(3 - 2*v)
            p2, a2 = self.apoyo(x, y, n + 1, off, d)
            p, a = p + (p2 - p)*v, a + (a2 - a)*v
        G, th = self.cuerpo(self.u)
        k = (np.linalg.inv(G) @ np.r_[p, 1])[:2]
        w = min(1, self.u/.1, (1 - self.u)/.1)  # empalma con el paso normal
        w = w*w*(3 - 2*w)
        return x + (k[0] - x)*w, y + (k[1] - y)*w, (a - th)*w


def pose(name, t, walk=1., call=0., breath=0., giro=None):
    """Matrices de cada hueso, en el orden de bones(). t: fase del paso (0..1)."""
    a = A[name]
    g = dict(a["gait"])
    g["planta"] = name == "rata"
    g["suelo"] = {k: min(a[k][s][-2][2] for s in (1, -1)) for k in ("fore", "hind")}
    s = [np.array(p, float) for p in a["spine"]]
    T = 2*np.pi*t
    k = g["sway"]
    # patas: secuencia lateral de cuadrúpedo (trasera izq., delantera izq., trasera der., delantera der.)
    PH = {("hind", 1): t, ("fore", 1): t - .25, ("hind", -1): t - .5, ("fore", -1): t - .75}
    bob = g["bob"]
    root = M(R(2, 2.2*k*np.sin(T)) @ R(1, 1.6*k*np.sin(T + .6)), s[0], s[0] + [.004*np.sin(T), 0, bob*np.sin(2*T + .8) - .004])
    out = [root]
    rel = [
        R(2, -2.0*k*np.sin(T)) @ R(0, .7*np.sin(2*T)),
        R(2, -1.8*k*np.sin(T + .5)) @ R(0, -.9*np.sin(2*T + .5) - call*2 + breath),
        R(2, -1.2*k*np.sin(T + .9)) @ R(0, -.5*np.sin(2*T) - call*2),
    ]
    up = {"tigre": (-9, -11), "lobo": (-34, -40), "rata": (-12, -16)}[name]
    nod = 1.6*np.sin(2*T + 1.3)
    rel.append(R(2, 1.4*k*np.sin(T + .9)) @ R(0, nod + call*up[0]))
    rel.append(R(2, 1.6*k*np.sin(T + 1.1)) @ R(0, -nod*.9 + call*up[1]))
    P = root
    if giro:  # la cabeza va por delante y el lomo la sigue
        for i, v in enumerate((3, 5, 7, 9, 9)):
            rel[i] = R(2, -v*giro.e) @ rel[i]
    for i, r in enumerate(rel):
        P = P @ M(r, s[i + 1], s[i + 1])
        out.append(P)
    head = out[5]
    mouth = {"tigre": 25, "lobo": 11, "rata": 6}[name]
    out.append(head @ M(R(0, call*mouth), a["jaw"][0], a["jaw"][0]))
    P = root
    n = len(a["tail"]) - 1
    for i in range(n):
        q = np.array(a["tail"][i], float)
        P = P @ M(R(2, 5*np.sin(T - .55*i)*(.5 + i*.28)) @ R(0, (0 if name == "rata" else 2.2)*np.sin(2*T - .6*i)) @ R(2, 0 if not giro else -5*giro.e), q, q)
        out.append(P)
    for sd in (1, -1):
        J = a["fore"][sd]
        ph = PH[("fore", sd)]
        cy, L = g["fore"]
        # la escápula acompaña a la pata: es el bulto que sube y baja en la cruz
        reach = np.cos(2*np.pi*(ph - .02))
        rest = np.clip((cy - J[4][1])/(L/2), -1, 1)
        sc = out[3] @ M(R(0, -7*(reach - rest)*np.sign(1)), J[0], np.array(J[0]) + [0, 0, .012*np.cos(2*np.pi*(ph - .33))])
        out.append(sc)
        leg(J[1:], out, sc, "fore", g, ph, walk, giro)
        leg(a["hind"][sd], out, root, "hind", g, PH[("hind", sd)], walk, giro)
    return np.array(out)


def gesto(name, u):
    """Del último paso a la llamada final: ruge, aúlla u olfatea. u: 0..1."""
    e = u*u*(3 - 2*u)
    a = min(1, u*1.7)
    return pose(name, 0., walk=1 - a*a*(3 - 2*a), call=e)


def vuelta(name, u):
    """La media vuelta entera, ya colocada en el mundo. u: 0..1."""
    return Giro.cuerpo(u)[0] @ pose(name, u*Giro.PASOS, giro=Giro(u))


def regreso(name, t):
    """El paso normal, de vuelta hacia el otro lado."""
    return Giro.cuerpo(1)[0] @ pose(name, t)


def fotograma(name, f):
    """p12/32: paso; g5/12: gesto; v3/28: media vuelta; r12/32: paso de regreso."""
    i, m = map(int, f[1:].split("/"))
    if f[0] == "p":
        return pose(name, i/m)
    if f[0] == "r":
        return regreso(name, i/m)
    if f[0] == "v":  # sin repetir el primer ni el último instante, que son p0 y r0
        return vuelta(name, (i + 1)/(m + 1))
    return gesto(name, i/(m - 1))
