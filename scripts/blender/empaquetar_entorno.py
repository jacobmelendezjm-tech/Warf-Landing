"""python empaquetar_entorno.py <láminas> <sombras>
Pasa a la web lo que pintan entorno.py y sombras.py:
public/<animal>/lugar/<hora>-{fondo,frente}[-m].avif y public/<animal>/sombra.webp."""
import os
import sys

import numpy as np
from PIL import Image

lam, som = sys.argv[1:3]
# etalonaje final: (gamma, saturación, r, g, b)
TONO = {"tigre-dia": (1, 1.28, 1.10, 1.07, .98), "rata-noche": (.72, 1.15, 1, 1, .98)}
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public")
for f in sorted(os.listdir(lam)):
    if not f.endswith(".png"):
        continue
    name, hora, capa = f[:-4].split("-")
    im = Image.open(os.path.join(lam, f)).convert("RGBA")
    if f"{name}-{hora}" in TONO:
        gam, sat, *rgb = TONO[f"{name}-{hora}"]
        a = np.asarray(im).astype(float)
        a[..., :3] = 255 * (a[..., :3] / 255) ** gam
        l = a[..., :3] @ [.3, .59, .11]
        a[..., :3] = (l[..., None] + (a[..., :3] - l[..., None]) * sat) * rgb
        im = Image.fromarray(np.clip(a, 0, 255).astype("u1"))
    os.makedirs(os.path.join(root, name, "lugar"), exist_ok=True)
    kb = []
    for w, suf in ((im.width, ""), (1800, "-m")):
        p = os.path.join(root, name, "lugar", f"{hora}-{capa}{suf}.avif")
        s = im if w == im.width else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        s.save(p, quality=56, speed=4)
        kb.append(os.path.getsize(p) >> 10)
    if capa == "fondo":  # color de la bruma en el horizonte: el --sky de globals.css
        a = np.asarray(im)
        y = round(im.height * (1.3 - .5) / 1.6)
        b = a[y - 60:y][a[y - 60:y, :, 3] > 250][:, :3]
        print("   bruma #%02x%02x%02x" % tuple(np.median(b, 0).astype(int)))
    print(name, hora, capa, "KB", kb)
SEQ = [f"{k}{i:02d}" for k, n in (("p", 32), ("g", 12), ("v", 28), ("r", 32)) for i in range(n)]
for name in ("tigre", "lobo", "rata"):
    A = [np.asarray(Image.open(os.path.join(som, f"{name}-{s}.png")).convert("RGBA"))[:, :, 3].astype(float) for s in SEQ]
    h, w = A[0].shape
    # los bordes se apagan: ni cortes ni manchas del fotograma vecino
    q = lambda n, m: np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / m, 0, 1)
    fade = q(h, 10)[:, None] * q(w, 40)[None]
    sheet = np.zeros((h * 26, w * 4), "u1")
    for i, a in enumerate(A):
        y, x = i // 4 * h, i % 4 * w
        # la luz del cielo oscurece todo el recuadro un poco: fuera
        sheet[y:y + h, x:x + w] = np.clip((a - 10) * 255 / 245, 0, 255) * fade
    out = np.zeros((*sheet.shape, 4), "u1")
    out[..., 3] = sheet
    p = os.path.join(root, name, "sombra.webp")
    Image.fromarray(out).save(p, quality=60, alpha_quality=80, method=6)
    print(name, "sombra KB", os.path.getsize(p) >> 10)
