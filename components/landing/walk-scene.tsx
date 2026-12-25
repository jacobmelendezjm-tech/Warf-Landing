"use client"

import * as React from "react"

import { useCalm } from "@/lib/motion"

export type WalkState = {
  /** Ciclos de paso acumulados (distancia / zancada). */
  phase: number
  /** 0 = quieto, 1 = a buen paso. */
  pace: number
  /** Segundos: respiración, cola y mirada. */
  time: number
  /** 0..1: el gesto final (alzar la cabeza, rugir, aullar). */
  call: number
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

/** Mueve las piezas marcadas con data-part, buscándolas una sola vez. */
export function setTransforms(svg: Element) {
  const parts = new Map(
    Array.from(svg.querySelectorAll<SVGElement>("[data-part]")).map((el) => [
      el.dataset.part,
      el,
    ])
  )
  return (name: string, value: string, attr = "transform") =>
    parts.get(name)?.setAttribute(attr, value)
}

type WalkSceneProps = {
  /** Da nombre al ambiente en globals.css: .walk[data-beast="…"]. */
  beast: "rata" | "tigre" | "lobo"
  eyebrow: string
  words: string[]
  /** viewBox del dibujo, con el animal mirando a la derecha. */
  view: readonly [x: number, y: number, w: number, h: number]
  /** Los hijos no son SVG: ponen ellos su propio lienzo. */
  photo?: boolean
  /** Distancia de un ciclo de paso, en unidades del dibujo. */
  stride: number
  /** Pose de partida, y única en calma. */
  rest: WalkState
  rig: (figure: Element) => (state: WalkState) => void
  /** Hacia dónde camina al bajar. */
  heading?: "right" | "left"
  /** Decorado que queda detrás del animal. */
  backdrop?: React.ReactNode
  /** Decorado que pasa por delante. */
  foreground?: React.ReactNode
  children: React.ReactNode
}

/**
 * Escena de paseo: se queda fija mientras se hace scroll y el animal cruza la
 * pantalla a la velocidad de quien lee: anda si bajas, se da la vuelta si
 * subes y se para si te detienes. Cada paso cubre justo la distancia que
 * recorre, así que los pies no patinan. Al final, su gesto. En calma, la
 * escena es una imagen quieta.
 *
 * El decorado puede usar --p (0..1, progreso) y --call (0..1, gesto final).
 */
export function WalkScene({
  beast,
  eyebrow,
  words,
  view,
  photo = false,
  stride,
  rest,
  rig,
  heading = "right",
  backdrop,
  foreground,
  children,
}: WalkSceneProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const stageRef = React.useRef<HTMLDivElement>(null)
  const moverRef = React.useRef<HTMLDivElement>(null)
  const figureRef = React.useRef<HTMLDivElement>(null)
  const trailRef = React.useRef<HTMLDivElement>(null)
  const wordsRef = React.useRef<HTMLParagraphElement>(null)
  const [near, setNear] = React.useState(false)
  const calm = useCalm()
  const viewW = view[2]

  // Los dibujos solo se descargan cuando la escena se acerca.
  React.useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setNear(true)
        io.disconnect()
      },
      { rootMargin: "150% 0px" }
    )
    io.observe(wrap)
    return () => io.disconnect()
  }, [])

  React.useEffect(() => {
    const wrap = wrapRef.current
    const stage = stageRef.current
    const mover = moverRef.current
    const figure = figureRef.current
    const trail = trailRef.current
    const line = wordsRef.current
    if (!near || !wrap || !stage || !mover || !figure || !trail || !line) return

    const dir = heading === "right" ? 1 : -1
    const paint = rig(figure)
    const spans = Array.from(line.children) as HTMLElement[]

    if (calm !== false) {
      paint(rest)
      mover.style.transform = ""
      figure.style.transform = `scaleX(${dir})`
      trail.style.clipPath = ""
      stage.style.setProperty("--p", "1")
      stage.style.setProperty("--call", String(rest.call))
      spans.forEach((s) => (s.dataset.on = ""))
      return
    }

    let stageW = 0
    let stageH = 0
    let beastW = 0
    const measure = () => {
      stageW = stage.clientWidth
      stageH = stage.clientHeight
      beastW = mover.offsetWidth
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stage)

    // Progreso: empieza cuando la escena asoma y acaba al soltarse.
    const progress = () => {
      const r = wrap.getBoundingClientRect()
      const lead = stageH * 0.45
      return clamp((lead - r.top) / (r.height - stageH + lead))
    }
    // x se mide siempre en el sentido de la marcha.
    const targetX = (p: number) => {
      const from = -beastW * 0.8
      // Reserva el último tramo para el gesto, ya parado.
      const to = stageW - beastW * 0.98
      return from + (to - from) * clamp(p / 0.88)
    }

    let x = targetX(progress())
    let phase = 0
    let pace = 0
    let call = 0
    let facing = 1
    let turn = 1
    let last = performance.now()
    let raf = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const ease = (k: number) => 1 - Math.exp(-dt * k)

      const p = progress()
      const prev = x
      x += (targetX(p) - x) * ease(6)
      const dx = x - prev
      const speed = Math.abs(dx) / Math.max(dt, 0.001)

      // Solo se gira si de verdad cambia el sentido de la marcha.
      if (speed > 60) turn = Math.sign(dx)
      facing += (turn - facing) * ease(11)
      phase += (dx * turn * (viewW / beastW)) / stride
      pace += (clamp(speed / (beastW * 0.35)) - pace) * ease(8)
      call += ((p > 0.9 && pace < 0.35 ? 1 : 0) - call) * ease(5)

      // Una vuelta en perspectiva: nunca se queda de canto.
      const flip = Math.abs(facing) < 0.12 ? 0.12 * turn : facing
      const left = dir > 0 ? x : stageW - beastW - x
      mover.style.transform = `translate3d(${left.toFixed(1)}px,0,0)`
      figure.style.transform = `scaleX(${(flip * dir).toFixed(3)})`
      paint({ phase, pace, time: now / 1000, call })

      const cut = `${Math.max(0, stageW - x - beastW * 0.42).toFixed(0)}px`
      trail.style.clipPath =
        dir > 0 ? `inset(0 ${cut} 0 0)` : `inset(0 0 0 ${cut})`
      const nose = x + beastW * 0.6
      stage.style.setProperty(
        "--walk-x",
        `${(dir > 0 ? nose : stageW - nose).toFixed(0)}px`
      )
      stage.style.setProperty("--p", p.toFixed(4))
      stage.style.setProperty("--call", call.toFixed(3))
      spans.forEach((s, i) => {
        const on = p > 0.16 + i * 0.2
        if (on !== "on" in s.dataset) {
          if (on) s.dataset.on = ""
          else delete s.dataset.on
        }
      })
    }

    // Solo trabaja cuando la escena está a la vista.
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    })
    io.observe(wrap)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
    }
  }, [calm, near, heading, rest, rig, stride, viewW])

  return (
    <div
      ref={wrapRef}
      className="walk border-t border-border"
      data-beast={beast}
      data-heading={heading}
    >
      <div ref={stageRef} className="walk-stage">
        {backdrop && (
          <div aria-hidden="true" className="walk-backdrop">
            {backdrop}
          </div>
        )}
        <div className="walk-copy container-warf">
          <p className="flex items-center gap-4">
            <span className="brand-bar" aria-hidden="true" />
            <span className="eyebrow text-cloud/70">{eyebrow}</span>
          </p>
          <p ref={wordsRef} className="walk-words">
            {words.map((w) => (
              <span key={w} className="walk-word last:data-on:text-signal">
                {w}{" "}
              </span>
            ))}
          </p>
        </div>

        <div aria-hidden="true" className="relative">
          <div ref={trailRef} className="walk-trail" />
          <div ref={moverRef} className="walk-mover">
            <div ref={figureRef}>
              {photo ? (
                <div style={{ aspectRatio: `${view[2]} / ${view[3]}` }}>
                  {near && children}
                </div>
              ) : (
                <svg
                  viewBox={view.join(" ")}
                  className="block w-full overflow-visible"
                >
                  {near && children}
                </svg>
              )}
            </div>
          </div>
          <div className="walk-ground" />
          {foreground}
        </div>
      </div>
    </div>
  )
}
