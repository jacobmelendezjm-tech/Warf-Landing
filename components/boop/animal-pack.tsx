"use client"

import * as React from "react"

import { isCalm } from "@/lib/motion"
import { cn } from "@/lib/utils"

import { AnimalFace, type AnimalHandle } from "./animal-face"
import { ANIMALS, type AnimalKind } from "./animal-parts"

const PACK: AnimalKind[] = [
  "rata",
  "cerdo",
  "vaca",
  "pollito",
  "zorro",
  "tigre",
  "husky",
  "conejo",
]
const GREETINGS = ["love", "wink", "bounce", "affirm"] as const

/**
 * La manada: ocho animales que siguen el puntero con la mirada. Al elegir
 * uno, saluda y «habla» en el bocadillo de arriba.
 */
export function AnimalPack({ className }: { className?: string }) {
  const refs = React.useRef<(AnimalHandle | null)[]>([])
  const [active, setActive] = React.useState(0)
  const current = ANIMALS[PACK[active]]

  function greet(i: number) {
    const el = refs.current[i]
    if (!el || isCalm() || typeof el.play !== "function") return
    void el.play(GREETINGS[i % GREETINGS.length])
  }

  return (
    <div className={cn("flex flex-col gap-10", className)}>
      <div className="glass relative rounded-2xl p-6 md:p-8">
        <div aria-live="polite">
          <p className="mb-2 text-sm font-bold text-cloud/70">{current.name}</p>
          <p
            key={active}
            className="flex min-h-[2lh] animate-in items-center text-2xl leading-tight font-black tracking-tight duration-500 fade-in slide-in-from-bottom-2 md:min-h-[1lh] md:text-4xl"
          >
            «{current.says}»
          </p>
        </div>
      </div>
      <ul className="grid grid-cols-4 gap-x-3 gap-y-6 lg:grid-cols-8 lg:gap-x-5">
        {PACK.map((kind, i) => (
          <li key={kind}>
            <button
              type="button"
              aria-pressed={i === active}
              onPointerEnter={(e) => e.pointerType === "mouse" && greet(i)}
              onClick={() => {
                setActive(i)
                greet(i)
              }}
              className="group/pet relative flex w-full flex-col items-center gap-3 rounded-2xl pt-4 pb-2 text-sm font-bold text-cloud/70 transition-colors hover:text-cloud aria-pressed:text-cloud"
            >
              <span
                aria-hidden="true"
                className="absolute -top-10 left-1/2 hidden size-5 -translate-x-1/2 -translate-y-1/2 rotate-45 border-r border-b border-cloud/15 bg-[#1d1d1d] in-data-[theme=light]:bg-[#ebebeb] group-aria-pressed/pet:lg:block"
              />
              <span className="grid aspect-square w-full max-w-28 place-items-center transition-transform duration-500 ease-out group-hover/pet:-translate-y-1.5 group-aria-pressed/pet:-translate-y-1.5">
                <AnimalFace
                  kind={kind}
                  size={72}
                  className="pet-face"
                  ref={(el) => {
                    refs.current[i] = el
                  }}
                />
              </span>
              {ANIMALS[kind].name}
              <span
                aria-hidden="true"
                className="h-0.5 w-6 origin-center scale-x-0 bg-signal transition-transform duration-500 group-aria-pressed/pet:scale-x-100"
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
