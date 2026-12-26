"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowRightIcon, MenuIcon, XIcon } from "lucide-react"

import { Logo } from "@/components/logo"
import { buttonVariants } from "@/components/ui/button"
import { scrollToTop } from "@/lib/scroll"
import { navLinks } from "@/lib/site"
import { ThemeToggle } from "@/components/theme-toggle"
import { cn } from "@/lib/utils"

export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = React.useState(false)
  const [scrolled, setScrolled] = React.useState(false)
  const [active, setActive] = React.useState<string | null>(null)
  const barRef = React.useRef<HTMLSpanElement>(null)

  // Progreso de lectura y cabecera compacta al bajar.
  React.useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? window.scrollY / max : 0
      barRef.current?.style.setProperty("transform", `scaleX(${p})`)
      setScrolled(window.scrollY > 24)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])

  // Sección activa en el menú.
  React.useEffect(() => {
    // Todas las secciones, estén o no en el menú: al llegar a una que no
    // está (p. ej. la inscripción), deja de marcarse la anterior.
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("#contenido > section")
    )
    if (!sections.length) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) setActive(e.target.id || null)
      },
      { rootMargin: "-45% 0px -50% 0px" }
    )
    sections.forEach((el) => io.observe(el))
    // Los paseos de animales no son de ninguna sección: desmarcan el menú.
    document.querySelectorAll(".walk").forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  // En la portada, el logotipo sube al principio; en otra página, lleva a ella.
  const onLogo = (e: React.MouseEvent) => {
    setOpen(false)
    if (pathname !== "/" || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return
    e.preventDefault()
    if (window.location.hash) window.history.replaceState(null, "", "/")
    scrollToTop()
  }

  return (
    <header
      data-scrolled={scrolled || undefined}
      className="sticky top-0 z-40 border-b border-transparent bg-obsidian/70 backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color] duration-500 data-scrolled:border-border data-scrolled:bg-obsidian/95"
    >
      <span
        ref={barRef}
        aria-hidden="true"
        className="absolute inset-x-0 bottom-[-1px] h-px origin-left scale-x-0 bg-signal"
      />
      <a
        href="#contenido"
        className="sr-only z-50 rounded-md bg-cloud px-4 py-2 font-bold text-obsidian focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
      >
        Saltar al contenido
      </a>
      <div
        className={cn(
          "container-warf flex items-center justify-between gap-4 transition-[height] duration-500 sm:gap-6",
          scrolled ? "h-16" : "h-18"
        )}
      >
        {/* Espacio de seguridad alrededor del logotipo: py-2 + px-1. */}
        <Link
          href="/"
          onClick={onLogo}
          className="rounded-md px-1 py-2"
          aria-label="WARF, ir al inicio"
        >
          <Logo width={148} priority />
        </Link>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={
                    active === l.href.split("#")[1] ? "true" : undefined
                  }
                  className="relative rounded-sm py-1 text-sm font-bold text-cloud/80 transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-signal after:transition-transform after:duration-500 hover:text-cloud hover:after:scale-x-100 aria-[current]:text-cloud aria-[current]:after:scale-x-100"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3 sm:gap-5">
          <div className="hidden sm:flex">
            <ThemeToggle />
          </div>
          <Link
            href="/#inscripcion"
            data-magnetic
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-11 max-[359px]:hidden sm:h-10"
            )}
          >
            Únete gratis
            <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-lg border border-border lg:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? (
              <XIcon aria-hidden="true" />
            ) : (
              <MenuIcon aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <nav
        id="menu-movil"
        aria-label="Menú móvil"
        hidden={!open}
        className="border-t border-border lg:hidden"
      >
        <ul className="container-warf flex flex-col py-4">
          <li className="mb-2 flex items-center justify-between border-b border-border pb-4 sm:hidden">
            <span className="text-cloud/80">Apariencia</span>
            <ThemeToggle />
          </li>
          {navLinks.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={() => setOpen(false)}
                className="block rounded-md py-3 text-lg font-bold"
              >
                {l.label}
              </Link>
            </li>
          ))}
          <li className="pt-3">
            <Link
              href="/#inscripcion"
              onClick={() => setOpen(false)}
              className={cn(buttonVariants({ size: "xl" }), "w-full")}
            >
              Únete gratis
              <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  )
}
