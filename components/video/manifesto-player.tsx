"use client"

import * as React from "react"
import { Player, type PlayerRef } from "@remotion/player"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

import { MANIFESTO, Manifesto } from "@/remotion/manifesto"
import { useCalm } from "@/lib/motion"

gsap.registerPlugin(useGSAP, ScrollTrigger)

const NARROW = "(max-width: 767px)"
function onNarrowChange(cb: () => void) {
  const mq = window.matchMedia(NARROW)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}

/**
 * Manifiesto reactivo (Remotion Player).
 * - Escritorio: el vídeo se fija en pantalla y el scroll lo avanza y
 *   retrocede fotograma a fotograma.
 * - Móvil: avanza mientras atraviesa la pantalla, sin fijarse.
 * - El cursor desplaza las capas (paralaje dentro del vídeo).
 * - «Reducir movimiento»: reproductor normal con controles, sin scroll.
 */
export default function ManifestoPlayer() {
  const playerRef = React.useRef<PlayerRef>(null)
  const pinRef = React.useRef<HTMLDivElement>(null)
  const [pointer, setPointer] = React.useState({ x: 0, y: 0 })
  // null hasta hidratar; true = calma (la pide el sistema).
  const reduced = useCalm()
  const portrait = React.useSyncExternalStore(
    onNarrowChange,
    () => window.matchMedia(NARROW).matches,
    () => false
  )
  const size = portrait ? MANIFESTO.portrait : MANIFESTO

  useGSAP(
    () => {
      if (reduced !== false || !pinRef.current) return
      const last = MANIFESTO.durationInFrames - 1
      const seek = (p: number) =>
        playerRef.current?.seekTo(Math.round(p * last))

      const mm = gsap.matchMedia()
      mm.add("(min-width: 1024px)", () => {
        ScrollTrigger.create({
          trigger: pinRef.current,
          start: "center center",
          end: "+=140%",
          pin: true,
          scrub: true,
          onUpdate: (self) => seek(self.progress),
        })
      })
      mm.add("(max-width: 1023px)", () => {
        ScrollTrigger.create({
          trigger: pinRef.current,
          start: "top 85%",
          end: "bottom 15%",
          onUpdate: (self) => seek(self.progress),
        })
      })
      // El fijado añade altura: recoloca el resto de animaciones.
      ScrollTrigger.sort()
      ScrollTrigger.refresh()
      return () => mm.revert()
    },
    { dependencies: [reduced], revertOnUpdate: true }
  )

  // Paralaje con el cursor (solo ratón), suavizado a un fotograma.
  React.useEffect(() => {
    if (reduced !== false) return
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    const el = pinRef.current
    if (!el) return
    let frame = 0
    let next = { x: 0, y: 0 }
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      next = {
        x: ((e.clientX - r.left) / r.width) * 2 - 1,
        y: ((e.clientY - r.top) / r.height) * 2 - 1,
      }
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0
          setPointer(next)
        })
    }
    const onLeave = () => setPointer({ x: 0, y: 0 })
    el.addEventListener("pointermove", onMove)
    el.addEventListener("pointerleave", onLeave)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener("pointermove", onMove)
      el.removeEventListener("pointerleave", onLeave)
    }
  }, [reduced])

  const inputProps = React.useMemo(() => ({ pointer }), [pointer])

  return (
    <div ref={pinRef} className="w-full">
      <div className="overflow-hidden rounded-2xl border border-border shadow-[0_50px_100px_-40px_var(--glass-shade)]">
        <Player
          ref={playerRef}
          component={Manifesto}
          inputProps={inputProps}
          durationInFrames={MANIFESTO.durationInFrames}
          fps={MANIFESTO.fps}
          compositionWidth={size.width}
          compositionHeight={size.height}
          initialFrame={reduced ? 60 : 0}
          initiallyMuted // no tiene audio
          controls={reduced === true}
          clickToPlay={reduced === true}
          doubleClickToFullscreen={false}
          spaceKeyToPlayOrPause={reduced === true}
          style={{
            width: "100%",
            aspectRatio: `${size.width} / ${size.height}`,
          }}
        />
      </div>
      {reduced === false ? (
        <p
          aria-hidden="true"
          className="mt-4 flex items-center gap-3 text-sm font-bold text-cloud/60"
        >
          <span className="h-px w-6 bg-signal" />
          Sigue bajando: el manifiesto avanza contigo.
        </p>
      ) : null}
    </div>
  )
}
