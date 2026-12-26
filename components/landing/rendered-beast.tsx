"use client"

import * as React from "react"

import { CALL_FRAMES, WALK_FRAMES, type Beast } from "@/lib/beasts"
import { useCalm } from "@/lib/motion"

import type { WalkState } from "./walk-scene"

const TOTAL = WALK_FRAMES + CALL_FRAMES
// Primero uno de cada cuatro, luego los intermedios: camina cuanto antes.
const ORDER = [0, 2, 1, 3].flatMap((o) =>
  Array.from({ length: TOTAL / 4 }, (_, i) => i * 4 + o)
)

/**
 * Descarga los fotogramas del animal y devuelve quien los pinta en el lienzo.
 * Mientras no llegan (o si algo falla) se queda la imagen quieta.
 */
export function playBeast(beast: Beast, root: Element) {
  const canvas = root.querySelector("canvas")
  const shadow = root.querySelector<HTMLElement>(".beast-shadow")
  const ctx = canvas?.getContext("2d")
  const frames: (ImageBitmap | undefined)[] = Array(TOTAL)
  const abort = new AbortController()

  let started = false
  const load = async () => {
    const need = canvas!.clientWidth * Math.min(window.devicePixelRatio, 2)
    const folder = `/${beast.name}/${need > 800 ? beast.width : 800}`
    const queue = [...ORDER]
    const worker = async () => {
      for (let i = queue.shift(); i !== undefined; i = queue.shift()) {
        const file = `${folder}/${String(i).padStart(2, "0")}.avif`
        const res = await fetch(file, { signal: abort.signal })
        if (!res.ok) throw new Error(file)
        const bitmap = await createImageBitmap(await res.blob())
        if (abort.signal.aborted) bitmap.close()
        else frames[i] = bitmap
      }
    }
    await Promise.all(Array.from({ length: 6 }, worker))
  }

  /** El fotograma pedido o, si aún no está, el más parecido. */
  const pick = (i: number) => {
    if (i >= WALK_FRAMES) {
      for (let k = i; k >= WALK_FRAMES; k--) if (frames[k]) return k
      i = 0
    }
    for (let d = 0; d <= WALK_FRAMES / 2; d++)
      for (const k of [i - d, i + d]) {
        const n = (k + WALK_FRAMES) % WALK_FRAMES
        if (frames[n]) return n
      }
    return -1
  }

  let shown = -1
  const paint = ({ phase, call }: WalkState) => {
    if (!canvas || !ctx) return
    if (!started) {
      started = true
      load().catch(() => {})
    }
    const step = Math.floor((phase - Math.floor(phase)) * WALK_FRAMES)
    const i = pick(
      call > 0.04
        ? WALK_FRAMES + Math.round(call * (CALL_FRAMES - 1))
        : Math.min(step, WALK_FRAMES - 1)
    )
    const bitmap = frames[i]
    if (!bitmap) return
    const width = Math.min(
      beast.width,
      Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio, 2))
    )
    if (canvas.width !== width) {
      canvas.width = width
      canvas.height = Math.round((width * beast.height) / beast.width)
      shown = -1
    }
    if (shown === i) return
    shown = i
    const [l, t, r, b] = beast.boxes[i]
    ctx.imageSmoothingQuality = "high"
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(
      bitmap,
      l * width,
      t * width,
      (r - l) * width,
      (b - t) * width
    )
    if (shadow) shadow.style.backgroundPosition = shadowCell(i)
    canvas.dataset.live = ""
  }

  const stop = () => {
    abort.abort()
    frames.forEach((f) => f?.close())
    if (canvas) delete canvas.dataset.live
  }
  return { paint, stop }
}

/** La sombra de cada fotograma, en una lámina de 4 × 11. */
const shadowCell = (i: number) =>
  `${((i % 4) / 3) * 100}% ${(Math.floor(i / 4) / 10) * 100}%`

/** Animal modelado en 3D y pintado con Blender (scripts/blender). */
export function RenderedBeast({ beast }: { beast: Beast }) {
  const calm = useCalm()
  return (
    <div className="beast-figure">
      <div
        className="beast-shadow"
        style={{
          backgroundImage: `url(/${beast.name}/sombra.webp)`,
          backgroundPosition: shadowCell(calm === false ? 0 : TOTAL - 1),
        }}
      />
      {calm === false && <canvas />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/${beast.name}/${calm === false ? "foto" : "llamada"}.webp`}
        alt=""
        width={beast.width}
        height={beast.height}
      />
    </div>
  )
}
