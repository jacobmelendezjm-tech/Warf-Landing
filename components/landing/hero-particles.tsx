"use client"

import * as React from "react"
import { afterLoad } from "@/lib/lazy"
import { SmartImage } from "@/components/ui/smart-image"
import { Spinner } from "@/components/ui/spinner"

import { cn } from "@/lib/utils"
import rata from "@/public/photos/rata.webp"
import { useCalm } from "@/lib/motion"
import { useLight } from "@/lib/theme"

import type { SceneMessage } from "./hero-scene.worker"

/**
 * Pieza 3D de la portada: el retrato de la rata se forma con miles de
 * partículas que se reúnen al cargar («la conciencia emerge de la vida»),
 * tienen profundidad según la luz de la foto y se apartan del cursor. Al pasar
 * el cursor la foto desaparece y queda solo el puntillismo, en la tinta del
 * tema: blanco en oscuro, negro en claro.
 *
 * La foto real se pinta primero (LCP rápido y alternativa sin WebGL o con
 * «reducir movimiento»). La escena corre en un hilo aparte (hero-scene.worker).
 */
export function HeroParticles({ className }: { className?: string }) {
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const holderRef = React.useRef<HTMLDivElement>(null)
  const sendRef = React.useRef<((message: SceneMessage) => void) | null>(null)
  const [ready, setReady] = React.useState(false)
  // Formado el retrato, queda la foto nítida; las partículas vuelven al pasar
  // el cursor.
  const [settled, setSettled] = React.useState(false)
  const [loading3d, setLoading3d] = React.useState(false)
  const calm = useCalm()
  const light = useLight()
  // Se envía a la escena: cambiar de tema no la vuelve a montar.
  const inkRef = React.useRef(0)
  React.useEffect(() => {
    inkRef.current = light ? 1 : 0
    sendRef.current?.({ type: "ink", ink: inkRef.current })
  }, [light])

  React.useEffect(() => {
    const wrap = wrapRef.current
    const holder = holderRef.current
    if (!wrap || !holder) return
    if (calm !== false) return
    // Navegadores sin dibujo en segundo plano: se queda la foto.
    if (!("transferControlToOffscreen" in HTMLCanvasElement.prototype)) return

    let disposed = false
    let cleanup = () => {}
    let settle = 0
    const loadingFrame = requestAnimationFrame(() => setLoading3d(true))

    ;(async () => {
      await afterLoad()
      if (disposed) return
      const res = await fetch(rata.src)
      if (!res.ok) throw new Error("foto")
      const image = await createImageBitmap(await res.blob())
      if (disposed) return image.close()

      // Un lienzo nuevo cada vez: solo se puede ceder al otro hilo una vez.
      const canvas = document.createElement("canvas")
      canvas.className = "size-full"
      holder.replaceChildren(canvas)
      const offscreen = canvas.transferControlToOffscreen()
      const worker = new Worker(
        new URL("./hero-scene.worker.ts", import.meta.url),
        { type: "module" }
      )
      const send = (message: SceneMessage, move: Transferable[] = []) =>
        worker.postMessage(message, move)

      const coarse = window.matchMedia("(pointer: coarse)").matches
      const size = () => ({
        width: holder.clientWidth,
        height: holder.clientHeight,
      })
      worker.onmessage = ({ data }) => {
        setLoading3d(false)
        if (data !== "ready") return cleanup()
        setReady(true)
        settle = window.setTimeout(() => setSettled(true), 3600)
      }
      worker.onerror = () => {
        setLoading3d(false)
        setReady(false)
        cleanup()
      }
      send(
        {
          type: "start",
          canvas: offscreen,
          image,
          ...size(),
          dpr: Math.min(window.devicePixelRatio, 2),
          small: window.innerWidth < 768,
          coarse,
          ink: inkRef.current,
        },
        [offscreen, image]
      )
      sendRef.current = send

      const ro = new ResizeObserver(() => send({ type: "size", ...size() }))
      ro.observe(wrap)

      // Puntero → coordenadas del plano z = 0.
      const onMove = (e: PointerEvent) => {
        const r = holder.getBoundingClientRect()
        const x = ((e.clientX - r.left) / r.width) * 2 - 1
        const y = -(((e.clientY - r.top) / r.height) * 2 - 1)
        const inside = Math.abs(x) < 1.15 && Math.abs(y) < 1.15
        send({ type: "pointer", x, y, inside })
      }
      const onLeave = () => send({ type: "pointer", x: 0, y: 0, inside: false })
      window.addEventListener("pointermove", onMove, { passive: true })
      document.addEventListener("pointerleave", onLeave)

      const io = new IntersectionObserver(([entry]) =>
        send({ type: "visible", visible: entry.isIntersecting })
      )
      io.observe(wrap)

      cleanup = () => {
        sendRef.current = null
        ro.disconnect()
        io.disconnect()
        window.removeEventListener("pointermove", onMove)
        document.removeEventListener("pointerleave", onLeave)
        worker.terminate()
        canvas.remove()
      }
    })().catch(() => {
      // Sin WebGL o sin imagen: se queda la foto.
      setLoading3d(false)
    })

    return () => {
      cancelAnimationFrame(loadingFrame)
      disposed = true
      window.clearTimeout(settle)
      setSettled(false)
      cleanup()
      // En calma vuelve la foto.
      setReady(false)
      setLoading3d(false)
    }
  }, [calm])

  return (
    <div
      ref={wrapRef}
      className={cn("surface-dark group/hero relative rounded-xl", className)}
      // Sin fondo propio: al irse la foto, las partículas quedan sobre la página.
      style={{ backgroundColor: "transparent" }}
    >
      <div
        aria-hidden="true"
        className={cn(
          "halo-signal pointer-events-none absolute -inset-[15%] transition-opacity duration-700",
          ready && !settled && "opacity-0",
          settled && "pointer-fine:group-hover/hero:opacity-0"
        )}
      />
      <SmartImage
        src={rata}
        alt="Retrato de estudio de una rata parda con la mirada alzada, sobre un fondo oscuro."
        fill
        priority
        sizes="(min-width: 1024px) 42vw, (min-width: 768px) 75vw, 100vw"
        className={cn(
          "rounded-xl object-cover object-[60%_50%] transition-opacity duration-700 ease-out",
          ready && !settled && "opacity-0",
          settled && "pointer-fine:group-hover/hero:opacity-0"
        )}
      />
      {loading3d ? (
        <div className="neu-d-sm absolute bottom-4 left-4 z-10 flex items-center gap-2.5 rounded-full px-4 py-2 text-sm font-bold text-cloud/90">
          <Spinner
            label="Preparando la vista 3D"
            className="size-4 text-signal"
          />
          <span aria-hidden="true">Preparando vista 3D</span>
        </div>
      ) : null}
      <div
        ref={holderRef}
        aria-hidden="true"
        className={cn(
          // Algo mayor que la foto: los bigotes no se cortan en el borde.
          "pointer-events-none absolute -inset-[9%] size-[118%] max-w-none transition-opacity duration-700",
          ready && !settled ? "opacity-100" : "opacity-0",
          settled && "pointer-fine:group-hover/hero:opacity-100"
        )}
      />
    </div>
  )
}
