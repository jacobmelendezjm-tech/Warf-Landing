"use client"

import * as React from "react"

import { isCalm } from "@/lib/motion"

import { AnimalFace, type AnimalHandle } from "./animal-face"

/** El husky de las preguntas: se queda pensando cuando pasas por encima. */
export function FaqPet() {
  const ref = React.useRef<AnimalHandle>(null)

  return (
    <span
      aria-hidden="true"
      onPointerEnter={() => {
        const el = ref.current
        if (el && !isCalm() && typeof el.play === "function")
          void el.play("think")
      }}
      className="neu-d-sm grid size-16 shrink-0 place-items-center rounded-full"
    >
      <AnimalFace ref={ref} kind="husky" size={52} />
    </span>
  )
}
