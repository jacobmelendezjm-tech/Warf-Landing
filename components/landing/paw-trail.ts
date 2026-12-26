import type { Beast } from "@/lib/beasts"

/** Dónde se para el animal, desde el borde derecho y en sus anchos. */
export const END = 1.03
/** Fase del paso con la que llega: las patas listas para el gesto. */
export const REST = 0.01

/** Como mucho, tantas huellas a la vez; las más viejas se borran. */
const MAX = 96

/**
 * Deja una huella donde el animal apoya de verdad cada pata. La posición sale
 * de la fase del paso, no del tiempo: da igual lo rápido que se haga scroll.
 * Se guarda en anchos del animal, así que aguanta cambios de tamaño.
 */
export function trackPaws(beast: Beast, trail: HTMLElement) {
  const { stride, duty, ground, paws } = beast
  const prints = new Map<string, HTMLElement>()
  const last = paws.map(() => -Infinity)
  let facing = 0

  const stamp = (way: number, i: number, n: number) => {
    const key = `${way}/${i}/${n}`
    if (prints.has(key)) return
    const paw = paws[i]
    // Mientras pisa, lo que avanza el cuerpo es lo que retrocede el pie.
    const at = paw.x + stride * (paw.off + n - REST)
    const x = way > 0 ? at - END : 1 - END - at
    const el = document.createElement("i")
    el.className = "paw"
    el.dataset.kind = paw.kind
    el.style.left = `calc(100% + var(--size) * ${x.toFixed(4)})`
    el.style.bottom = `calc(var(--size) * ${(paw.y - ground).toFixed(4)})`
    if (way < 0) el.style.scale = "-1 1"
    trail.append(el)
    prints.set(key, el)
    if (prints.size > MAX) {
      const [old, node] = prints.entries().next().value!
      node.remove()
      prints.delete(old)
    }
  }

  /** Avanza hasta `phase`; `from` es la fase en la que empezó a andar así. */
  const walk = (way: number, phase: number, from: number) => {
    // La huella asoma cuando el pie empieza a despegarse.
    const step = (at: number, i: number) =>
      Math.floor(at - paws[i].off - duty * 0.8)
    if (way !== facing) {
      const start = facing === 0 ? from : phase
      paws.forEach((_, i) => (last[i] = step(start, i)))
      facing = way
    }
    paws.forEach((_, i) => {
      const now = step(phase, i)
      for (let n = last[i] + 1; n <= now; n++) stamp(way, i, n)
      last[i] = Math.max(last[i], now)
    })
  }

  const clear = () => {
    prints.forEach((el) => el.remove())
    prints.clear()
    facing = 0
  }
  return { walk, clear }
}
