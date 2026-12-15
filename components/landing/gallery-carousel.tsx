"use client"

import * as React from "react"
import type { StaticImageData } from "next/image"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
} from "lucide-react"

import { SmartImage } from "@/components/ui/smart-image"
import { cn } from "@/lib/utils"

export type Slide = { src: StaticImageData; alt: string; position?: string }

const AUTOPLAY_MS = 5000

/**
 * Galería en carrusel 3D (coverflow).
 * - Arrastre con ratón o dedo, flechas, puntos y teclado (← →).
 * - Avance automático con botón de pausa visible (WCAG 2.2.2); se detiene
 *   al pasar el cursor o al enfocar, y no arranca con «reducir movimiento».
 * - Solo la diapositiva central es accesible; las laterales son decorado.
 */
export function GalleryCarousel({
  slides,
  label,
  className,
}: {
  slides: Slide[]
  label: string
  className?: string
}) {
  const n = slides.length
  const [index, setIndex] = React.useState(0)
  const [playing, setPlaying] = React.useState(true)
  const [hold, setHold] = React.useState(false)
  const [reduced, setReduced] = React.useState(false)
  const [drag, setDrag] = React.useState(0)
  const [dragging, setDragging] = React.useState(false)
  const start = React.useRef<{ x: number; id: number } | null>(null)
  const stageRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])

  const go = React.useCallback(
    (to: number) => setIndex(((to % n) + n) % n),
    [n]
  )

  const autoplay = playing && !hold && !reduced
  React.useEffect(() => {
    if (!autoplay) return
    const t = window.setTimeout(() => go(index + 1), AUTOPLAY_MS)
    return () => window.clearTimeout(t)
  }, [autoplay, index, go])

  // Arrastre: el desplazamiento se traduce en fracción de diapositiva.
  const onPointerDown = (e: React.PointerEvent) => {
    start.current = { x: e.clientX, id: e.pointerId }
    setDragging(true)
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!start.current) return
    const w = stageRef.current?.offsetWidth || 1
    setDrag((e.clientX - start.current.x) / (w * 0.55))
  }
  const onPointerUp = () => {
    if (!start.current) return
    if (drag < -0.18) go(index + 1)
    else if (drag > 0.18) go(index - 1)
    start.current = null
    setDragging(false)
    setDrag(0)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault()
      go(index + 1)
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      go(index - 1)
    }
  }

  return (
    <section
      aria-roledescription="carrusel"
      aria-label={label}
      onKeyDown={onKeyDown}
      onPointerEnter={() => setHold(true)}
      onPointerLeave={() => setHold(false)}
      onFocusCapture={() => setHold(true)}
      onBlurCapture={() => setHold(false)}
      className={cn("flex flex-col gap-6", className)}
    >
      <div
        ref={stageRef}
        aria-live={autoplay ? "off" : "polite"}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative aspect-[4/3] cursor-grab touch-pan-y overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_14%,black_86%,transparent)] select-none [perspective:1600px] active:cursor-grabbing"
      >
        {slides.map((s, i) => {
          // Distancia circular a la diapositiva activa, más el arrastre.
          let o = i - index
          if (o > n / 2) o -= n
          if (o < -n / 2) o += n
          const off = o + drag
          const abs = Math.abs(off)
          const current = o === 0
          return (
            <figure
              key={i}
              role="group"
              aria-roledescription="diapositiva"
              aria-label={`${i + 1} de ${n}`}
              aria-hidden={!current}
              inert={!current}
              className={cn(
                "photo-frame absolute inset-y-[8%] left-1/2 w-[56%] rounded-2xl shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)] will-change-transform",
                dragging
                  ? "transition-none"
                  : "transition-[transform,opacity,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              )}
              style={{
                transform: `translateX(-50%) translateX(${off * 42}%) translateZ(${-abs * 160}px) rotateY(${-off * 28}deg)`,
                zIndex: 10 - Math.round(abs),
                opacity: abs > 2.2 ? 0 : 1 - abs * 0.18,
                filter: `brightness(${1 - Math.min(abs, 2) * 0.28})`,
              }}
            >
              <SmartImage
                src={s.src}
                alt={s.alt}
                fill
                draggable={false}
                sizes="(min-width: 1024px) 30vw, 62vw"
                className={cn("object-cover", s.position)}
              />
            </figure>
          )
        })}
      </div>

      {/* Controles en relieve. */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Foto anterior"
            className="neu-d-sm neu-press flex size-11 items-center justify-center rounded-full text-cloud"
          >
            <ChevronLeftIcon aria-hidden="true" className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Foto siguiente"
            className="neu-d-sm neu-press flex size-11 items-center justify-center rounded-full text-cloud"
          >
            <ChevronRightIcon aria-hidden="true" className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={
              playing
                ? "Pausar el avance automático"
                : "Reanudar el avance automático"
            }
            aria-pressed={!playing}
            className="neu-d-sm neu-press flex size-11 items-center justify-center rounded-full text-cloud"
          >
            {playing ? (
              <PauseIcon aria-hidden="true" className="size-4" />
            ) : (
              <PlayIcon aria-hidden="true" className="size-4" />
            )}
          </button>
        </div>

        <div className="neu-d-inset flex items-center gap-1 rounded-full px-2 py-1">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={`Ver foto ${i + 1} de ${n}`}
              aria-current={i === index ? "true" : undefined}
              className="group/dot flex size-8 items-center justify-center rounded-full"
            >
              <span
                className={cn(
                  "block h-1.5 rounded-full transition-all duration-500",
                  i === index
                    ? "w-5 bg-signal"
                    : "w-1.5 bg-cloud/35 group-hover/dot:bg-cloud/70"
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
