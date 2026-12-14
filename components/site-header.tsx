"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRightIcon, MenuIcon, XIcon } from "lucide-react"

import { Logo } from "@/components/logo"
import { buttonVariants } from "@/components/ui/button"
import { navLinks } from "@/lib/site"
import { cn } from "@/lib/utils"

export function SiteHeader() {
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-obsidian/92 backdrop-blur-md">
      <a
        href="#contenido"
        className="sr-only z-50 rounded-md bg-cloud px-4 py-2 font-bold text-obsidian focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
      >
        Saltar al contenido
      </a>
      <div className="container-warf flex h-18 items-center justify-between gap-6">
        {/* Espacio de seguridad alrededor del logotipo: py-2 + px-1. */}
        <Link
          href="/"
          className="rounded-md px-1 py-2"
          aria-label="WARF, ir al inicio"
        >
          <Logo width={148} priority />
        </Link>

        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-8">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="rounded-sm text-sm font-bold text-cloud/80 transition-colors hover:text-cloud"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/#inscripcion"
            className={cn(
              buttonVariants({ size: "lg" }),
              "hidden sm:inline-flex"
            )}
          >
            Únete gratis
            <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-lg border border-border md:hidden"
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
        className="border-t border-border md:hidden"
      >
        <ul className="container-warf flex flex-col py-4">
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
