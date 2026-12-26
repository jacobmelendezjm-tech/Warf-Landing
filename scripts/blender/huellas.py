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
    poses = [bestias.pose(name, i / N) for i in range(N)]
    paws, speed = [], []
    for kind, bone, off in (("hind", "garra", 0), ("fore", "dedos", .25), ("hind", "garra", .5), ("fore", "dedos", .75)):
        side = 1 if off < .5 else -1
        J = a[kind][side]
        mid = (np.array(J[-2]) + J[-1]) / 2
        b = names.index(f"{bone}.{'i' if side > 0 else 'd'}")
        # centro de la planta, sobre z = 0, mientras el pie está apoyado
        track = []
        for i in range(N):
            ph = (i / N - off) % 1
            if ph < g["duty"] * .8:
                w = (poses[i][b] @ np.r_[mid, 1])[:3]
                track.append((ph, *proj([w[0], w[1], 0])))
        t = np.array(sorted(track))
        v, x0 = np.polyfit(t[:, 0], t[:, 1], 1)
        speed.append(-v)
        paws.append(dict(kind=kind, off=off, x=x0, y=t[:, 2].mean()))
        print(name, kind, side, "x0 %.4f zancada %.4f y %.4f..%.4f resid %.5f" % (x0, -v, t[0, 2], t[-1, 2], np.abs(t[:, 1] - x0 - v * t[:, 0]).max()))
    stride = float(np.mean(speed))
    # con la zancada media, el punto que mejor casa a mitad del apoyo
    for p, v in zip(paws, speed):
        p["x"] = round(float(p["x"] + (stride - v) * g["duty"] / 2), 4)
        p["y"] = round(float(p["y"]), 4)
    ground = proj([0, 0, 0])
    out[name] = dict(stride=round(stride, 4), duty=g["duty"], ground=round(float(ground[1]), 4), paws=paws)
    print(name, out[name]["stride"], out[name]["ground"])
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
json.dump(out, open(os.path.join(root, "lib", "beast-steps.json"), "w"), indent=2)
