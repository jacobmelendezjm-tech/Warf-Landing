"""Prepara la foto del tigre para components/landing/tiger-photo.tsx.

Uso: python -I scripts/tiger-cut.py recorte.png alfa.png
  recorte.png  foto de Pexels 5107270, x 34-78 % e y 45-86 %
  alfa.png     máscara del animal (modelo isnet-general-use de rembg)

Deja en public/tigre/ la foto recortada entera (foto.webp) y un atlas con las
piezas que se mueven por separado (piezas.webp). Todo mirando a la derecha.
"""
import os, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "tigre")
photo = Image.open(sys.argv[1]).convert("RGB")
matte = Image.open(sys.argv[2]).convert("L")
W, H = photo.size

# Se come un poco el borde: fuera el halo gris del asfalto.
a = np.asarray(matte.filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255
matte = Image.fromarray((np.clip((a - 0.5) / 0.42, 0, 1) * 255).astype("uint8"))
# El color del borde se rellena desde dentro del animal.
rgb = np.asarray(photo, np.float32)
solid = (np.asarray(matte.filter(ImageFilter.MinFilter(7)), np.float32) / 255)[..., None]


def blur(x, r):
    for axis in (0, 1):
        for _ in range(2):
            pad = [(0, 0)] * x.ndim
            pad[axis] = (r + 1, r)
            c = np.cumsum(np.pad(x, pad), axis=axis, dtype=np.float64)
            n = c.shape[axis]
            x = (c.take(range(2 * r + 1, n), axis) - c.take(range(0, n - 2 * r - 1), axis)) / (2 * r + 1)
    return x


fill, got = rgb * solid, solid.copy()
for r in (3, 8, 16):
    near, weight = blur(rgb * solid, r), blur(solid, r)
    use = weight > 0.02
    fill = np.where(use, fill + near / np.maximum(weight, 1e-3) * (1 - got), fill)
    got = np.where(use, 1, got)
photo = Image.fromarray(np.clip(fill, 0, 255).astype("uint8"))


def piece(poly, feather=3):
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).polygon(poly, fill=255)
    m = ImageChops.multiply(m.filter(ImageFilter.GaussianBlur(feather)), matte)
    out = photo.copy()
    out.putalpha(m)
    return out


body = piece([(0, 0), (1330, 0), (1300, 190), (1262, 232), (1250, 300), (1246, 380), (1205, 480),
              (1172, 548), (1156, 600), (1166, 690), (1222, 800), (1222, 1100), (0, 1100)])
# La otra mano asoma detrás: fuera.
sliver = Image.new("L", (W, H), 255)
ImageDraw.Draw(sliver).polygon([(645, 690), (610, 795), (592, 890), (579, 960), (574, 1050), (665, 1060), (665, 690)], fill=0)
body.putalpha(ImageChops.multiply(body.getchannel("A"), sliver.filter(ImageFilter.GaussianBlur(2))))
tail = piece([(1225, 150), (1245, 245), (1296, 330), (1322, 430), (1338, 560), (1352, 700), (1364, 800),
              (1385, 890), (1425, 934), (1482, 922), (1480, 865), (1422, 872), (1408, 740), (1400, 600),
              (1396, 450), (1400, 360), (1350, 200), (1290, 140)])
hind = piece([(1010, 300), (950, 480), (940, 640), (995, 745), (1070, 835), (1050, 940), (950, 940),
              (950, 1040), (1130, 1040), (1225, 820), (1166, 700), (1156, 590), (1200, 480), (1240, 330),
              (1130, 260)], 6)
fore = piece([(500, 340), (640, 340), (655, 560), (636, 690), (606, 790), (590, 890), (577, 960), (572, 1045),
              (370, 1070), (370, 950), (470, 940), (480, 800), (456, 660), (450, 560), (490, 440)], 8)

flip = lambda im: im.transpose(Image.FLIP_LEFT_RIGHT)
whole = photo.copy()
whole.putalpha(matte)
flip(whole.crop((30, 50, 1590, 1066))).resize((1170, 762), Image.LANCZOS).save(
    os.path.join(OUT, "foto.webp"), quality=82, method=6)

# Atlas de 1720 x 1910: cuerpo arriba; cola y patas de fondo, abajo.
atlas = Image.new("RGBA", (1720, 1910))
atlas.paste(flip(body.crop((0, 0, 1720, 1080))), (0, 0))
for im, box, at in ((tail, (1200, 130, 1500, 960), (0, 1080)),
                    (hind, (940, 240, 1240, 1050), (320, 1080)),
                    (fore, (360, 330, 670, 1080), (640, 1080))):
    atlas.paste(flip(im.crop(box)), at)
atlas.save(os.path.join(OUT, "piezas.webp"), quality=80, method=6)
