// Dibuja las piezas de la rata andante (components/landing/rat-walk.tsx) en el
// estilo de grabado del logotipo: silueta oscura con miles de pelos trazados.
// Uso: node scripts/rat-sprites.mjs  →  public/rat/*.webp
// Todas las piezas comparten el sistema de coordenadas del componente.
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "rat")
const SCALE = 1.8

let seed = 7
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 4294967296
}

/** Contorno cerrado suave (Catmull-Rom) a partir de unos pocos puntos. */
function smooth(pts, n = 14) {
  const r = []
  const L = pts.length
  for (let i = 0; i < L; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => pts[(i + k + L) % L])
    for (let s = 0; s < n; s++) {
      const t = s / n
      const f = (k) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)
      r.push([f(0), f(1)])
    }
  }
  return r
}
const inside = (p, x, y) => {
  let c = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (
      p[i][1] > y !== p[j][1] > y &&
      x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]
    )
      c = !c
  return c
}
const bbox = (p) => {
  const xs = p.map((q) => q[0])
  const ys = p.map((q) => q[1])
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
}
const dOf = (p) =>
  "M" + p.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L") + "Z"
const wave = (x, y) =>
  Math.sin(x * 0.045 + y * 0.02) * 0.5 +
  Math.sin(x * 0.021 - y * 0.06 + 2) * 0.5 +
  Math.sin(x * 0.11 + y * 0.09) * 0.3

/**
 * Forma con pelo. dir(x,y) = ángulo del pelo; light(x,y) = 0..1.
 * El pelo claro se concentra donde da la luz, por mechones, como en el logo.
 */
function fur(poly, { n, len, dir, light, base = "#131313", edge = true }) {
  const [x0, y0, x1, y1] = bbox(poly)
  let s = `<path d="${dOf(poly)}" fill="${base}"/>`
  const hair = (x, y, l, a, w, col, o) => {
    const bend = a + (rnd() - 0.5) * 0.7
    const mx = x + Math.cos(a) * l * 0.5
    const my = y + Math.sin(a) * l * 0.5
    const ex = mx + Math.cos(bend) * l * 0.5
    const ey = my + Math.sin(bend) * l * 0.5
    s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="${col}" stroke-width="${w.toFixed(2)}" stroke-opacity="${o.toFixed(2)}"/>`
  }
  // Silueta erizada: el borde nunca es una línea limpia.
  if (edge)
    for (let k = 0; k < poly.length; k++)
      for (let r = 0; r < 4; r++) {
        const [x, y] = poly[k]
        const a = dir(x, y) + (rnd() - 0.5) * 0.7
        const li = light(x, y)
        hair(x, y, len * (0.5 + rnd() * 0.7), a, 0.8 + rnd() * 0.7,
          rnd() < 0.25 + li * 0.75 ? "#e9e6e2" : "#4a4744", 0.55 + rnd() * 0.4)
      }
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0)
    const y = y0 + rnd() * (y1 - y0)
    if (!inside(poly, x, y)) continue
    const li = Math.max(0, Math.min(1, light(x, y) + wave(x, y) * 0.24))
    const a = dir(x, y) + (rnd() - 0.5) * 0.5 + wave(y, x) * 0.2
    const bright = rnd() < li
    hair(x, y, len * (0.45 + rnd() * 0.8), a, 0.5 + rnd() * 0.8,
      bright ? "#f5f2ee" : rnd() < 0.5 ? "#050505" : "#575350",
      bright ? 0.35 + li * 0.6 : 0.6)
  }
  return s
}

async function save(name, [x, y, w, h], body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * SCALE}" height="${h * SCALE}" viewBox="${x} ${y} ${w} ${h}" fill="none" stroke-linecap="round">${body}</svg>`
  const info = await sharp(Buffer.from(svg), { unlimited: true })
    .webp({ quality: 82, alphaQuality: 90 })
    .toFile(join(out, `${name}.webp`))
  console.log(name, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`)
}

/* ── Cuerpo ───────────────────────────────────────────── */
const bodyPoly = smooth([
  [214, 300], [222, 250], [256, 204], [318, 168], [396, 150], [474, 152],
  [544, 158], [604, 158], [646, 192], [644, 246], [604, 296], [510, 320],
  [404, 330], [300, 334], [236, 326],
])
await save("body", [190, 120, 480, 230],
  fur(bodyPoly, {
    n: 9000, len: 21,
    dir: (x, y) => Math.PI - 0.45 + ((x - 420) / 420) * 0.5 - ((y - 240) / 180) * 1.0,
    light: (x, y) => {
      const back = 150 + Math.pow((x - 460) / 250, 2) * 95
      const rim = Math.max(0, 1 - Math.abs(y - back) / 62)
      const haunch = Math.exp(-(((x - 300) / 62) ** 2 + ((y - 236) / 40) ** 2))
      const shoulder = Math.exp(-(((x - 580) / 46) ** 2 + ((y - 218) / 46) ** 2))
      return 0.06 + rim * 0.62 + haunch * 0.3 + shoulder * 0.4 - Math.max(0, (y - 285) / 90)
    },
  })
)

/* ── Cabeza ───────────────────────────────────────────── */
const headPoly = smooth([
  [560, 168], [596, 128], [640, 108], [688, 108], [736, 124], [778, 143],
  [797, 155], [793, 168], [766, 176], [724, 184], [694, 206], [652, 230],
  [604, 232], [568, 206],
])
const earPoly = smooth([
  [604, 140], [578, 112], [574, 76], [594, 52], [622, 54], [642, 80], [640, 116], [626, 138],
])
const earIn = smooth([
  [608, 130], [590, 108], [586, 80], [600, 64], [618, 68], [630, 88], [628, 112], [620, 128],
])
const farEar = smooth([
  [640, 118], [630, 90], [640, 62], [660, 58], [674, 78], [670, 106], [660, 118],
])
const smallEar = {
  n: 900, len: 6, base: "#6d625e", edge: false,
  dir: (x, y) => Math.atan2(y - 100, x - 608), light: () => 0.45,
}
let head = fur(farEar, { ...smallEar, base: "#3b3533", light: () => 0.16 })
head += `<path d="${dOf(farEar)}" stroke="#8b827d" stroke-width="1.6"/>`
head += fur(headPoly, {
  n: 6500, len: 13, base: "#1b1a19",
  dir: (x, y) => Math.PI + 0.25 + ((y - 160) / 90) * -0.9,
  light: (x, y) => {
    const top = 108 + Math.max(0, x - 690) * 0.4
    const rim = Math.max(0, 1 - Math.abs(y - top) / 44)
    const cheek = Math.exp(-(((x - 690) / 44) ** 2 + ((y - 172) / 24) ** 2))
    const muzzle = Math.exp(-(((x - 762) / 32) ** 2 + ((y - 150) / 20) ** 2))
    return 0.2 + rim * 0.55 + cheek * 0.4 + muzzle * 0.6 - Math.max(0, (625 - x) / 90)
  },
})
head += fur(earPoly, smallEar)
head += fur(earIn, { ...smallEar, base: "#8d6a66", light: () => 0.12 })
head += `<path d="${dOf(earPoly)}" stroke="#efeae5" stroke-width="2.2" stroke-opacity=".9"/>`
head += `<path d="M600 124C592 108 592 88 602 76M610 120C606 104 608 92 614 84" stroke="#3a2927" stroke-width="2.4" stroke-opacity=".55"/>`
// Ojo vivo: negro, con párpado claro y dos brillos.
head += `<ellipse cx="712" cy="139" rx="15" ry="12" fill="#0a0a0a" stroke="#d9d4ce" stroke-width="1.8" transform="rotate(14 712 139)"/><circle cx="713" cy="139" r="8.6" fill="#000"/><circle cx="716.5" cy="135" r="3.1" fill="#fff"/><circle cx="709" cy="143" r="1.4" fill="#fff" fill-opacity=".6"/>`
// Nariz, comisura y raíces de los bigotes.
head += `<path d="M784 144C796 145 803 153 800 161C795 167 786 164 782 157Z" fill="#c98d88" stroke="#2b1f1d" stroke-width="1.6"/><path d="M790 152C794 153 796 156 795 159" stroke="#2b1f1d" stroke-width="2.4"/>`
head += `<path d="M792 167C770 178 742 180 716 190" stroke="#050505" stroke-width="2.6"/>`
for (let i = 0; i < 12; i++)
  head += `<circle cx="${752 + (i % 4) * 8}" cy="${152 + Math.floor(i / 4) * 6}" r="1.3" fill="#0a0a0a"/>`
await save("head", [545, 36, 275, 206], head)

/* ── Mandíbula (detrás de la cabeza) ──────────────────── */
const jawPoly = smooth([
  [664, 186], [716, 178], [768, 168], [780, 174], [770, 186], [730, 200], [688, 218], [660, 214],
])
await save("jaw", [640, 140, 160, 94],
  `<path d="M676 184L772 162L776 176L700 204Z" fill="#6b1717"/>` +
  fur(jawPoly, {
    n: 1500, len: 10, base: "#1a1918", dir: () => Math.PI - 0.35,
    light: (x, y) => 0.32 + (y > 192 ? -0.15 : 0.2),
  }) +
  `<path d="M764 170L767 154L772 169Z" fill="#f2ead2" stroke="#2b2620"/>`
)

/* ── Patas: cada hueso va de (0,0) a lo largo de +x ───── */
const limb = (pts, n, li, base = "#151515") =>
  fur(smooth(pts), {
    n, len: 11, base, dir: (x, y) => 0.25 + y * 0.012,
    light: (x, y) => li + (y < 0 ? 0.26 : -0.08),
  })
await save("thigh", [-44, -46, 134, 92],
  limb([[-34, -14], [-14, -36], [22, -36], [56, -20], [74, -4], [70, 13], [40, 24], [0, 34], [-30, 20]], 2600, 0.24))
await save("shank", [-20, -22, 96, 44],
  limb([[-10, -11], [18, -13], [50, -8], [62, 0], [50, 8], [18, 13], [-9, 11]], 900, 0.34))
await save("arm", [-30, -30, 104, 60],
  limb([[-20, -10], [-2, -23], [30, -17], [58, -9], [62, 5], [40, 15], [4, 21], [-18, 12]], 1300, 0.34))
await save("forearm", [-18, -18, 96, 36],
  limb([[-9, -9], [20, -10], [54, -6], [64, 0], [54, 6], [20, 10], [-9, 9]], 700, 0.5))

/** Pie o mano: piel rosada con dedos y uñas. Origen = tobillo. */
function paw(length) {
  const L = length
  let s = `<path d="M-7 -7C8 -12 ${L * 0.6} -5 ${L * 0.72} 2C${L * 0.72} 10 ${L * 0.4} 12 0 11C-10 9 -12 -2 -7 -7Z" fill="#b48a83" stroke="#2a1e1c" stroke-width="1.6"/>`
  for (const [y, k] of [[1, 1.0], [5, 1.08], [9, 0.96]]) {
    const x = L * k
    s += `<path d="M${L * 0.56} ${y - 1}Q${L * 0.8} ${y - 6} ${x} ${y + 1}" stroke="#2a1e1c" stroke-width="7.4"/><path d="M${L * 0.56} ${y - 1}Q${L * 0.8} ${y - 6} ${x} ${y + 1}" stroke="#c79b93" stroke-width="4.8"/><path d="M${x} ${y + 1}l7 3" stroke="#f3eee6" stroke-width="2.2"/>`
  }
  for (let i = 0; i < 26; i++) {
    const x = rnd() * L * 0.62
    s += `<path d="M${x} ${-5 + rnd() * 11}l${5 + rnd() * 5} 1" stroke="${rnd() < 0.5 ? "#f1e6df" : "#6d4d48"}" stroke-width=".9" stroke-opacity=".6"/>`
  }
  return s
}
await save("foot", [-16, -18, 92, 36], paw(56))
await save("hand", [-16, -18, 72, 36], paw(36))
