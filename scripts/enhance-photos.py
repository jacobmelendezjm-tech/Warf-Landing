"""Fotos de la guía a alta definición: assets/guia/ -> public/photos/.

La guía las trae pequeñas y ampliadas a la fuerza: primero se reducen a su
detalle real y después se reconstruyen con Real-ESRGAN x4 (licencia BSD-3).

Uso: python scripts/enhance-photos.py modelo_x4.onnx
Necesita numpy, pillow y onnxruntime (con GPU: onnxruntime-directml).
"""
import os, sys
import numpy as np
import onnxruntime as ort
from PIL import Image

net = ort.InferenceSession(sys.argv[1], providers=["DmlExecutionProvider", "CPUExecutionProvider"])
info = net.get_inputs()[0]
TILE = info.shape[2] if isinstance(info.shape[2], int) else 192
PAD = 16


def enlarge(im):
    """x4 por azulejos solapados, para que no se noten las juntas."""
    x = np.asarray(im.convert("RGB"), np.float32) / 255
    h, w = x.shape[:2]
    step = TILE - 2 * PAD
    ph, pw = -(-h // step) * step, -(-w // step) * step
    x = np.pad(x, ((PAD, ph - h + PAD), (PAD, pw - w + PAD), (0, 0)), "reflect")
    out = np.zeros((ph * 4, pw * 4, 3), np.float32)
    for r in range(0, ph, step):
        for c in range(0, pw, step):
            t = x[r:r + TILE, c:c + TILE].transpose(2, 0, 1)[None]
            y = net.run(None, {info.name: t})[0][0].transpose(1, 2, 0)
            k = PAD * 4
            out[r * 4:(r + step) * 4, c * 4:(c + step) * 4] = y[k:k + step * 4, k:k + step * 4]
    return Image.fromarray((out[:h * 4, :w * 4].clip(0, 1) * 255).round().astype("uint8"))


if __name__ == "__main__":
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
    # nombre: (reducción previa, ancho final)
    for name, (pre, width) in {
        "rata": (0.6, 2000), "lobo": (0.6, 2400), "ciervo": (0.75, 2130),
        "comunidad": (0.6, 2400), "pancarta": (0.9, 1600), "parche": (0.9, 1600),
    }.items():
        src = Image.open(os.path.join(root, "assets", "guia", name + ".webp")).convert("RGB")
        small = src.resize((round(src.width * pre), round(src.height * pre)), Image.LANCZOS)
        hd = enlarge(small)
        hd = hd.resize((width, round(width * src.height / src.width)), Image.LANCZOS)
        hd.save(os.path.join(root, "public", "photos", name + ".webp"), quality=88, method=6)
        print(name, src.size, "->", hd.size)
