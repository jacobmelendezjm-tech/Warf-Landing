"use client"

import * as React from "react"
import dynamic from "next/dynamic"

import { useNear } from "@/lib/lazy"

/** Carga el reproductor solo en el cliente, con skeleton mientras llega. */
const ManifestoPlayer = dynamic(() => import("./manifesto-player"), {
  ssr: false,
  loading: () => <Waiting />,
})

function Waiting() {
  return (
    <div
      aria-hidden="true"
      className="skeleton aspect-[1080/1240] w-full rounded-2xl border border-border md:aspect-[1920/900]"
    />
  )
}

/**
 * Manifiesto en vídeo. El texto completo está en la descripción accesible:
 * el vídeo no tiene audio ni información que no esté también en la página.
 */
export function Manifesto({ className }: { className?: string }) {
  const ref = React.useRef<HTMLElement>(null)
  const near = useNear(ref)
  return (
    <figure ref={ref} className={className} aria-labelledby="manifiesto-texto">
      {near ? <ManifestoPlayer /> : <Waiting />}
      <figcaption id="manifiesto-texto" className="sr-only">
        Manifiesto de WARF en vídeo, sin audio. La conciencia emerge de la vida.
        Una rata que explora vive su mundo a su manera. Un ciervo que se
        mantiene alerta siente lo que le pasa. Todo ser que siente merece
        respeto.
      </figcaption>
    </figure>
  )
}
