"use client"

import * as React from "react"

import type { Beast } from "@/lib/beasts"
import { useCalm } from "@/lib/motion"
import { cn } from "@/lib/utils"

import { playBeast, RenderedBeast } from "./rendered-beast"

export type WalkState = {
  /** Punto del ciclo de paso (distancia / zancada). */
  phase: number
  /** 0..1: el gesto final (alzar la cabeza, rugir, aullar). */
  call: number
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

type WalkSceneProps = {
  /** El animal; su nombre da el ambiente en globals.css: .walk[data-beast]. */
  beast: Beast
  eyebrow: string
  words: string[]
  /** Hacia dónde camina al bajar. */
  heading?: "right" | "left"
  /** Decorado que queda detrás del animal. */
  backdrop?: React.ReactNode
  /** Decorado que pasa por delante. */
  foreground?: React.ReactNode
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
  heading = "right",
  backdrop,
  foreground,
}: WalkSceneProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const stageRef = React.useRef<HTMLDivElement>(null)
  const moverRef = React.useRef<HTMLDivElement>(null)
  const figureRef = React.useRef<HTMLDivElement>(null)
  const trailRef = React.useRef<HTMLDivElement>(null)
  const wordsRef = React.useRef<HTMLParagraphElement>(null)
  const [near, setNear] = React.useState(false)
  const calm = useCalm()

  // Los fotogramas se descargan al acercarse la escena y se sueltan al alejarse.
  React.useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const io = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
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
    const spans = Array.from(line.children) as HTMLElement[]

    if (calm !== false) {
      mover.style.transform = ""
      figure.style.transform = `scaleX(${dir})`
      trail.style.clipPath = ""
      stage.style.setProperty("--p", "1")
      stage.style.setProperty("--call", "1")
      spans.forEach((s) => (s.dataset.on = ""))
      return
    }

    const { paint, stop } = playBeast(beast, figure)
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
    const endX = () => stageW - beastW * 1.03
    const targetX = (p: number) => {
      const from = -beastW * 0.8
      // Reserva el último tramo para el gesto, ya parado.
      return from + (endX() - from) * clamp(p / 0.88)
    }

    let x = targetX(progress())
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
      pace += (clamp(speed / (beastW * 0.35)) - pace) * ease(8)
      call += ((p > 0.9 && pace < 0.35 ? 1 : 0) - call) * ease(5)

      // Una vuelta en perspectiva: nunca se queda de canto.
      const flip = Math.abs(facing) < 0.12 ? 0.12 * turn : facing
      const left = dir > 0 ? x : stageW - beastW - x
      mover.style.transform = `translate3d(${left.toFixed(1)}px,0,0)`
      figure.style.transform = `scaleX(${(flip * dir).toFixed(3)}) scaleY(${(1 + Math.sin(now / 900) * 0.003 * (1 - pace)).toFixed(4)})`
      // El paso sale de la posición: el pie apoyado no patina y siempre llega
      // al final con las patas listas para el gesto.
      const phase =
        ((x - endX()) * Math.sign(flip)) / (beast.stride * beastW) + 0.01
      paint({ phase, call })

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
      stop()
    }
  }, [calm, near, heading, beast])

  return (
    <div
      ref={wrapRef}
      className={cn(
        "walk border-t border-border",
        beast.name === "lobo" && "surface-dark" // siempre es de noche
      )}
      data-beast={beast.name}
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
          <div
            ref={moverRef}
            className="walk-mover"
            style={{ "--sole": beast.sole } as React.CSSProperties}
          >
            <div ref={figureRef} className="origin-bottom">
              <div style={{ aspectRatio: `${beast.width} / ${beast.height}` }}>
                {near && <RenderedBeast beast={beast} />}
              </div>
            </div>
          </div>
          <div className="walk-ground" />
          {foreground}
        </div>
      </div>
    </div>
  )
}
