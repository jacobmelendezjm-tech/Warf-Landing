"use client"

import { MoonIcon, SunIcon } from "lucide-react"

import { setLight, useLight } from "@/lib/theme"
import { cn } from "@/lib/utils"

/**
 * Interruptor de cristal «Claro / Oscuro»: una píldora y una burbuja más alta
 * que se desliza encima, como una lente. La posición y los colores salen de
 * <html data-theme>, que se fija antes de pintar: no hay salto al hidratar.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const light = useLight()

  return (
    <button
      type="button"
      role="switch"
      aria-checked={light === null ? undefined : light}
      aria-label="Modo claro"
      title={light ? "Cambiar a modo oscuro" : "Cambiar a modo claro"}
      onClick={(e) => setLight(!light, e.currentTarget)}
      className={cn("theme-toggle", className)}
    >
      <span aria-hidden="true" className="mt-pill">
        <span className="mt-fill mt-fill-light" />
        <span className="mt-fill mt-fill-dark" />
        <span className="mt-label mt-label-light">Claro</span>
        <span className="mt-label mt-label-dark">Oscuro</span>
      </span>
      <span aria-hidden="true" className="mt-bubble">
        <span className="mt-slot mt-slot-top" />
        <span className="mt-slot mt-slot-bottom" />
        <SunIcon className="mt-icon mt-icon-light" fill="currentColor" />
        <MoonIcon className="mt-icon mt-icon-dark" fill="currentColor" />
      </span>
    </button>
  )
}
