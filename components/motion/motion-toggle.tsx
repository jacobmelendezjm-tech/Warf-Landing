"use client"

import { MoonIcon, UserRoundIcon } from "lucide-react"

import { setCalm, useCalm } from "@/lib/motion"
import { cn } from "@/lib/utils"

/**
 * Interruptor de cristal «Calma / Activo» (glass toggle).
 *
 * Una píldora luminosa (obsidiana en calma, Signal Red en activo) y una burbuja de
 * cristal más alta que la píldora que se desliza encima, como una lente.
 * Apaga o enciende las animaciones no esenciales de toda la web.
 * La posición y los colores salen de <html data-motion>, que se fija antes de
 * pintar, así que no hay salto al hidratar.
 */
export function MotionToggle({ className }: { className?: string }) {
  const calm = useCalm()
  const active = calm === false

  return (
    <button
      type="button"
      role="switch"
      aria-checked={calm === null ? undefined : active}
      aria-label="Animaciones de la web"
      title={active ? "Animaciones activadas" : "Animaciones en calma"}
      onClick={() => setCalm(active)}
      className={cn("motion-toggle", className)}
    >
      <span aria-hidden="true" className="mt-pill">
        <span className="mt-fill mt-fill-calm" />
        <span className="mt-fill mt-fill-active" />
        <span className="mt-label mt-label-calm">Calma</span>
        <span className="mt-label mt-label-active">Activo</span>
      </span>
      <span aria-hidden="true" className="mt-bubble">
        <span className="mt-slot mt-slot-top" />
        <span className="mt-slot mt-slot-bottom" />
        <MoonIcon className="mt-icon mt-icon-calm" fill="currentColor" />
        <UserRoundIcon className="mt-icon mt-icon-active" fill="currentColor" />
      </span>
    </button>
  )
}
