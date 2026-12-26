"use client"

import * as React from "react"
import Image, { type ImageProps } from "next/image"

import { cn } from "@/lib/utils"

/**
 * Imagen con skeleton: mientras la foto descarga se ve una superficie con
 * brillo (clase `skeleton` en el marco) y al cargar la foto aparece con un
 * fundido. Sin JavaScript la foto se muestra igual, sin fundido.
 */
export function SmartImage({
  className,
  alt,
  onLoad,
  ...props
}: Omit<ImageProps, "placeholder">) {
  // "ssr": HTML del servidor (foto visible); "loading"/"loaded": tras hidratar.
  const [phase, setPhase] = React.useState<"ssr" | "loading" | "loaded">("ssr")
  const ref = React.useRef<HTMLImageElement>(null)

  React.useEffect(() => {
    const img = ref.current
    const done = Boolean(img?.complete && img.naturalWidth > 0)
    const id = requestAnimationFrame(() =>
      setPhase((p) => (p === "loaded" ? p : done ? "loaded" : "loading"))
    )
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <>
      {phase === "loading" ? (
        <span aria-hidden="true" className="skeleton absolute inset-0" />
      ) : null}
      {/* El fundido va en una capa propia para no pisar las transiciones
          de la foto (zoom al pasar el cursor, expansión con el scroll). */}
      <span
        className={cn(
          "absolute inset-0 transition-[opacity,filter] duration-700 ease-out",
          phase === "loading" && "opacity-0 blur-sm"
        )}
      >
        <Image
          ref={ref}
          quality={90}
          {...props}
          alt={alt}
          onLoad={(e) => {
            setPhase("loaded")
            onLoad?.(e)
          }}
          className={className}
        />
      </span>
    </>
  )
}
