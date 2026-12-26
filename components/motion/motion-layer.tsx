"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import Lenis from "lenis"

import "@/components/home-bundle"
import { useCalm } from "@/lib/motion"
import { setSmoothScroll } from "@/lib/scroll"

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

/**
 * Capa de movimiento de la landing.
 *
 * Las secciones son componentes de servidor y solo declaran atributos
 * `data-*`; aquí se les da vida. Sin JavaScript, o en calma (interruptor de
 * la cabecera o «reducir movimiento» del sistema), no se aplica nada: el contenido se ve completo y estático.
 *
 *   data-split[="load"]   titular que aparece línea a línea (al entrar / al cargar)
 *   data-enter            hijos de la portada que entran una vez al cargar
 *   data-words            párrafo que se ilumina palabra a palabra con el scroll
 *   data-expand           marco de foto que se abre a todo el ancho con el scroll
 *   data-parallax="0.2"   capa que se desplaza a otra velocidad dentro de su marco
 *   data-float3d          objeto que rota en perspectiva mientras pasa
 *   data-stack            lista de tarjetas que se apilan (escritorio)
 *   data-progress         línea que se llena con el scroll de su sección
 *   data-step             paso que se marca activo al cruzar el centro
 *   data-draw             iconos cuyo trazo se dibuja al aparecer
 *   data-tilt             tarjeta que se inclina en 3D con el cursor
 *   .spotlight            brillo que sigue al cursor
 *   data-magnetic         botón que se acerca un poco al cursor
 */
export function MotionLayer() {
  const pathname = usePathname()
  // null hasta hidratar; true = calma (interruptor o sistema).
  const calm = useCalm()

  // Scroll suave con Lenis, sincronizado con el reloj de GSAP.
  React.useEffect(() => {
    if (calm !== false) return
    const lenis = new Lenis({
      lerp: 0.1,
      anchors: { offset: -88 },
      autoRaf: false,
    })
    setSmoothScroll(lenis)
    lenis.on("scroll", ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      setSmoothScroll(null)
      lenis.destroy()
    }
  }, [calm])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(
        {
          desktop: "(min-width: 1024px)",
          fine: "(hover: hover) and (pointer: fine)",
        },
        (ctx) => {
          const { desktop, fine } = ctx.conditions as Record<string, boolean>
          if (calm !== false) return
          const cleanups: Array<() => void> = []
          const q = <T extends Element = HTMLElement>(sel: string) =>
            gsap.utils.toArray<T>(sel)

          /* Portada: entrada única al cargar. */
          q("[data-enter]").forEach((group) => {
            // El titular tiene su propia entrada (data-split="load").
            const items = Array.from(group.children).filter(
              (c) => !c.hasAttribute("data-split")
            )
            gsap.from(items, {
              y: 28,
              autoAlpha: 0,
              duration: 1.1,
              ease: "expo.out",
              stagger: 0.09,
              delay: 0.35,
            })
          })

          /* Titulares línea a línea, con máscara. */
          q("[data-split]").forEach((el) => {
            const onLoad = el.dataset.split === "load"
            SplitText.create(el, {
              aria: "none",
              type: "lines",
              mask: "lines",
              linesClass: "split-line",
              autoSplit: true,
              onSplit(self) {
                return gsap.from(self.lines, {
                  yPercent: 110,
                  duration: 1.15,
                  ease: "expo.out",
                  stagger: 0.09,
                  delay: onLoad ? 0.15 : 0,
                  scrollTrigger: onLoad
                    ? undefined
                    : { trigger: el, start: "top 88%", once: true },
                })
              },
            })
          })

          /* Párrafo que se ilumina palabra a palabra. */
          q("[data-words]").forEach((el) => {
            const split = SplitText.create(el, {
              aria: "none",
              type: "words",
            })
            gsap.fromTo(
              split.words,
              { opacity: 0.18 },
              {
                opacity: 1,
                ease: "none",
                stagger: 0.1,
                scrollTrigger: {
                  trigger: el,
                  start: "top 82%",
                  end: "bottom 50%",
                  scrub: true,
                },
              }
            )
          })

          /* Foto que se abre a todo el ancho. */
          q("[data-expand]").forEach((el) => {
            // data-expand="clip": solo recorta el marco (p. ej. un vídeo).
            const img =
              el.dataset.expand === "clip" ? null : el.querySelector("img")
            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: el,
                start: "top 92%",
                end: "center 55%",
                scrub: true,
              },
            })
            tl.fromTo(
              el,
              { clipPath: "inset(10% 22% 10% 22% round 28px)" },
              { clipPath: "inset(0% 0% 0% 0% round 12px)", ease: "none" }
            )
            if (img)
              tl.fromTo(img, { scale: 1.25 }, { scale: 1, ease: "none" }, 0)
          })

          /* Capas con parallax dentro de su marco. */
          q("[data-parallax]").forEach((el) => {
            const speed = parseFloat(el.dataset.parallax || "0.15")
            gsap.fromTo(
              el,
              { yPercent: -speed * 50 },
              {
                yPercent: speed * 50,
                ease: "none",
                scrollTrigger: {
                  trigger: el.parentElement,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              }
            )
          })

          /* Objeto en perspectiva que gira mientras pasa. */
          q("[data-float3d]").forEach((el) => {
            gsap.fromTo(
              el,
              { rotateX: 16, rotateY: -18, rotateZ: 2, y: 50 },
              {
                rotateX: -4,
                rotateY: 10,
                rotateZ: -1,
                y: -30,
                ease: "none",
                scrollTrigger: {
                  trigger: el,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              }
            )
          })

          /* Tarjetas apiladas: la anterior se aleja al llegar la siguiente. */
          if (desktop) {
            q("[data-stack]").forEach((list) => {
              const cards = Array.from(list.children) as HTMLElement[]
              cards.forEach((card, i) => {
                const next = cards[i + 1]
                if (!next) return
                gsap.fromTo(
                  card,
                  { scale: 1, filter: "brightness(1)" },
                  {
                    scale: 0.93,
                    filter: "brightness(0.94)",
                    ease: "none",
                    scrollTrigger: {
                      trigger: next,
                      start: "top bottom",
                      end: "top 30%",
                      scrub: true,
                    },
                  }
                )
              })
            })
          }

          /* Línea de progreso y pasos activos. */
          q("[data-progress]").forEach((el) => {
            gsap.fromTo(
              el,
              { scaleY: 0 },
              {
                scaleY: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: el.parentElement,
                  start: "top 60%",
                  end: "bottom 60%",
                  scrub: true,
                },
              }
            )
          })
          q("[data-step]").forEach((el) => {
            ScrollTrigger.create({
              trigger: el,
              start: "top 62%",
              end: "bottom 62%",
              toggleClass: { targets: el, className: "is-active" },
            })
          })

          /* Trazos que se dibujan. */
          q("[data-draw]").forEach((list) => {
            const paths = list.querySelectorAll<SVGGeometryElement>(
              "svg path, svg polyline, svg line"
            )
            paths.forEach((p) => {
              const len = p.getTotalLength()
              gsap.set(p, { strokeDasharray: len, strokeDashoffset: len })
            })
            gsap.to(paths, {
              strokeDashoffset: 0,
              duration: 0.9,
              ease: "power2.out",
              stagger: 0.12,
              scrollTrigger: { trigger: list, start: "top 80%", once: true },
            })
          })

          /* Puntero: inclinación 3D, brillo y botones magnéticos. */
          if (fine) {
            q("[data-tilt], .spotlight").forEach((el) => {
              const max = el.hasAttribute("data-tilt")
                ? parseFloat(el.dataset.tilt || "8")
                : 0
              const move = (e: PointerEvent) => {
                const r = el.getBoundingClientRect()
                const x = (e.clientX - r.left) / r.width
                const y = (e.clientY - r.top) / r.height
                el.style.setProperty("--mx", `${x * 100}%`)
                el.style.setProperty("--my", `${y * 100}%`)
                el.style.setProperty("--spot", "1")
                if (max) {
                  el.dataset.active = ""
                  el.style.setProperty("--rx", `${(0.5 - y) * max}deg`)
                  el.style.setProperty("--ry", `${(x - 0.5) * max}deg`)
                }
              }
              const leave = () => {
                el.style.setProperty("--spot", "0")
                el.style.setProperty("--rx", "0deg")
                el.style.setProperty("--ry", "0deg")
                delete el.dataset.active
              }
              el.addEventListener("pointermove", move)
              el.addEventListener("pointerleave", leave)
              cleanups.push(() => {
                el.removeEventListener("pointermove", move)
                el.removeEventListener("pointerleave", leave)
                leave()
              })
            })

            q("[data-magnetic]").forEach((el) => {
              const xTo = gsap.quickTo(el, "x", {
                duration: 0.5,
                ease: "power3",
              })
              const yTo = gsap.quickTo(el, "y", {
                duration: 0.5,
                ease: "power3",
              })
              const move = (e: PointerEvent) => {
                const r = el.getBoundingClientRect()
                xTo((e.clientX - (r.left + r.width / 2)) * 0.22)
                yTo((e.clientY - (r.top + r.height / 2)) * 0.3)
              }
              const leave = () => {
                xTo(0)
                yTo(0)
              }
              el.addEventListener("pointermove", move)
              el.addEventListener("pointerleave", leave)
              cleanups.push(() => {
                el.removeEventListener("pointermove", move)
                el.removeEventListener("pointerleave", leave)
              })
            })
          }

          return () => cleanups.forEach((fn) => fn())
        }
      )

      // Las fotos con carga diferida cambian la altura: recalcula al cargar.
      const refresh = () => ScrollTrigger.refresh()
      window.addEventListener("load", refresh)
      return () => {
        window.removeEventListener("load", refresh)
        mm.revert()
      }
    },
    { dependencies: [pathname, calm], revertOnUpdate: true }
  )

  return <div aria-hidden="true" className="grain" />
}
