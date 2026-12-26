"use client"

import * as React from "react"
import Image from "next/image"

import { isCalm } from "@/lib/motion"
import ciervo from "@/public/photos/ciervo.webp"

/**
 * Fondo de la inscripción: el ciervo a sangre.
 * Con el ratón, la foto se desplaza un poco en sentido contrario (paralaje),
 * sobre la propiedad `translate` para no pisar el paralaje de scroll de GSAP
 * (que usa `transform`). En calma o en táctil se queda quieta.
 */
export function SignupBackdrop() {
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const el = ref.current
    const section = el?.closest("section")
    if (!el || !section) return
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return

    let raf = 0
    const onMove = (e: PointerEvent) => {
      if (isCalm()) return
      const r = section.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--px", x.toFixed(3))
        el.style.setProperty("--py", y.toFixed(3))
      })
    }
    const onLeave = () => {
      el.style.setProperty("--px", "0")
      el.style.setProperty("--py", "0")
    }
    section.addEventListener("pointermove", onMove)
    section.addEventListener("pointerleave", onLeave)
    return () => {
      cancelAnimationFrame(raf)
      section.removeEventListener("pointermove", onMove)
      section.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10">
      <div data-parallax="0.2" className="absolute inset-x-0 -inset-y-[12%]">
        <div
          ref={ref}
          className="absolute -inset-[4%] [translate:calc(var(--px,0)*-28px)_calc(var(--py,0)*-18px)] transition-[translate] duration-700 ease-out"
        >
          <Image
            src={ciervo}
            alt=""
            fill
            sizes="100vw"
            quality={90}
            className="object-cover object-[30%_50%] opacity-60"
            placeholder="blur"
          />
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-l from-obsidian via-obsidian/75 to-obsidian/35" />
      <div className="absolute inset-0 bg-gradient-to-b from-obsidian via-transparent to-obsidian" />
    </div>
  )
}
