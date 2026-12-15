"use client"

import * as React from "react"
import type { BoopFace as BoopFaceElement } from "boopface"
// Solo tipos: añade <boop-face> a JSX. No empaqueta nada.
import type {} from "boopface/react"
import { useCalm } from "@/lib/motion"

/**
 * Avatares boopface con pieles de animal (serie "pets" del catálogo).
 * Elegidas en blanco, gris y negro para respetar la paleta Obsidian/Cloud.
 */
export const ANIMALS = {
  gato: { skin: 2102, headShape: "cat" }, // gato blanco y negro
  atigrado: { skin: 2104, headShape: "cat" }, // atigrado plateado
  husky: { skin: 2108, headShape: "pillow" },
  dalmata: { skin: 2110, headShape: "pillow" },
} as const

export type AnimalKind = keyof typeof ANIMALS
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
    const a = ANIMALS[kind]
    const el = React.useRef<BoopFaceElement>(null)
    const [ready, setReady] = React.useState(false)
    const calm = useCalm()

    // Los métodos (play, startWaiting…) solo existen una vez definido el tag.
    React.useImperativeHandle(ref, () => (ready ? el.current : null) as BoopFaceElement, [ready])

    // Atributos, no props: React 19 asigna props como propiedades en los
    // elementos ya definidos y algunas de boopface son de solo lectura.
    React.useLayoutEffect(() => {
      const node = el.current
      if (!node) return
      const attrs: Record<string, string> = {
        size: String(size),
        view: "3d",
        skin: String(a.skin),
        "head-shape": a.headShape,
        antenna: "false",
        motion: calm ? "reduce" : "full",
        "auto-sleep": "0",
      }
      for (const [k, v] of Object.entries(attrs))
        if (node.getAttribute(k) !== v) node.setAttribute(k, v)
    }, [size, a.skin, a.headShape, calm])

    React.useEffect(() => {
      let alive = true
      loadBoopFace().then(
        () => alive && setReady(true),
        (e) => console.warn(e)
      )
      return () => {
        alive = false
      }
    }, [])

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
