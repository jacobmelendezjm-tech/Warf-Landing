"""python empaquetar.py <carpeta de render> [animal...]
Pasa los PNG de render.py a la web: recorta el aire de cada fotograma y guarda
public/<animal>/<ancho>/NN.avif, dos imágenes quietas y lib/beast-frames.json."""
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor

from PIL import Image

src, *names = sys.argv[1:]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
meta = os.path.join(root, "lib", "beast-frames.json")
info = json.load(open(meta)) if os.path.exists(meta) else {}
SEQ = [f"{k}{i:02d}" for k, n in (("p", 32), ("g", 12), ("v", 28), ("r", 32)) for i in range(n)]
for name in names or ["tigre", "lobo", "rata"]:
    # sin todos los fotogramas en <carpeta>, se conservan los ya publicados del principio
    first = 0 if os.path.exists(os.path.join(src, f"{name}-p00.png")) else 44
    full = [Image.open(os.path.join(src, f"{name}-{s}.png")) for s in SEQ[first:]]
    W, H = full[0].size
    full = list(ThreadPoolExecutor(8).map(lambda im: im.convert("RGBA"), full))
    box = []
    for im in full:
        b = im.getchannel("A").point(lambda a: 255 if a > 6 else 0).getbbox()
        # múltiplos de 18: enteros exactos en los dos tamaños (1440 y 800)
        box.append([b[0] // 18 * 18, b[1] // 18 * 18, min(W, -(-b[2] // 18) * 18), min(H, -(-b[3] // 18) * 18)])
    floor = max(im.getchannel("A").point(lambda a: 255 if a > 128 else 0).getbbox()[3] for im in full[:32])
    for w in (W, 800):
        d = os.path.join(root, "public", name, str(w))
        os.makedirs(d, exist_ok=True)

        def save(i):
            c = full[i].crop(box[i])
            c = c.resize((max(1, round(c.width * w / W)), max(1, round(c.height * w / W))), Image.LANCZOS) if w != W else c
            c.save(os.path.join(d, f"{first + i:02d}.avif"), quality=58, speed=4)
        with ThreadPoolExecutor(6) as x:
            list(x.map(save, range(len(full))))
    for i, f in ((0, "foto"), (43, "llamada")) if not first else ():
        full[i].save(os.path.join(root, "public", name, f + ".webp"), quality=88, method=6)
    old = info.get(name, {})
    info[name] = dict(width=W, height=H, sole=old["sole"] if first else round((H - floor) / W, 4),
                      boxes=(old["boxes"][:44] if first else []) + [[round(v / W, 5) for v in b] for b in box])
    kb = [sum(os.path.getsize(os.path.join(root, "public", name, str(w), f)) for f in os.listdir(os.path.join(root, "public", name, str(w)))) >> 10 for w in (W, 800)]
    print(name, W, H, "suela", info[name]["sole"], "KB", kb)
json.dump(info, open(meta, "w"))
