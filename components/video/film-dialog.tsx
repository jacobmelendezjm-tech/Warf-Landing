"use client"

import * as React from "react"
import { PlayIcon } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

/**
 * Película de marca (renderizada con HyperFrames, 20 s, sin audio).
 * Se abre en una ventana con controles nativos; solo se descarga al abrirla.
 * Con «reducir movimiento» no arranca sola.
 */
export function FilmDialog({ className }: { className?: string }) {
  const [autoPlay, setAutoPlay] = React.useState(false)

  return (
    <Dialog
      onOpenChange={(open) => {
        if (open)
          setAutoPlay(
            !window.matchMedia("(prefers-reduced-motion: reduce)").matches
          )
      }}
    >
      <DialogTrigger
        className={cn(
          "group/film inline-flex items-center gap-3 rounded-full py-1 pr-4 pl-1 text-sm font-bold text-cloud/85 transition-colors hover:text-cloud",
          className
        )}
      >
        <span className="neu-d-sm neu-press flex size-11 items-center justify-center rounded-full text-signal transition-transform duration-300 group-hover/film:scale-105">
          <PlayIcon
            aria-hidden="true"
            className="size-4 translate-x-px fill-current"
          />
        </span>
        Ver la película · 20 s
      </DialogTrigger>
      <DialogContent className="max-w-[min(92vw,1100px)] gap-4 border-border bg-obsidian p-3 sm:max-w-[min(92vw,1100px)] sm:p-4">
        <DialogHeader className="px-1 pt-1">
          <DialogTitle className="text-lg font-bold">
            WARF · La vida consciente merece dignidad
          </DialogTitle>
          <DialogDescription>
            Película de 20 segundos, sin audio. Una rata, un lobo y un ciervo:
            cada vida tiene un mundo propio, cada mirada es la de alguien y la
            conciencia emerge de la vida.
          </DialogDescription>
        </DialogHeader>
        <div className="neu-d-inset overflow-hidden rounded-xl p-1.5">
          <video
            src="/video/warf-film.mp4"
            poster="/video/warf-film-poster.webp"
            controls
            muted
            playsInline
            autoPlay={autoPlay}
            preload="none"
            className="aspect-video w-full rounded-lg bg-black"
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
