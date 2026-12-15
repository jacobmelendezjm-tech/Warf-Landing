"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Puntos de un carrusel con scroll-snap (móvil y tableta). Siguen la
 * tarjeta visible y, al pulsarlos, la llevan al centro.
 */
export function SnapDots({
  targetId,
  count,
  label,
  className,
}: {
  targetId: string
  count: number
  label: string
  className?: string
}) {
  const [active, setActive] = React.useState(0)

  React.useEffect(() => {
    const list = document.getElementById(targetId)
    if (!list) return
    let frame = 0
    // Activa la tarjeta cuyo centro está más cerca del centro visible.
    const update = () => {
      frame = 0
      const mid = list.scrollLeft + list.clientWidth / 2
      let best = 0
      let bestDist = Infinity
      Array.from(list.children).forEach((c, i) => {
        const el = c as HTMLElement
        const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid)
        if (d < bestDist) {
          bestDist = d
          best = i
        }
      })
      setActive(best)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    onScroll()
    list.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(frame)
      list.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [targetId])

  const goTo = (i: number) => {
    const list = document.getElementById(targetId)
    const card = list?.children[i] as HTMLElement | undefined
    if (!list || !card) return
    list.scrollTo({
      left: card.offsetLeft - (list.clientWidth - card.offsetWidth) / 2,
      behavior: "smooth",
    })
  }

  return (
    <div
      className={cn(
        "neu-inset mx-auto flex w-fit items-center gap-1 rounded-full px-2 py-1",
        className
      )}
    >
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => goTo(i)}
          aria-label={`${label} ${i + 1} de ${count}`}
          aria-current={i === active ? "true" : undefined}
          className="flex size-8 items-center justify-center rounded-full"
        >
          <span
            className={cn(
              "block h-1.5 rounded-full transition-all duration-500",
              i === active ? "w-5 bg-signal" : "w-1.5 bg-obsidian/30"
            )}
          />
        </button>
      ))}
    </div>
  )
}
