/**
 * Esqueleto del lobo y del tigre: cuadrúpedos que andan sobre los dedos, con
 * tres huesos por pata. Función pura: sirve para la primera pintura en el
 * servidor, para cada fotograma y para scripts/beast-sprites.mjs.
 *
 * Unidades: las del viewBox del dibujo. El animal mira a la derecha.
 */

export type WalkState = {
  /** Ciclos de paso acumulados (distancia / zancada). */
  phase: number
  /** 0 = quieto, 1 = a buen paso. */
  pace: number
  /** Segundos: respiración, cola y mirada. */
  time: number
  /** 0..1: el gesto final (aullido o rugido). */
  call: number
}

export type Box = [x: number, y: number, w: number, h: number]
type Point = [number, number]

export const GROUND = 520
const DUTY = 0.64 // parte del ciclo con la pata apoyada
const PAW = 16 // altura de la articulación del pie sobre el suelo

export const LEG_NAMES = ["hindNear", "foreNear", "hindFar", "foreFar"] as const
export type LegName = (typeof LEG_NAMES)[number]
export const LEG_PARTS = ["upper", "lower", "meta", "paw"] as const

/** Marco de cada pieza de pata; el origen es su articulación. */
export const LEG_BOXES: Record<string, Box> = {
  thigh: [-80, -90, 220, 180],
  shank: [-45, -50, 185, 100],
  hock: [-35, -36, 145, 72],
  arm: [-80, -80, 200, 160],
  forearm: [-45, -48, 195, 96],
  wrist: [-32, -34, 112, 68],
  paw: [-40, -34, 110, 60],
}
/** Marco de cada pieza del tronco, en coordenadas del dibujo. */
export const BOXES: Record<"body" | "neck" | "head" | "jaw", Box> = {
  body: [200, 140, 480, 270],
  neck: [500, 70, 270, 310],
  head: [600, 40, 260, 280],
  jaw: [690, 140, 170, 120],
}

type Spec = {
  stride: number
  hip: Point
  shoulder: Point
  neck: Point
  head: Point
  jaw: Point
  /** Grados que giran cuello, cabeza y mandíbula en el gesto final. */
  call: { neck: number; head: number; jaw: number }
  /** Cabeceo al andar, en grados. */
  nod: number
  tail: { at: Point; angle: number; curl: number; n: number; step: number }
}

export const BEASTS = {
  lobo: {
    stride: 290,
    hip: [306, 262],
    shoulder: [574, 268],
    neck: [592, 250],
    head: [680, 160],
    jaw: [742, 180],
    call: { neck: -20, head: -36, jaw: 15 },
    nod: 1.6,
    tail: { at: [252, 226], angle: 2.05, curl: 0.09, n: 4, step: 50 },
  },
  tigre: {
    stride: 300,
    hip: [306, 268],
    shoulder: [574, 274],
    neck: [592, 256],
    head: [672, 190],
    jaw: [736, 214],
    call: { neck: -9, head: -15, jaw: 33 },
    nod: 2.2,
    tail: { at: [250, 238], angle: 2.25, curl: 0.17, n: 9, step: 35 },
  },
} satisfies Record<string, Spec>
export type BeastName = keyof typeof BEASTS

/** Marco de cada tramo de cola; el origen es su base. */
export const tailBox = (name: BeastName): Box =>
  name === "lobo"
    ? [-40, -50, BEASTS.lobo.tail.step + 90, 100]
    : [-24, -26, BEASTS.tigre.tail.step + 48, 52]

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (t: number) => t * t * (3 - 2 * t)
const place = (x: number, y: number, r: number) =>
  `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${((r * 180) / Math.PI).toFixed(2)})`

const LEGS = {
  hind: { upper: 102, lower: 106, meta: 78, rest: -4, bend: 1 },
  fore: { upper: 86, lower: 116, meta: 46, rest: 10, bend: -1 },
}

function leg(
  spec: Spec,
  name: LegName,
  phase: number,
  pace: number,
  bob: number
) {
  const hind = name.startsWith("hind")
  const far = name.endsWith("Far")
  const L = hind ? LEGS.hind : LEGS.fore
  const joint = hind ? spec.hip : spec.shoulder
  // Paso lateral: cada mano pisa un cuarto de ciclo después de su pie.
  const offset = (hind ? 0 : 0.75) + (far ? 0.5 : 0)
  const p = (((phase + offset) % 1) + 1) % 1
  const sweep = spec.stride * DUTY
  const jx = joint[0] + (far ? 20 : 0)
  const jy = joint[1] + bob
  let x = jx + L.rest
  let y = GROUND - PAW - (far ? 7 : 0)
  // lean: inclinación del metatarso (positivo = articulación hacia atrás).
  let lean: number
  let tilt = 0
  const [start, end, fold] = hind ? [0.6, 0.06, 1.05] : [0.22, -0.34, -1]
  if (p < DUTY) {
    const u = p / DUTY
    x += sweep * (0.5 - u)
    lean = mix(start, end, smooth(u))
    const off = Math.max(0, (u - 0.82) / 0.18)
    tilt = off * 0.5 * pace
    y -= off * 7 * pace
  } else {
    const s = (p - DUTY) / (1 - DUTY)
    const lift = Math.sin(s * Math.PI)
    x += sweep * (smooth(s) - 0.5)
    y -= (6 + 34 * pace) * lift + 7 * pace * (1 - s)
    lean = mix(end, start, smooth(s)) + (fold - (start + end) / 2) * lift * pace
    tilt = (0.5 * (1 - s) + (hind ? 0.5 : 0.95) * lift * (1 - s * 0.6)) * pace
  }
  // Corvejón o muñeca: de ahí hacia arriba, dos huesos por cinemática inversa.
  const hx = x - Math.sin(lean) * L.meta
  const hy = y - Math.cos(lean) * L.meta
  const dx = hx - jx
  const dy = hy - jy
  const d = Math.min(Math.hypot(dx, dy), L.upper + L.lower - 0.5)
  const cos = (L.upper ** 2 + d * d - L.lower ** 2) / (2 * L.upper * d)
  const a1 =
    Math.atan2(dy, dx) - L.bend * Math.acos(Math.max(-1, Math.min(1, cos)))
  const kx = jx + Math.cos(a1) * L.upper
  const ky = jy + Math.sin(a1) * L.upper
  return {
    upper: place(jx, jy, a1),
    lower: place(kx, ky, Math.atan2(hy - ky, hx - kx)),
    meta: place(hx, hy, Math.atan2(y - hy, x - hx)),
    paw: place(x, y, tilt),
  }
}

function tail({ tail: t }: Spec, s: WalkState, bob: number) {
  const out: string[] = []
  let [x, y] = t.at
  y += bob
  let a = t.angle
  for (let i = 0; i < t.n; i++) {
    const k = i / t.n
    out.push(place(x, y, a))
    x += Math.cos(a) * t.step
    y += Math.sin(a) * t.step
    a +=
      t.curl * (0.35 + k * 1.5) +
      (Math.sin(s.time * 1.4 - k * 3) * 0.5 +
        Math.sin(s.phase * Math.PI * 2 - k * 3) * 0.6 * s.pace) *
        (0.5 / t.n)
  }
  return out
}

export function poseBeast(name: BeastName, s: WalkState) {
  const spec: Spec = BEASTS[name]
  const { phase, pace, time, call } = s
  const step = phase * Math.PI * 4
  const bob = Math.sin(step) * 3 * pace + Math.sin(time * 1.7) * 1.1
  const look = Math.sin(time * 0.6) * 2 * (1 - pace) * (1 - call)
  // El gesto final tiembla un poco: hay aire saliendo.
  const shiver = Math.sin(time * 23) * 0.35 * call
  const turn = (deg: number, [x, y]: Point) =>
    `rotate(${deg.toFixed(2)} ${x} ${y})`
  return {
    body: `translate(0 ${bob.toFixed(2)}) ${turn(Math.sin(step + 1) * 0.5 * pace, [440, 260])}`,
    neck: `translate(0 ${(bob * 1.1).toFixed(2)}) ${turn(spec.call.neck * call + Math.sin(step + 2) * spec.nod * pace, spec.neck)}`,
    head: turn(
      spec.call.head * call +
        look +
        shiver -
        Math.sin(step + 2) * spec.nod * 0.5 * pace,
      spec.head
    ),
    jaw: turn(spec.call.jaw * call + shiver * 2, spec.jaw),
    tail: tail(spec, s, bob),
    legs: Object.fromEntries(
      LEG_NAMES.map((n) => [n, leg(spec, n, phase, pace, bob)])
    ) as Record<LegName, ReturnType<typeof leg>>,
  }
}
