"use client"

import * as React from "react"

import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

/**
 * El correo de ejemplo «llega»: al entrar en pantalla se ve primero como
 * skeleton y después se rellena con el contenido. Es decorado: el texto
 * real está siempre en el DOM (lectores de pantalla y sin JavaScript lo
 * reciben completo) y con «reducir movimiento» se muestra directamente.
 */
export function InboxReveal({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [phase, setPhase] = React.useState<"idle" | "skeleton" | "done">("idle")

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let timer = 0
    let first = true
    const io = new IntersectionObserver(
      ([entry]) => {
        if (first) {
          first = false
          // Ya visible al cargar: no se vuelve a ocultar.
          if (entry.isIntersecting) {
            io.disconnect()
            return
          }
          setPhase("skeleton")
          return
        }
        if (entry.isIntersecting) {
          io.disconnect()
          timer = window.setTimeout(() => setPhase("done"), 1900)
        }
      },
      { threshold: 0.45 }
    )
    io.observe(el)
    return () => {
      io.disconnect()
      window.clearTimeout(timer)
    }
  }, [])

  return (
    <div ref={ref} className="relative">
      <div
        className={cn(
          "transition-[opacity,filter] duration-700 ease-out",
          phase === "skeleton" && "opacity-0 blur-sm"
        )}
      >
        {children}
      </div>

      {phase === "skeleton" ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col gap-5 p-6 md:p-8"
        >
          <div className="flex items-center gap-2.5 text-sm font-bold text-obsidian/60">
            <Spinner label="" className="size-4 text-signal" />
            Llegando a tu bandeja…
          </div>
          <div className="skeleton skeleton-light h-7 w-36 rounded-md" />
          <div className="skeleton skeleton-light h-8 w-4/5 rounded-md" />
          <div className="flex flex-col gap-2.5">
            <div className="skeleton skeleton-light h-3.5 w-full rounded" />
            <div className="skeleton skeleton-light h-3.5 w-11/12 rounded" />
            <div className="skeleton skeleton-light h-3.5 w-3/4 rounded" />
          </div>
          <div className="skeleton skeleton-light h-11 w-40 rounded-lg" />
          <div className="mt-auto flex flex-col gap-2 border-t border-border pt-4">
            <div className="skeleton skeleton-light h-2.5 w-full rounded" />
            <div className="skeleton skeleton-light h-2.5 w-2/3 rounded" />
          </div>
        </div>
      ) : null}
    </div>
  )
}
