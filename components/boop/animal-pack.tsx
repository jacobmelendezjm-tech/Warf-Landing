"use client"

import * as React from "react"

import { AnimalFace, type AnimalHandle, type AnimalKind } from "./animal-face"

const PACK: AnimalKind[] = ["gato", "husky", "atigrado", "dalmata"]
const GREETINGS = ["love", "wink", "bounce", "affirm"] as const

/**
 * La manada: cuatro animales que siguen el puntero con la mirada.
 * Al pasar por encima saludan; se pueden acariciar. Puramente decorativo.
 */
export function AnimalPack({ className }: { className?: string }) {
  const refs = React.useRef<(AnimalHandle | null)[]>([])

  function greet(i: number) {
    const el = refs.current[i]
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return
    void el.play(GREETINGS[i % GREETINGS.length])
  }

  return (
    <div aria-hidden="true" className={className}>
      <ul className="flex items-end gap-3 sm:gap-6">
        {PACK.map((kind, i) => (
          <li
            key={kind}
            onPointerEnter={() => greet(i)}
            className="neu-d-sm grid size-[4.75rem] place-items-center rounded-full sm:size-28"
          >
            <div className="sm:scale-[1.3]">
              <AnimalFace
                kind={kind}
                size={68}
                ref={(el) => {
                  refs.current[i] = el
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
