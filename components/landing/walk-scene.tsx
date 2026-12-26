"use client"

import * as React from "react"

import type { Beast } from "@/lib/beasts"
import { useCalm } from "@/lib/motion"
import { cn } from "@/lib/utils"

import { END, REST, trackPaws } from "./paw-trail"
import { playBeast, RenderedBeast } from "./rendered-beast"

/** Lo que tarda en dar media vuelta, en segundos. */
const TURN_TIME = 1.15

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

type WalkSceneProps = {
  /** El animal; su nombre da el ambiente en globals.css: .walk[data-beast]. */
  beast: Beast
  eyebrow: string
  words: string[]
  /** Hacia dónde camina al bajar. */
  heading?: "right" | "left"
  /** Lo que hay en el cielo, tras el paisaje. */
  sky?: React.ReactNode
}

/**
 * Escena de paseo: se queda fija mientras se hace scroll y el animal cruza la
 * pantalla a la velocidad de quien lee: anda si bajas; si subes, termina el
 * paso, da media vuelta y regresa; y se para si te detienes. Cada paso cubre justo la distancia que
 * recorre, así que los pies no patinan. Al final, su gesto. En calma, la
 * escena es una imagen quieta.
 *
 * El lugar (.walk-plate) está pintado con la misma cámara que el animal, así
 * que ambos comparten suelo. El cielo puede usar --p (0..1, progreso) y --call
 * (0..1, gesto final).
 */
export function WalkScene({
  beast,
  eyebrow,
  words,
  heading = "right",
  sky,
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
      const still = trackPaws(beast, trail)
      still.walk(1, REST, -8)
      stage.style.setProperty("--p", "1")
      stage.style.setProperty("--call", "1")
      spans.forEach((s) => (s.dataset.on = ""))
      return still.clear
    }

    const { paint, stop, canTurn } = playBeast(beast, figure)
    const paws = trackPaws(beast, trail)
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
    const endX = () => stageW - beastW * END
    const startX = () => -beastW * 0.8
    const targetX = (p: number) => {
      const from = startX()
      // Reserva el último tramo para el gesto, ya parado.
      return from + (endX() - from) * clamp(p / 0.88)
    }

    let x = targetX(progress())
    let pace = 0
    let call = 0
    let way = 1
    // Media vuelta: 0 = mira hacia delante, 1 = hacia atrás; null = camina.
    let turn: number | null = null
    let since = 1
    let last = performance.now()
    let raf = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const ease = (k: number) => 1 - Math.exp(-dt * k)

      const p = progress()
      const goal = targetX(p)
      const stride = beast.stride * beastW
      // Solo gira donde el paso casa con el primer fotograma de la vuelta: en
      // las marcas, una por zancada. home es la última, junto al final.
      const home = endX() - REST * stride
      const prev = x
      since += dt

      if (turn !== null) {
        // Si se cambia de idea a media vuelta, la deshace.
        const wish = Math.abs(goal - x) > beastW * 0.03 ? goal - x : -way
        turn = clamp(turn + (Math.sign(wish) < 0 ? dt : -dt) / TURN_TIME)
        if (turn === 0 || turn === 1) {
          way = turn === 1 ? -1 : 1
          turn = null
          since = 0
        }
      } else if ((goal - x) * way >= -beastW * 0.06) {
        // Tras girar arranca poco a poco.
        const step = (goal - x) * ease(6 * clamp(since / 0.5, 0.1))
        x = way > 0 ? Math.max(x, x + step) : Math.min(x, x + step)
      } else if (canTurn()) {
        // Termina el paso hasta la siguiente marca y gira.
        const at = (x - home) / stride
        const near = Math.round(at)
        const mark = Math.min(
          0,
          Math.abs(at - near) < 0.12
            ? near
            : way > 0
              ? Math.ceil(at)
              : Math.floor(at)
        )
        const gap = home + mark * stride - x
        const most = beastW * 0.75 * dt
        x += Math.sign(gap) * Math.min(Math.abs(gap), most)
        if (Math.abs(gap) <= most && call < 0.04) turn = way > 0 ? 0 : 1
      }

      const speed = Math.abs(x - prev) / Math.max(dt, 0.001)
      pace += (clamp(speed / (beastW * 0.35)) - pace) * ease(8)
      const calls = p > 0.9 && pace < 0.35 && way > 0 && turn === null
      const leaving = (goal - x) * way < -beastW * 0.06
      call += ((calls && !leaving ? 1 : 0) - call) * ease(leaving ? 9 : 5)

      const left = dir > 0 ? x : stageW - beastW - x
      mover.style.transform = `translate3d(${left.toFixed(1)}px,0,0)`
      figure.style.transform = `scaleX(${dir}) scaleY(${(1 + Math.sin(now / 900) * 0.003 * (1 - pace)).toFixed(4)})`
      // El paso sale de la posición: el pie apoyado no patina y siempre llega
      // al final con las patas listas para el gesto.
      const phaseAt = (at: number) => ((at - home) * way) / stride
      const phase = phaseAt(x)
      paint({ way, phase, call, turn })
      // Al volver al principio, el suelo queda limpio para otro paseo.
      if (p === 0) paws.clear()
      else if (turn !== null)
        paws.spin(way, turn, Math.round((x - home) / stride))
      else paws.walk(way, phase, way > 0 ? phaseAt(startX()) : phase)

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
      paws.clear()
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
      data-near={near || undefined}
    >
      <div
        ref={stageRef}
        className="walk-stage"
        style={{ "--sole": beast.ground } as React.CSSProperties}
      >
        <div aria-hidden="true" className="walk-backdrop">
          {sky}
          <div className="walk-plate" />
        </div>
        <div className="walk-copy container-warf">
          <p className="flex items-center gap-4">
            <span className="brand-bar" aria-hidden="true" />
            <span className="eyebrow text-cloud/85">{eyebrow}</span>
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
            <div ref={figureRef} className="origin-bottom">
              <div style={{ aspectRatio: `${beast.width} / ${beast.height}` }}>
                {near && <RenderedBeast beast={beast} />}
              </div>
            </div>
          </div>
          <div className="walk-ground" />
          <div className="walk-plate walk-plate-front" />
        </div>
      </div>
    </div>
  )
}
