"use client"

import * as React from "react"
import type { BoopFace as BoopFaceElement } from "boopface"
// Solo tipos: añade <boop-face> a JSX. No empaqueta nada.
import type {} from "boopface/react"
import { useNear } from "@/lib/lazy"
import { useCalm } from "@/lib/motion"

import {
  ANIMALS,
  dressAnimal,
  type AnimalKind,
  type AnimalSpec,
} from "./animal-parts"

/**
 * Avatares boopface vestidos de animal: color propio, orejas, hocico y
 * bigotes (ver animal-parts.ts). Son el toque de color de la web; el resto
 * de la interfaz sigue en Obsidian, Cloud y Signal Red.
 */
export type { AnimalKind }
export type AnimalHandle = BoopFaceElement

// El runtime se sirve tal cual desde /public (ver scripts/vendor-boopface.mjs):
// carga sus piezas con import.meta.url y el empaquetador no puede resolverlas.
const SRC = "/vendor/boopface/boopface.js"
let loading: Promise<void> | null = null
function loadBoopFace() {
  if (loading) return loading
  if (customElements.get("boop-face")) return (loading = Promise.resolve())
  loading = new Promise<void>((resolve, reject) => {
    const s = document.createElement("script")
    s.type = "module"
    s.src = SRC
    s.onerror = () => reject(new Error("boopface no ha cargado"))
    document.head.appendChild(s)
    customElements.whenDefined("boop-face").then(() => resolve())
  })
  return loading
}

type Props = {
  kind: AnimalKind
  size?: number
  className?: string
}

/** Decorativo: los lectores de pantalla lo ignoran. */
export const AnimalFace = React.forwardRef<BoopFaceElement | null, Props>(
  function AnimalFace({ kind, size = 96, className }, ref) {
    const a: AnimalSpec = ANIMALS[kind]
    const el = React.useRef<BoopFaceElement>(null)
    const [ready, setReady] = React.useState(false)
    const calm = useCalm()
    const near = useNear(el)

    // Los métodos (play, startWaiting…) solo existen una vez definido el tag.
    React.useImperativeHandle(
      ref,
      () => (ready ? el.current : null) as BoopFaceElement,
      [ready]
    )

    // Atributos, no props: React 19 asigna props como propiedades en los
    // elementos ya definidos y algunas de boopface son de solo lectura.
    React.useLayoutEffect(() => {
      const node = el.current
      if (!node) return
      const attrs: Record<string, string> = {
        size: String(size),
        view: "2d",
        "head-shape": a.shape,
        antenna: "false",
        motion: calm ? "reduce" : "full",
        "auto-sleep": "0",
      }
      if (a.skin) attrs.skin = String(a.skin)
      if (a.color) attrs.color = a.color
      if (a.eyes) attrs["eye-color"] = a.eyes
      for (const [k, v] of Object.entries(attrs))
        if (node.getAttribute(k) !== v) node.setAttribute(k, v)
    }, [size, a, calm])

    React.useEffect(() => {
      if (!near) return
      let alive = true
      loadBoopFace().then(
        () => alive && setReady(true),
        (e) => console.warn(e)
      )
      return () => {
        alive = false
      }
    }, [near])

    // Orejas, hocico y bigotes. Dan relieve a la vista 2D, que es la única
    // que admite dibujar dentro de la cabeza.
    React.useEffect(() => {
      const node = el.current
      if (!ready || !node) return
      let undress = () => {}
      const frame = requestAnimationFrame(() => {
        undress = dressAnimal(node, a)
      })
      return () => {
        cancelAnimationFrame(frame)
        undress()
      }
    }, [ready, a])

    return (
      <boop-face
        ref={el}
        aria-hidden="true"
        className={className}
        style={{ width: size, height: size, display: "inline-block" }}
      />
    )
  }
)
