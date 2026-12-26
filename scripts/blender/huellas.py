"""python huellas.py   ->  lib/beast-steps.json
Dónde pisa cada pata, calculado con el mismo esqueleto y la misma cámara que
pintan al animal. Todo en anchos de imagen: x desde la izquierda, y desde abajo."""
import json
import os

import numpy as np

import bestias
from pieles import PIEL

N = 256
out = {}
for name in ("tigre", "lobo", "rata"):
    look, wide, ratio = PIEL[name]["vista"]
    a, g = bestias.A[name], bestias.A[name]["gait"]
    d = np.array([-1, -.34, .07])
    d /= np.linalg.norm(d)
    right = np.cross(-d, [0, 0, 1])
    right /= np.linalg.norm(right)
    up = np.cross(right, -d)
    eye = np.array(look) + d * 7

    def proj(p):
        q = np.asarray(p, float) - eye
        k = 7 / wide / (q @ -d)
        return np.array([.5 + q @ right * k, ratio / 2 + q @ up * k])

    names = [b[0] for b in bestias.bones(name)]
    LEGS = (("hind", "garra", 0), ("fore", "dedos", .25), ("hind", "garra", .5), ("fore", "dedos", .75))

    def sole(kind, off):
        J = a[kind][1 if off < .5 else -1]
        return (np.array(J[-2]) + J[-1]) / 2

    def walk(pose):
        """Pisadas del paso normal: x al posarse (en promedio) e y de cada pata, y zancada."""
        poses = [pose(name, i / N) for i in range(N)]
        paws, speed = [], []
        for kind, bone, off in LEGS:
            b = names.index(f"{bone}.{'i' if off < .5 else 'd'}")
            # centro de la planta, sobre z = 0, mientras el pie está apoyado
            track = []
            for i in range(N):
                ph = (i / N - off) % 1
                if ph < g["duty"] * .8:
                    w = (poses[i][b] @ np.r_[sole(kind, off), 1])[:3]
                    track.append((ph, *proj([w[0], w[1], 0])))
            t = np.array(sorted(track))
            v, x0 = np.polyfit(t[:, 0], t[:, 1], 1)
            speed.append(v)
            paws.append(dict(kind=kind, off=off, x=x0, y=round(float(t[:, 2].mean()), 4)))
        m = float(np.mean(speed))
        # con la zancada media, el punto que mejor casa a mitad del apoyo
        for p, v in zip(paws, speed):
            p["x"] = round(float(p["x"] + (v - m) * g["duty"] / 2), 4)
        return paws, abs(m)

    ida, stride = walk(bestias.pose)
    vuelta, s2 = walk(bestias.regreso)
    # pisadas durante la media vuelta: cuándo se posa y se levanta el pie, dónde y hacia dónde
    C, turn = bestias.Giro.PASOS, []
    for kind, bone, off in LEGS:
        cy = g[kind][0]
        x = a[kind][1 if off < .5 else -1][-2][0]
        toe = sole(kind, off)[1] - a[kind][1 if off < .5 else -1][-2][1]
        for n in range(-2, C + 1):
            t0, t1 = (n + off) / C, (n + g["duty"] + off) / C
            if t1 <= 0 or t0 >= 1:
                continue
            p, th = bestias.Giro.apoyo(x, cy + toe, n, off, g["duty"])
            q = proj([p[0], p[1], 0])
            turn.append(dict(kind=kind, down=round(t0, 4), up=round(t1, 4), x=round(float(q[0]), 4), y=round(float(q[1]), 4),
                             rot=round(float(180 * th / bestias.Giro.TOTAL), 1)))
    ground = proj([0, 0, 0])
    out[name] = dict(stride=round(stride, 4), duty=g["duty"], ground=round(float(ground[1]), 4), paws=ida, back=vuelta, turn=turn)
    print(name, "zancada", round(stride, 4), "de vuelta", round(s2, 4), "suelo", out[name]["ground"], "pisadas al girar", len(turn))
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
json.dump(out, open(os.path.join(root, "lib", "beast-steps.json"), "w"), indent=2)
