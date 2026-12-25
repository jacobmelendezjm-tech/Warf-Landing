/**
 * Esqueleto de la rata andante: dada la fase del paso y el estado de ánimo,
 * calcula dónde va cada pieza. Función pura, así que sirve igual para la
 * primera pintura en el servidor que para cada fotograma en el navegador.
 *
 * Unidades: las del viewBox del dibujo (scripts/rat-sprites.mjs).
 */

/** Distancia que recorre la rata en un ciclo completo de paso. */
export const STRIDE = 150
export const GROUND = 372

const DUTY = 0.62 // parte del ciclo con el pie apoyado
const SWEEP = STRIDE * DUTY // recorrido del pie apoyado: así no patina

export type RatState = {
  /** Ciclos de paso acumulados (distancia / STRIDE). */
  phase: number
  /** 0 = quieta, 1 = a buen paso. Regula cuánto levanta los pies. */
  pace: number
  /** Segundos: respiración, cola y olfateo. */
  time: number
  /** 0..1: alza la cabeza y abre la boca, como en el logotipo. */
  call: number
}

const deg = (r: number) => ((r * 180) / Math.PI).toFixed(2)
const place = (x: number, y: number, r: number) =>
  `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${deg(r)})`

type LegSpec = {
  joint: [number, number]
  upper: number
  lower: number
  ankle: number
  rest: number
  offset: number
  bend: 1 | -1
}

const LEGS = {
  hindNear: {
    joint: [306, 274],
    upper: 66,
    lower: 58,
    ankle: 359,
    rest: 298,
    offset: 0,
    bend: 1,
  },
  foreNear: {
    joint: [590, 262],
    upper: 56,
    lower: 60,
    ankle: 359,
    rest: 604,
    offset: 0.27,
    bend: -1,
  },
  hindFar: {
    joint: [334, 272],
    upper: 66,
    lower: 58,
    ankle: 355,
    rest: 330,
    offset: 0.5,
    bend: 1,
  },
  foreFar: {
    joint: [616, 260],
    upper: 56,
    lower: 60,
    ankle: 355,
    rest: 630,
    offset: 0.77,
    bend: -1,
  },
} satisfies Record<string, LegSpec>

export type LegName = keyof typeof LEGS

function leg(spec: LegSpec, phase: number, pace: number, bob: number) {
  const p = (((phase + spec.offset) % 1) + 1) % 1
  let x = spec.rest
  let y = spec.ankle
  let tilt = 0
  if (p < DUTY) {
    x += SWEEP * (0.5 - p / DUTY)
    // Despega el talón al final del apoyo.
    tilt = Math.max(0, (p / DUTY - 0.8) / 0.2) * 0.45 * pace
    y -= tilt * 14
  } else {
    const s = (p - DUTY) / (1 - DUTY)
    const e = s * s * (3 - 2 * s)
    x += SWEEP * (e - 0.5)
    const lift = Math.sin(s * Math.PI)
    y -= (4 + 24 * pace) * lift
    tilt = (0.45 * (1 - s) - 0.18 * lift) * pace
  }
  const [jx, jy0] = spec.joint
  const jy = jy0 + bob
  const dx = x - jx
  const dy = y - jy
  const max = spec.upper + spec.lower - 0.5
  const d = Math.min(Math.hypot(dx, dy), max)
  const base = Math.atan2(dy, dx)
  const cos = (spec.upper ** 2 + d * d - spec.lower ** 2) / (2 * spec.upper * d)
  const a1 = base - spec.bend * Math.acos(Math.max(-1, Math.min(1, cos)))
  const kx = jx + Math.cos(a1) * spec.upper
  const ky = jy + Math.sin(a1) * spec.upper
  const a2 = Math.atan2(y - ky, x - kx)
  return {
    upper: place(jx, jy, a1),
    lower: place(kx, ky, a2),
    foot: place(x, y, tilt),
  }
}

/** Cola: una curva que ondula, ancha en la base y fina en la punta. */
function tail(time: number, phase: number, pace: number, bob: number) {
  const N = 26
  const left: string[] = []
  const right: string[] = []
  let rings = ""
  let x = 238
  let y = 306 + bob
  let a = Math.PI - 0.34 // hacia atrás y un poco abajo
  const step = 15.5
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const sway =
      Math.sin(time * 1.5 - t * 3.4) * 0.045 +
      Math.sin(phase * Math.PI * 2 - t * 4) * 0.05 * pace
    // En reposo se alza en gancho, como en el logotipo; al andar se estira.
    a += (0.015 + t * 0.135) * (1 - pace * 0.42) + sway * t
    const w = 10.5 * Math.pow(1 - t, 0.8) + 0.9
    const nx = -Math.sin(a) * w
    const ny = Math.cos(a) * w
    left.push(`${(x + nx).toFixed(1)} ${(y + ny).toFixed(1)}`)
    right.push(`${(x - nx).toFixed(1)} ${(y - ny).toFixed(1)}`)
    if (i > 0 && i < N - 1)
      for (const k of [0, 0.5]) {
        const rx = x + Math.cos(a) * step * k
        const ry = y + Math.sin(a) * step * k
        rings += `M${(rx + nx * 0.92).toFixed(1)} ${(ry + ny * 0.92).toFixed(1)}L${(rx - nx * 0.92).toFixed(1)} ${(ry - ny * 0.92).toFixed(1)}`
      }
    x += Math.cos(a) * step
    y += Math.sin(a) * step
  }
  return { shape: `M${left.join("L")}L${right.reverse().join("L")}Z`, rings }
}

export function poseRat({ phase, pace, time, call }: RatState) {
  const bob =
    Math.sin(phase * Math.PI * 4) * 2.6 * pace + Math.sin(time * 1.9) * 0.9
  const pitch = Math.sin(phase * Math.PI * 4 + 1) * 0.35 * pace
  // Al parar, olfatea; al llamar, levanta la cabeza.
  const sniff = (1 - pace) * (1 - call) * Math.sin(time * 9) * 0.7
  const look = Math.sin(time * 0.7) * 2.2 * (1 - pace)
  const head =
    -27 * call + look + sniff + Math.sin(phase * Math.PI * 4 + 2) * 1.6 * pace
  return {
    body: `translate(0 ${bob.toFixed(2)}) rotate(${pitch.toFixed(2)} 440 260)`,
    head: `translate(${(-6 * call).toFixed(2)} ${(bob * 1.2).toFixed(2)}) rotate(${head.toFixed(2)} 590 194)`,
    jaw: `rotate(${(29 * call).toFixed(2)} 668 188)`,
    whiskers: `rotate(${(sniff * 2.4 + Math.sin(time * 5) * 0.8).toFixed(2)} 762 156)`,
    tail: tail(time, phase, pace, bob),
    legs: {
      hindNear: leg(LEGS.hindNear as LegSpec, phase, pace, bob),
      foreNear: leg(LEGS.foreNear as LegSpec, phase, pace, bob),
      hindFar: leg(LEGS.hindFar as LegSpec, phase, pace, bob),
      foreFar: leg(LEGS.foreFar as LegSpec, phase, pace, bob),
    } satisfies Record<LegName, unknown>,
  }
}
