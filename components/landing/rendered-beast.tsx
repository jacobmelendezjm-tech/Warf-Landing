"use client"

import * as React from "react"

import {
  ART,
  CALL_FRAMES,
  TURN_FRAMES,
  WALK_FRAMES,
  type Beast,
} from "@/lib/beasts"
import { useCalm } from "@/lib/motion"

/** Qué hace el animal en este instante. */
export type BeastPose = {
  /** 1: hacia delante; -1: de regreso. */
  way: number
  /** Punto del ciclo de paso (distancia / zancada). */
  phase: number
  /** 0..1: el gesto final (alzar la cabeza, rugir, aullar). */
  call: number
  /** 0..1 mientras da media vuelta; null si camina. */
  turn: number | null
}

const TURN = WALK_FRAMES + CALL_FRAMES
const BACK = TURN + TURN_FRAMES
const TOTAL = BACK + WALK_FRAMES
/** De uno en cuatro y luego los intermedios: se mueve cuanto antes. */
const spread = (from: number, to: number) =>
  [0, 2, 1, 3].flatMap((o) =>
    Array.from({ length: (to - from) / 4 }, (_, i) => from + i * 4 + o)
  )
// Primero la ida; la media vuelta y el regreso, después.
const ORDER = [...spread(0, TURN), ...spread(TURN, TOTAL)]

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
    const need = Math.min(
      beast.width,
      Math.round(canvas!.clientWidth * Math.min(window.devicePixelRatio, 2))
    )
    const folder = `/${beast.name}/${need > 800 ? beast.width : 800}`
    const queue = [...ORDER]
    const worker = async () => {
      for (let i = queue.shift(); i !== undefined; i = queue.shift()) {
        const file = `${folder}/${String(i).padStart(2, "0")}.avif${ART}`
        const res = await fetch(file, { signal: abort.signal })
        if (!res.ok) throw new Error(file)
        // Al tamaño en que se ve: son muchos y ocupan memoria.
        const [l, , r] = beast.boxes[i]
        const bitmap = await createImageBitmap(await res.blob(), {
          resizeWidth: Math.max(1, Math.round((r - l) * need)),
          resizeQuality: "high",
        })
        if (abort.signal.aborted) bitmap.close()
        else frames[i] = bitmap
      }
    }
    await Promise.all(Array.from({ length: 6 }, worker))
  }

  /** El fotograma pedido o, si aún no está, el más parecido de su tramo. */
  const pick = (i: number) => {
    if (i >= WALK_FRAMES && i < TURN) {
      for (let k = i; k >= WALK_FRAMES; k--) if (frames[k]) return k
      i = 0
    }
    const from = i < WALK_FRAMES ? 0 : i < BACK ? TURN : BACK
    const size = from === TURN ? TURN_FRAMES : WALK_FRAMES
    for (let d = 0; d < size; d++)
      for (const k of [i - d, i + d]) {
        // El paso es un ciclo; la vuelta, no.
        const n =
          from === TURN ? k : from + ((((k - from) % size) + size) % size)
        if (n >= from && n < from + size && frames[n]) return n
      }
    return -1
  }

  /** ¿Se puede dar ya la vuelta? Basta con uno de cada cuatro. */
  const canTurn = () => {
    for (let i = TURN; i < TOTAL; i += 4) if (!frames[i]) return false
    return true
  }

  let shown = -1
  const paint = ({ way, phase, call, turn }: BeastPose) => {
    if (!canvas || !ctx) return
    if (!started) {
      started = true
      load().catch(() => {})
    }
    const step = Math.min(
      Math.floor((phase - Math.floor(phase)) * WALK_FRAMES),
      WALK_FRAMES - 1
    )
    const i = pick(
      turn !== null
        ? TURN + Math.round(turn * (TURN_FRAMES - 1))
        : call > 0.04
          ? WALK_FRAMES + Math.round(call * (CALL_FRAMES - 1))
          : (way < 0 ? BACK : 0) + step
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
  return { paint, stop, canTurn }
}

/** La sombra de cada fotograma, en una lámina de 4 × 26. */
const shadowCell = (i: number) =>
  `${((i % 4) / 3) * 100}% ${(Math.floor(i / 4) / 25) * 100}%`

/** Animal modelado en 3D y pintado con Blender (scripts/blender). */
export function RenderedBeast({ beast }: { beast: Beast }) {
  const calm = useCalm()
  return (
    <div className="beast-figure">
      <div
        className="beast-shadow"
        style={{
          backgroundImage: `url(/${beast.name}/sombra.webp${ART})`,
          backgroundPosition: shadowCell(calm === false ? 0 : TURN - 1),
        }}
      />
      {calm === false && <canvas />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/${beast.name}/${calm === false ? "foto" : "llamada"}.webp${ART}`}
        alt=""
        width={beast.width}
        height={beast.height}
      />
    </div>
  )
}
