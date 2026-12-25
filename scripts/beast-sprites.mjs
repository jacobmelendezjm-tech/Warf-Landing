// Dibuja las piezas del lobo y del tigre andantes (components/landing/beast-walk.tsx)
// pelo a pelo, en la línea de la rata.
// Uso: node scripts/beast-sprites.mjs [lobo|tigre]  →  public/{lobo,tigre}/*.webp
// Los marcos de cada pieza salen de lib/beast-rig.ts (Node ≥ 22.18 lee TypeScript).
import { mkdirSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

import { BEASTS, BOXES, LEG_BOXES, tailBox } from "../lib/beast-rig.ts"

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "public")
const SCALE = 1.5

let seed = 7
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 4294967296
}
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const blob = (x, y, cx, cy, rx, ry) =>
  Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2))
const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * clamp(t))
const css = (c) => `rgb(${c.map((v) => Math.round(clamp(v, 0, 255))).join(" ")})`

/** Contorno cerrado suave (Catmull-Rom) a partir de unos pocos puntos. */
function smooth(pts, n = 12) {
  const r = []
  const L = pts.length
  for (let i = 0; i < L; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => pts[(i + k + L) % L])
    for (let s = 0; s < n; s++) {
      const t = s / n
      const f = (k) =>
        0.5 *
        (2 * b[k] + (c[k] - a[k]) * t +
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
    if (p[i][1] > y !== p[j][1] > y &&
      x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0])
      c = !c
  return c
}
const dOf = (p) => "M" + p.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L") + "Z"
const wave = (x, y) =>
  Math.sin(x * 0.045 + y * 0.02) * 0.5 + Math.sin(x * 0.021 - y * 0.06 + 2) * 0.5 +
  Math.sin(x * 0.11 + y * 0.09) * 0.3

/** Rayas: curvas [x0,y0, cx,cy, x1,y1, grosor], afiladas en las puntas. */
const stripes = (list) => {
  const dots = list.flatMap(([x0, y0, cx, cy, x1, y1, w]) =>
    Array.from({ length: 25 }, (_, i) => {
      const t = i / 24
      const u = 1 - t
      return [
        u * u * x0 + 2 * u * t * cx + t * t * x1,
        u * u * y0 + 2 * u * t * cy + t * t * y1,
        w * Math.pow(Math.sin(Math.PI * (0.12 + t * 0.86)), 0.8),
      ]
    })
  )
  return (x, y) => dots.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 < r * r)
}

/**
 * Forma con pelo. color(x,y) = [r,g,b]; light(x,y) = 0..1; dir = ángulo del
 * pelo; mark(x,y) = true donde cae una raya.
 */
function fur(poly, { density = 0.13, len, dir, color, light, mark, edge = 3, contrast = 1 }) {
  const xs = poly.map((q) => q[0])
  const ys = poly.map((q) => q[1])
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const tone = (x, y) => {
    if (mark?.(x, y)) return mixc([13, 11, 10], [58, 46, 38], rnd() * light(x, y) * 0.8)
    const li = clamp(light(x, y) + wave(x, y) * 0.1)
    const jitter = (rnd() - 0.5) * 0.62 * contrast
    return color(x, y).map((v) => v * clamp(0.2 + li * 0.9 + jitter, 0.06, 1.3))
  }
  const hair = (x, y, l, a, w, o) => {
    const c = css(tone(x, y))
    const b = a + (rnd() - 0.5) * 0.6
    const mx = x + Math.cos(a) * l * 0.5
    const my = y + Math.sin(a) * l * 0.5
    return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${(mx + Math.cos(b) * l * 0.5).toFixed(1)} ${(my + Math.sin(b) * l * 0.5).toFixed(1)}" stroke="${c}" stroke-width="${w.toFixed(2)}" stroke-opacity="${o.toFixed(2)}"/>`
  }
  const mid = color((x0 + x1) / 2, (y0 + y1) / 2).map((v) => v * 0.34)
  let s = `<path d="${dOf(poly)}" fill="${css(mid)}"/>`
  for (const [x, y] of poly)
    for (let r = 0; r < edge; r++)
      s += hair(x, y, len * (0.5 + rnd() * 0.6), dir(x, y) + (rnd() - 0.5) * 0.7, 1 + rnd(), 0.85)
  // Dos manos: base ancha que cubre y pelo fino encima.
  const area = (x1 - x0) * (y1 - y0)
  for (const [k, w, o] of [[0.5, 2.6, 0.9], [1, 1.1, 0.85]])
    for (let i = 0; i < area * density * k; i++) {
      const x = x0 + rnd() * (x1 - x0)
      const y = y0 + rnd() * (y1 - y0)
      if (!inside(poly, x, y)) continue
      s += hair(x, y, len * (0.45 + rnd() * 0.7), dir(x, y) + (rnd() - 0.5) * 0.45 + wave(y, x) * 0.16,
        w * (0.6 + rnd() * 0.6), o)
    }
  return s
}

async function save(beast, name, [x, y, w, h], body, far = false) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * SCALE}" height="${h * SCALE}" viewBox="${x} ${y} ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
  const png = await sharp(Buffer.from(svg), { unlimited: true }).png().toBuffer()
  const dir = join(root, beast)
  mkdirSync(dir, { recursive: true })
  const write = (img, file) =>
    img.webp({ quality: 74, alphaQuality: 80, effort: 6 }).toFile(join(dir, `${file}.webp`))
  const infos = [await write(sharp(png), name)]
  // Las patas del lado lejano son las mismas, en sombra.
  if (far) infos.push(await write(sharp(png).modulate({ brightness: 0.42, saturation: 0.8 }), `${name}-far`))
  return infos.reduce((a, i) => a + i.size, 0)
}

/** Perfil de una pata a lo largo de +x: engorda el contorno con k. */
const limb = (pts, k) => smooth(pts.map(([x, y]) => [x, y * k]))
const LIMBS = {
  thigh: [[-50, -18], [-34, -50], [14, -58], [60, -40], [98, -19], [112, -2], [98, 17], [55, 33], [5, 46], [-38, 34]],
  shank: [[-16, -15], [10, -23], [48, -15], [92, -10], [114, 0], [98, 10], [48, 14], [8, 21], [-14, 14]],
  hock: [[-13, -9], [8, -11], [42, -8], [76, -9], [86, 0], [76, 9], [42, 8], [6, 12], [-14, 10]],
  arm: [[-46, -26], [-22, -44], [28, -40], [70, -25], [98, -7], [92, 15], [50, 30], [0, 42], [-38, 28]],
  forearm: [[-19, -15], [8, -22], [56, -14], [106, -10], [124, 0], [110, 10], [56, 12], [8, 18], [-17, 14]],
  wrist: [[-12, -10], [18, -10], [42, -10], [54, 0], [42, 10], [18, 10], [-12, 10]],
}
/** Volumen de cilindro: centro iluminado, bordes en sombra. */
const round = (half, li) => (x, y) => li + 0.3 * (1 - (y / half) ** 2) - (y > 0 ? 0.1 : 0)

function pawArt(k, color, claw) {
  const P = smooth([[-10, -6], [2, -11], [18, -11], [31, -4], [36, 7], [31, 16], [11, 16], [-7, 16], [-12, 6]]
    .map(([x, y]) => [x * k, y < 0 ? y * k : y]))
  let s = fur(P, { len: 8, density: 0.22, dir: () => 0.35, color, light: (x, y) => 0.62 - y * 0.02 })
  for (const x of [14, 23])
    s += `<path d="M${x * k} 0Q${(x + 7) * k} 6 ${(x + 4) * k} 15" stroke="#0d0c0b" stroke-width="2.2" stroke-opacity=".8"/>`
  for (const x of [20, 29, 35])
    s += `<path d="M${x * k} 11q5 1 6 5" stroke="${claw}" stroke-width="2.6"/>`
  return s
}

/** Cola: cápsulas encadenadas; prof(t) = medio grosor. */
const tailSeg = (t0, t1, step, prof) => {
  const a = prof(t0)
  const b = prof(t1)
  return smooth([[-a * 0.5, 0], [0, -a], [step / 2, -(a + b) / 2], [step, -b], [step + b * 0.6, 0],
    [step, b], [step / 2, (a + b) / 2], [0, a]])
}
const eye = (x, y, r, tilt, iris) =>
  `<g transform="rotate(${tilt} ${x} ${y})"><path d="M${x - r * 2} ${y + 1}Q${x - r * 0.4} ${y - r * 1.5} ${x + r * 1.9} ${y + 2}Q${x} ${y + r * 1.4} ${x - r * 2} ${y + 1}Z" fill="#0a0908" stroke="#0a0908" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${r}" fill="${iris}"/><circle cx="${x + 0.8}" cy="${y}" r="${r * 0.48}" fill="#050505"/><path d="M${x - r * 2} ${y + 0.5}Q${x - r * 0.3} ${y - r * 1.5} ${x + r * 1.9} ${y + 2}Q${x} ${y - r * 0.75} ${x - r * 2} ${y + 0.5}Z" fill="#0a0908" stroke="#0a0908" stroke-width="3"/><circle cx="${x + r * 0.4}" cy="${y - r * 0.1}" r="${r * 0.24}" fill="#fff"/></g>`
const tooth = (x, y, w, h) =>
  `<path d="M${x - w} ${y}Q${x} ${y + h * 0.5} ${x + w * 0.2} ${y + h}Q${x + w * 0.9} ${y + h * 0.5} ${x + w} ${y}Z" fill="#f4ecd6" stroke="#3b3024" stroke-width="1"/>`
const bodyDir = (x, y) => Math.PI - 0.32 - ((y - 250) / 200) * 0.7

/* ── Lobo ─────────────────────────────────────────────── */
async function lobo() {
  const B = "lobo"
  const DARK = [62, 60, 62]
  const MID = [158, 148, 138]
  const PALE = [246, 240, 230]
  const jobs = []
  const add = (...a) => jobs.push(save(B, ...a))

  add("body", BOXES.body, fur(smooth([
    [236, 262], [246, 220], [288, 195], [360, 192], [440, 194], [520, 182], [582, 180], [630, 214],
    [646, 272], [626, 334], [574, 366], [504, 362], [430, 338], [362, 316], [310, 326], [262, 322], [240, 296],
  ]), {
    len: 25, dir: bodyDir,
    color: (x, y) => mixc(mixc(DARK, MID, (y - 205) / 65), PALE, (y - 288) / 60),
    light: (x, y) => 0.42 + 0.3 * blob(x, y, 440, 205, 260, 34) + 0.2 * blob(x, y, 480, 270, 90, 40)
      - 0.24 * clamp((y - 310) / 60),
  }))
  add("neck", BOXES.neck, fur(smooth([
    [540, 196], [592, 168], [640, 122], [688, 104], [726, 132], [736, 190], [708, 262], [668, 330],
    [606, 352], [556, 322], [530, 258],
  ]), {
    len: 34, dir: (x, y) => Math.PI - 0.75 - ((y - 190) / 200) * 0.6 + ((x - 620) / 200) * -0.4,
    color: (x, y) => {
      const nape = 196 - (x - 545) * 0.55
      return mixc(mixc(DARK, MID, (y - nape - 4) / 44), PALE, ((x - 590) * 0.55 + (y - 215) * 0.6 - 26) / 62)
    },
    light: (x, y) => 0.52 + 0.22 * blob(x, y, 650, 140, 70, 40) + 0.16 * blob(x, y, 545, 270, 50, 60) + 0.2 * blob(x, y, 690, 230, 50, 70)
      - 0.2 * clamp((y - 300) / 60),
  }))

  const far = fur(smooth([[712, 122], [706, 96], [720, 64], [737, 84], [744, 112], [736, 126]]), {
    len: 9, dir: () => -1.4, color: () => DARK, light: () => 0.34 })
  const ear = smooth([[668, 134], [663, 102], [676, 62], [699, 82], [716, 110], [713, 130], [692, 142]])
  const earIn = smooth([[684, 128], [677, 104], [681, 82], [697, 98], [705, 118], [698, 130]])
  let head = far + fur(smooth([
    [648, 176], [656, 134], [690, 114], [728, 112], [756, 126], [784, 136], [816, 141], [840, 148],
    [843, 166], [830, 180], [792, 188], [762, 196], [742, 214], [704, 238], [668, 226],
  ]), {
    len: 14, density: 0.2,
    dir: (x, y) => Math.PI + 0.12 - ((y - 160) / 70) * 0.9,
    color: (x, y) => {
      const line = 150 + (x - 700) * 0.12
      return mixc(mixc(DARK, MID, (y - line + 40) / 26), PALE, (y - line) / 20)
    },
    light: (x, y) => 0.5 + 0.3 * blob(x, y, 740, 116, 50, 14) + 0.25 * blob(x, y, 712, 196, 40, 28)
      + 0.14 * blob(x, y, 800, 170, 40, 14) - 0.34 * blob(x, y, 752, 146, 20, 10),
  })
  head += fur(ear, { len: 11, density: 0.24, dir: (x) => -1.5 + (x - 690) * 0.012, color: () => MID, light: (x) => 0.42 + (700 - x) * 0.004 })
  head += fur(earIn, { len: 14, dir: () => -1.2, color: () => [196, 178, 164], light: () => 0.42, edge: 1 })
  head += eye(757, 142, 6.2, 16, "#e0a02c")
  head += `<path d="M824 146C838 143 851 149 850 159C847 167 836 168 829 163Z" fill="#141212" stroke="#000" stroke-width="1.4"/><path d="M832 149q9-1 13 4" stroke="#8a8583" stroke-width="2" stroke-opacity=".8"/><path d="M842 158q-4 1-5 4" stroke="#000" stroke-width="2.4"/>`
  head += `<path d="M838 170C816 181 786 182 756 188" stroke="#0a0908" stroke-width="3.2"/>`
  head += tooth(818, 176, 3.4, 11)
  for (let i = 0; i < 9; i++)
    head += `<circle cx="${800 + (i % 3) * 8}" cy="${160 + Math.floor(i / 3) * 5}" r="1.2" fill="#1a1715"/>`
  add("head", BOXES.head, head)
  add("jaw", BOXES.jaw,
    `<path d="M740 176L826 166L826 182L750 200Z" fill="#5e1414"/><path d="M752 186Q790 174 822 178L818 186L756 196Z" fill="#a8453f"/>` +
    fur(smooth([[728, 184], [770, 188], [810, 180], [828, 180], [826, 191], [796, 200], [758, 212], [728, 214]]), {
      len: 10, density: 0.24, dir: () => Math.PI - 0.3, color: () => PALE, light: (x, y) => 0.72 - (y - 184) * 0.012 }) +
    `<g transform="rotate(180 812 183)">${tooth(808, 182, 3, 10)}</g>`)

  const legColor = (x) => mixc(MID, PALE, x / 90)
  for (const [n, li, len, col] of [["thigh", 0.42, 20, (x, y) => mixc(mixc(DARK, MID, 0.75), PALE, (x + y) / 170)],
    ["arm", 0.44, 20, (x) => mixc(mixc(DARK, MID, 0.8), PALE, x / 120)],
    ["shank", 0.44, 13, legColor], ["forearm", 0.5, 11, (x) => mixc(MID, PALE, 0.3 + x / 90)],
    ["hock", 0.5, 8, () => mixc(MID, PALE, 0.7)], ["wrist", 0.52, 8, () => mixc(MID, PALE, 0.8)]]) {
    const pts = LIMBS[n]
    add(n, LEG_BOXES[n], fur(limb(pts, 1), { len, density: 0.17, dir: (x, y) => 0.1 + y * 0.004, color: col,
      light: round(Math.max(...pts.map((p) => Math.abs(p[1]))), li) }), true)
  }
  add("paw", LEG_BOXES.paw, pawArt(1, () => PALE, "#2a2624"), true)

  const { n, step } = BEASTS[B].tail
  const prof = (t) => 13 + 20 * Math.sin(Math.PI * Math.pow(t, 0.8) * 0.94)
  for (let i = 0; i < n; i++)
    add(`tail${i}`, tailBox(B), fur(tailSeg(i / n, (i + 1) / n, step, prof), {
      len: 28, density: 0.14, dir: (x, y) => y * 0.012,
      color: (x, y) => mixc(mixc(DARK, MID, (12 - y) / 40), [44, 42, 42], (i + x / step - 2.7) / 1),
      light: (x, y) => 0.5 + y * 0.006 }))
  return jobs
}

/* ── Tigre de Bengala ─────────────────────────────────── */
async function tigre() {
  const B = "tigre"
  const ORANGE = [226, 122, 34]
  const DEEP = [186, 84, 20]
  const WHITE = [246, 236, 220]
  const jobs = []
  const add = (...a) => jobs.push(save(B, ...a))

  add("body", BOXES.body, fur(smooth([
    [234, 268], [246, 226], [292, 202], [366, 204], [444, 206], [520, 192], [584, 188], [632, 220],
    [648, 280], [630, 344], [576, 376], [504, 380], [430, 370], [364, 352], [310, 340], [262, 330], [238, 302],
  ]), {
    len: 15, density: 0.2, dir: bodyDir,
    color: (x, y) => mixc(mixc(DEEP, ORANGE, (y - 200) / 40), WHITE, (y - 322 - Math.sin(x * 0.05) * 7) / 26),
    light: (x, y) => 0.5 + 0.26 * blob(x, y, 440, 222, 270, 30) + 0.16 * blob(x, y, 470, 285, 100, 40)
      - 0.26 * clamp((y - 335) / 50),
    mark: stripes([
      [262, 208, 246, 250, 268, 300, 6], [300, 200, 288, 240, 300, 276, 6], [336, 200, 318, 256, 342, 318, 7],
      [352, 202, 344, 236, 356, 262, 5], [384, 202, 366, 262, 392, 330, 7], [402, 204, 396, 236, 408, 266, 4.5],
      [430, 204, 414, 268, 438, 340, 7.5], [450, 204, 444, 240, 456, 272, 5], [478, 200, 462, 262, 486, 336, 7],
      [496, 198, 492, 232, 502, 258, 4.5], [522, 192, 508, 250, 528, 306, 6.5], [552, 190, 540, 232, 554, 276, 5.5],
      [586, 188, 578, 232, 590, 270, 5.5], [412, 372, 408, 340, 418, 308, 5], [462, 378, 458, 346, 468, 312, 5.5],
      [510, 380, 508, 350, 514, 322, 5], [362, 350, 362, 326, 370, 300, 5],
    ]),
  }))
  add("neck", BOXES.neck, fur(smooth([
    [536, 206], [590, 178], [642, 148], [692, 140], [728, 170], [732, 226], [706, 288], [664, 346],
    [604, 366], [554, 330], [528, 266],
  ]), {
    len: 19, density: 0.18, dir: (x, y) => Math.PI - 0.6 - ((y - 200) / 200) * 0.6,
    color: (x, y) => mixc(mixc(DEEP, ORANGE, (y - 160) / 40), WHITE, ((x - 560) * 0.45 + (y - 270) * 0.9 - 30) / 34),
    light: (x, y) => 0.52 + 0.22 * blob(x, y, 640, 170, 80, 34) - 0.24 * clamp((y - 310) / 60),
    mark: stripes([
      [572, 186, 562, 232, 588, 276, 6], [604, 172, 594, 222, 622, 272, 6.5], [636, 152, 626, 206, 652, 262, 6.5],
      [662, 144, 656, 188, 676, 226, 5], [640, 350, 628, 322, 640, 292, 5], [600, 362, 592, 334, 602, 306, 5],
    ]),
  }))

  const earAt = (dx, dy, li) => {
    const m = (p) => smooth(p.map(([x, y]) => [x + dx, y + dy]))
    return fur(m([[664, 146], [656, 118], [668, 96], [690, 94], [706, 110], [704, 138], [686, 150]]), {
      len: 9, density: 0.26, dir: () => -1.4, color: (x, y) => mixc([30, 26, 24], ORANGE, (y - dy - 108) / 20), light: () => li }) +
      fur(m([[676, 140], [670, 118], [680, 106], [692, 110], [698, 124], [692, 140]]), {
        len: 13, dir: () => -1.1, color: () => WHITE, light: () => li, edge: 1 })
  }
  let head = earAt(42, -20, 0.3) + fur(smooth([
    [626, 214], [632, 160], [664, 124], [708, 112], [746, 120], [774, 137], [804, 149], [826, 160],
    [832, 182], [824, 202], [800, 210], [774, 216], [758, 236], [744, 268], [700, 294], [650, 276],
  ]), {
    len: 11, density: 0.27,
    dir: (x, y) => Math.PI + 0.15 - ((y - 180) / 80) * 0.9,
    color: (x, y) => {
      const white = Math.max(blob(x, y, 808, 196, 40, 22), blob(x, y, 716, 262, 52, 34),
        blob(x, y, 750, 141, 20, 9), blob(x, y, 750, 184, 24, 11))
      return mixc(mixc(DEEP, ORANGE, (y - 130) / 26), WHITE, white * 2 - 0.45)
    },
    light: (x, y) => 0.56 + 0.26 * blob(x, y, 736, 136, 60, 14) + 0.18 * blob(x, y, 710, 214, 44, 30)
      - 0.2 * clamp((y - 240) / 40),
    mark: stripes([
      [702, 114, 716, 128, 734, 134, 4], [682, 122, 702, 142, 726, 147, 4.2], [664, 138, 688, 158, 714, 162, 4.4],
      [656, 184, 686, 180, 716, 190, 4.8], [648, 214, 680, 204, 712, 214, 5], [656, 250, 684, 230, 724, 234, 5.2],
      [686, 284, 702, 260, 736, 256, 4.6], [732, 116, 742, 124, 752, 131, 3],
      [648, 178, 650, 210, 660, 240, 4.4],
    ]),
  })
  head += earAt(-4, -14, 0.62)
  head += eye(760, 160, 7.6, 18, "#e9b233")
  head += `<path d="M773 169q9 8 11 20" stroke="#120d0a" stroke-width="3" stroke-opacity=".75"/>`
  head += `<path d="M806 149C822 147 837 154 838 166C832 175 820 174 811 166Z" fill="#d1827a" stroke="#1d1210" stroke-width="2"/><path d="M826 165q-3 4-2 11" stroke="#1d1210" stroke-width="2.6"/>`
  head += `<path d="M828 196C808 214 780 214 750 226" stroke="#0f0a08" stroke-width="3.4"/>`
  head += tooth(812, 204, 5.4, 23) + tooth(794, 211, 3, 8) + tooth(782, 214, 3, 7)
  for (let r = 0; r < 3; r++)
    head += `<path d="M${786 + r * 2} ${182 + r * 7}q15 -3 30 0" stroke="#14100e" stroke-width="1.8" stroke-dasharray="1 5"/>`
  add("head", BOXES.head, head)
  add("jaw", BOXES.jaw,
    `<path d="M730 208L816 196L818 218L744 246Z" fill="#6b1515"/><path d="M746 224Q782 207 812 212L810 224L752 240Z" fill="#c05a55"/>` +
    fur(smooth([[716, 224], [760, 226], [798, 215], [820, 211], [824, 228], [800, 244], [758, 257], [718, 258]]), {
      len: 11, density: 0.26, dir: () => Math.PI - 0.4, color: () => WHITE, light: (x, y) => 0.7 - (y - 215) * 0.01 }) +
    `<path d="M802 218Q804 207 808 197Q813 207 814 216Z" fill="#f4ecd6" stroke="#3b3024"/>`)

  // Rayas atravesadas a lo largo de cada hueso.
  const bands = (list) => stripes(list.map(([x, a, b, w]) => [x, a, x + 9, (a + b) / 2, x - 2, b, w]))
  const K = 1.28
  for (const [n, li, len, col, mark] of [
    ["thigh", 0.5, 13, (x) => mixc(DEEP, ORANGE, (x + 70) / 60), bands([[-18, -64, 10, 6], [10, -72, 14, 6.5], [36, -64, 8, 6], [60, -52, 22, 5.5], [82, -38, 10, 5], [-6, 62, 22, 5], [26, 54, 22, 5], [54, 44, 20, 4.5]])],
    ["arm", 0.52, 13, (x) => mixc(DEEP, ORANGE, (x + 70) / 60), bands([[-20, -56, -8, 5], [8, -58, -14, 5], [36, -52, -12, 5], [-8, 54, 14, 5], [24, 48, 12, 5], [58, 36, 2, 4.5]])],
    ["shank", 0.52, 10, (x, y) => mixc(ORANGE, WHITE, (y - 6) / 12), bands([[12, -32, 14, 4.8], [34, -26, 10, 4.6], [56, -22, 12, 4.4], [78, -18, 8, 4]])],
    ["forearm", 0.54, 9, (x, y) => mixc(ORANGE, WHITE, (y - 2) / 12), bands([[30, 26, 0, 4], [62, 20, -2, 3.8], [90, 16, -2, 3.4]])],
    ["hock", 0.55, 7, (x, y) => mixc(ORANGE, WHITE, (y + 2) / 10), bands([[18, 16, 0, 3.2], [40, 14, 0, 3]])],
    ["wrist", 0.58, 7, (x, y) => mixc(ORANGE, WHITE, (y + 3) / 10), null]]) {
    const pts = LIMBS[n]
    add(n, LEG_BOXES[n], fur(limb(pts, K), { len, density: 0.22, dir: (x, y) => 0.1 + y * 0.004, color: col, mark,
      light: round(K * Math.max(...pts.map((p) => Math.abs(p[1]))), li) }), true)
  }
  add("paw", LEG_BOXES.paw, pawArt(1.28, (x, y) => mixc(ORANGE, WHITE, (x + y + 8) / 24), "#2a2320"), true)

  const { n, step } = BEASTS[B].tail
  const prof = (t) => 15 - 5 * t
  for (let i = 0; i < n; i++)
    add(`tail${i}`, tailBox(B), fur(tailSeg(i / n, (i + 1) / n, step, prof), {
      len: 10, density: 0.26, dir: (x, y) => y * 0.02, edge: 2,
      color: (x, y) => mixc(ORANGE, WHITE, (3 - y) / 14 - 0.2),
      light: (x, y) => 0.55 - y * 0.012,
      mark: i === n - 1 ? () => true : (x) => x > step * 0.5 && x < step * 0.5 + 9 + i }))
  return jobs
}

const only = process.argv[2]
await Promise.all(Object.entries({ lobo, tigre }).map(async ([name, draw]) => {
  if (only && only !== name) return
  const sizes = await Promise.all(await draw())
  console.log(name, sizes.length, "piezas,", Math.round(sizes.reduce((a, b) => a + b) / 1024), "KB")
}))
