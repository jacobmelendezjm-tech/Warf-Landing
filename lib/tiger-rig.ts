/**
 * Esqueleto del tigre: una foto real repartida en una malla que se dobla por
 * las articulaciones, como la piel sobre los huesos. Todo son funciones
 * puras; quien pinta es components/landing/tiger-photo.tsx.
 *
 * Unidades: píxeles de la foto (public/tigre/piezas.webp), mirando a la
 * derecha. Las piezas salen de scripts/tiger-cut.py.
 */
import type { WalkState } from "@/components/landing/walk-scene"

type Point = [number, number]
/** Matriz afín: x' = a·x + c·y + e, y' = b·x + d·y + f. */
type Matrix = [number, number, number, number, number, number]

export const VIEW = [130, 50, 1560, 1016] as const
export const ATLAS = [1720, 1910] as const
/** Distancia que cubre un ciclo de paso. */
export const STRIDE = 640
const DUTY = 0.64 // parte del ciclo con la pata apoyada
const CELL = 14

const NECK: Point = [1290, 340]
const HEAD: Point = [1430, 270]
const LIP = 380 // altura de la boca
const TAIL: Point[] = [
  [450, 215],
  [390, 340],
  [355, 480],
  [345, 620],
  [335, 740],
  [315, 840],
  [275, 905],
]
// Articulaciones en la foto: cadera/hombro, rodilla/codo, corvejón/muñeca,
// base de los dedos y punta.
const LEGS = {
  hind: {
    joints: [
      [610, 290],
      [710, 590],
      [560, 800],
      [660, 975],
      [745, 995],
    ] as Point[],
    bend: 1,
    offset: 0,
    lean: [0.6, 0.12, 1.0],
    slide: 0.1,
    lift: 62,
  },
  fore: {
    joints: [
      [1185, 330],
      [1120, 590],
      [1180, 870],
      [1200, 985],
      [1320, 1020],
    ] as Point[],
    bend: -1,
    offset: 0.75,
    lean: [0.2, -0.3, -1.0],
    slide: 0.32, // el omóplato se desliza bajo la piel
    lift: 72,
  },
}
type LegKind = keyof typeof LEGS

// --- Huesos: índice de cada uno en la lista de matrices ---------------
const BODY = 0
const NECKB = 1
const HEADB = 2
const LEG_AT: Record<LegKind, [near: number, far: number]> = {
  hind: [3, 11],
  fore: [7, 15],
}
const TAIL_AT = 19

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (t: number) => {
  const k = clamp(t)
  return k * k * (3 - 2 * k)
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** Gira `rot` alrededor de `from` y lo lleva a `to`. */
const move = (from: Point, to: Point, rot: number): Matrix => {
  const c = Math.cos(rot)
  const s = Math.sin(rot)
  return [
    c,
    s,
    -s,
    c,
    to[0] - c * from[0] + s * from[1],
    to[1] - s * from[0] - c * from[1],
  ]
}
const mul = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
]
const apply = (m: Matrix, [x, y]: Point): Point => [
  m[0] * x + m[2] * y + m[4],
  m[1] * x + m[3] * y + m[5],
]
const angle = (a: Point, b: Point) => Math.atan2(b[1] - a[1], b[0] - a[0])
const dist = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1])

// --- Pose -------------------------------------------------------------
function poseLeg(kind: LegKind, far: boolean, s: WalkState, body: Matrix) {
  const L = LEGS[kind]
  const [hip, knee, hock, ball] = L.joints
  const upper = dist(hip, knee)
  const lower = dist(knee, hock)
  const meta = dist(hock, ball)
  // Paso lateral: cada mano pisa un cuarto de ciclo después de su pie.
  const p = (((s.phase + L.offset + (far ? 0.5 : 0)) % 1) + 1) % 1
  const sweep = STRIDE * DUTY
  const [start, end, fold] = L.lean
  const under = kind === "hind" ? -20 : -6
  let x: number
  let y = ball[1]
  let lean: number
  let tilt = 0
  if (p < DUTY) {
    const u = p / DUTY
    x = sweep * (0.5 - u)
    lean = mix(start, end, smooth(u))
    const off = smooth((u - 0.8) / 0.2)
    tilt = off * 0.5 * s.pace
    y -= off * 16 * s.pace
  } else {
    const k = (p - DUTY) / (1 - DUTY)
    const up = Math.sin(k * Math.PI)
    x = sweep * (smooth(k) - 0.5)
    y -= (10 + L.lift * s.pace) * up + 16 * s.pace * (1 - k)
    lean =
      mix(end, start, smooth(k)) + (fold - (start + end) / 2) * up * s.pace
    tilt = (0.5 * (1 - k) + (kind === "hind" ? 0.5 : 0.9) * up * (1 - k * 0.6)) * s.pace
  }
  const foot: Point = [ball[0] + under + x, y]
  const h: Point = [
    foot[0] - Math.sin(lean) * meta,
    foot[1] - Math.cos(lean) * meta,
  ]
  // El hombro acompaña a la pata, y cede si no llega: el pie nunca patina.
  let top = apply(body, [hip[0] + x * L.slide, hip[1]])
  const reach = upper + lower - 3
  const d0 = dist(top, h)
  if (d0 > reach) {
    const k = (d0 - reach) / d0
    top = [top[0] + (h[0] - top[0]) * k, top[1] + (h[1] - top[1]) * k]
  }
  const d = Math.min(d0, reach)
  const cos = (upper * upper + d * d - lower * lower) / (2 * upper * d)
  const a = angle(top, h) - L.bend * Math.acos(clamp(cos, -1, 1))
  const k: Point = [top[0] + Math.cos(a) * upper, top[1] + Math.sin(a) * upper]
  return [
    move(hip, top, a - angle(hip, knee)),
    move(knee, k, angle(k, h) - angle(knee, hock)),
    move(hock, h, angle(h, foot) - angle(hock, ball)),
    move(ball, foot, tilt),
  ]
}

/** Matrices de todos los huesos, en el orden de los índices de arriba. */
export function poseTiger(s: WalkState): Matrix[] {
  const step = s.phase * Math.PI * 4
  const bob = 7 + Math.sin(step) * 5 * s.pace + Math.sin(s.time * 1.7) * 2
  const pitch = Math.sin(step + 1) * 0.006 * s.pace
  const body = move([900, 300], [900, 300 + bob], pitch)
  const look = Math.sin(s.time * 0.6) * 0.025 * (1 - s.pace) * (1 - s.call)
  const shiver = Math.sin(s.time * 24) * 0.006 * s.call
  const nod = Math.sin(step + 2) * 0.022 * s.pace
  // Andando lleva la cabeza baja; al rugir la adelanta.
  const neck = mul(
    body,
    move(NECK, NECK, 0.1 * (1 - s.call) - 0.08 * s.call + nod)
  )
  const head = mul(
    neck,
    move(HEAD, HEAD, -0.07 * (1 - s.call) - 0.05 * s.call - nod * 0.7 + look + shiver)
  )
  const out: Matrix[] = [body, neck, head]
  out.push(...poseLeg("hind", false, s, body))
  out.push(...poseLeg("fore", false, s, body))
  // Las del otro lado van algo más adelante y más al fondo.
  const back: Matrix = [1, 0, 0, 1, 34, -22]
  out.push(...poseLeg("hind", true, s, body).map((m) => mul(back, m)))
  out.push(...poseLeg("fore", true, s, body).map((m) => mul(back, m)))
  let at = apply(body, TAIL[0])
  let bend = 0
  for (let i = 0; i < TAIL.length - 1; i++) {
    const k = i / (TAIL.length - 2)
    bend +=
      0.035 +
      (Math.sin(s.time * 1.3 - k * 2.6) * 0.05 +
        Math.sin(s.phase * Math.PI * 2 - k * 2.4) * 0.05 * s.pace) *
        (0.4 + k)
    const m = move(TAIL[i], at, bend)
    out.push(m)
    at = apply(m, TAIL[i + 1])
  }
  return out
}

// --- Malla ------------------------------------------------------------
/** Distancia de un punto a un segmento. */
function toSegment([x, y]: Point, a: Point, b: Point) {
  const vx = b[0] - a[0]
  const vy = b[1] - a[1]
  const t = clamp(
    ((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy)
  )
  return Math.hypot(x - a[0] - vx * t, y - a[1] - vy * t)
}
function chain(p: Point, joints: Point[], first: number, sharp = 2) {
  const w = joints.slice(1).map((b, i) => {
    const d = toSegment(p, joints[i], b)
    return (d * d + 150) ** -sharp
  })
  const sum = w.reduce((a, b) => a + b)
  return w.map((v, i) => [first + i, v / sum] as [number, number])
}

type Bones = [bone: number, weight: number][]
/** Cuánto tira cada hueso de un punto del cuerpo. */
function bodyBones(p: Point): Bones {
  const [x, y] = p
  // Muslo y brazo nacen del tronco poco a poco; el vientre los sigue algo.
  // Por debajo del vientre ya es todo pata.
  const free = smooth((y - 640) / 70)
  const hind =
    smooth((y - 270) / 330) *
    mix(smooth((910 - x) / 190), x < 925 ? 1 : 0, free)
  const fore =
    smooth((y - 290) / 340) *
    mix(
      smooth((x - 940) / 170) * smooth((1430 - x) / 170),
      x < 925 ? 0 : 1,
      free
    )
  const head = smooth((x - 1330) / 90) * smooth((640 - y) / 170)
  const neck =
    smooth((x - 1160) / 220) * smooth((700 - y) / 300) * (1 - head)
  const out: Bones = []
  const add = (w: number, list: Bones) =>
    list.forEach(([b, v]) => out.push([b, v * w]))
  let left = 1
  add(head, [[HEADB, 1]])
  left -= head
  add(left * hind, chain(p, LEGS.hind.joints, LEG_AT.hind[0]))
  left *= 1 - hind
  add(left * fore, chain(p, LEGS.fore.joints, LEG_AT.fore[0]))
  left *= 1 - fore
  const n = Math.min(left, neck)
  add(n, [[NECKB, 1]])
  add(left - n, [[BODY, 1]])
  return out
}

/** Piezas, de atrás a delante: hueco en el atlas y sitio en la foto. */
const PARTS: {
  atlas: [number, number, number, number]
  at: Point
  light: (p: Point) => number
  bones: (p: Point) => Bones
}[] = [
  {
    atlas: [320, 1080, 300, 810],
    at: [480, 240],
    light: () => 0.42,
    bones: (p) => chain(p, LEGS.hind.joints, LEG_AT.hind[1]),
  },
  {
    atlas: [640, 1080, 310, 750],
    at: [1050, 330],
    light: () => 0.42,
    bones: (p) => chain(p, LEGS.fore.joints, LEG_AT.fore[1]),
  },
  {
    atlas: [0, 1080, 300, 830],
    at: [220, 130],
    light: () => 0.9,
    bones: (p) => chain(p, TAIL, TAIL_AT),
  },
  {
    atlas: [0, 0, 1720, 1080],
    at: [0, 0],
    // La luz viene de arriba: vientre y patas, en penumbra.
    light: ([, y]) => mix(1.04, 0.78, smooth((y - 260) / 640)),
    bones: bodyBones,
  },
]

export type TigerMesh = {
  /** Por vértice: x, y, u, v, luz. */
  vertices: Float32Array
  index: Uint16Array
  /** Actualiza x, y de cada vértice según la pose. */
  bend: (s: WalkState) => void
}

/** `solid(x, y)`: si hay algo de tigre cerca de ese punto del atlas. */
export function buildMesh(
  solid: (x: number, y: number) => boolean
): TigerMesh {
  const rest: number[] = []
  const data: number[] = []
  const index: number[] = []
  const boneAt: number[] = [0]
  const bones: number[] = []
  const weights: number[] = []
  for (const part of PARTS) {
    const [ax, ay, w, h] = part.atlas
    const cols = Math.ceil(w / CELL)
    const rows = Math.ceil(h / CELL)
    const ids = new Map<number, number>()
    const vertex = (c: number, r: number) => {
      const key = r * (cols + 1) + c
      const seen = ids.get(key)
      if (seen !== undefined) return seen
      const dx = (c / cols) * w
      const dy = (r / rows) * h
      const p: Point = [part.at[0] + dx, part.at[1] + dy]
      const id = rest.length / 2
      ids.set(key, id)
      rest.push(...p)
      data.push(
        ...p,
        (ax + dx) / ATLAS[0],
        (ay + dy) / ATLAS[1],
        part.light(p)
      )
      for (const [b, v] of part.bones(p)) {
        if (v < 0.004) continue
        bones.push(b)
        weights.push(v)
      }
      boneAt.push(bones.length)
      return id
    }
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        if (!solid(ax + ((c + 0.5) / cols) * w, ay + ((r + 0.5) / rows) * h))
          continue
        const a = vertex(c, r)
        const b = vertex(c + 1, r)
        const d = vertex(c, r + 1)
        const e = vertex(c + 1, r + 1)
        index.push(a, b, d, b, e, d)
      }
  }
  const vertices = new Float32Array(data)
  // Boca: cuánto baja la mandíbula inferior en cada vértice.
  const jaw = rest.map((_, i) => {
    if (i % 2) return 0
    const x = rest[i]
    const y = rest[i + 1]
    return (
      smooth((y - LIP) / 62) *
      smooth((x - 1405) / 45) *
      smooth((1590 - x) / 45) *
      smooth((560 - y) / 90)
    )
  })
  return {
    vertices,
    index: new Uint16Array(index),
    bend(s) {
      const pose = poseTiger(s)
      const open = mix(-40, 20, s.call) + Math.sin(s.time * 24) * 1.5 * s.call
      for (let i = 0; i < rest.length / 2; i++) {
        const x = rest[i * 2]
        const y = rest[i * 2 + 1] + jaw[i * 2] * open
        let px = 0
        let py = 0
        let sum = 0
        for (let j = boneAt[i]; j < boneAt[i + 1]; j++) {
          const m = pose[bones[j]]
          const w = weights[j]
          px += (m[0] * x + m[2] * y + m[4]) * w
          py += (m[1] * x + m[3] * y + m[5]) * w
          sum += w
        }
        vertices[i * 5] = px / sum
        vertices[i * 5 + 1] = py / sum
      }
    },
  }
}
