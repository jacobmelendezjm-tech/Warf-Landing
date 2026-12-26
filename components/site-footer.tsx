import Link from "next/link"

import { CookieSettingsButton } from "@/components/cookie-consent"
import { Logo } from "@/components/logo"
import { Separator } from "@/components/ui/separator"
import { legalLinks, navLinks } from "@/lib/site"

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-border bg-obsidian">
      <div className="container-warf flex flex-col gap-12 py-16">
        {/* Cierre tipográfico: la idea de la marca, a gran escala. */}
        <p
          data-split
          className="max-w-5xl pb-4 text-[clamp(2.5rem,7vw,6.5rem)] leading-[0.95] font-black tracking-tight text-cloud/90"
        >
          Todo ser que siente{" "}
          <span className="text-cloud/55">merece respeto.</span>
        </p>
        <div className="grid-warf">
          <div className="col-span-4 flex flex-col gap-5 md:col-span-8 lg:col-span-5">
            <div className="w-fit p-1">
              <Logo width={168} />
            </div>
            <p className="max-w-sm leading-relaxed text-muted-foreground">
              Una comunidad libre que defiende la dignidad de toda vida
              consciente.
            </p>
          </div>

          <nav
            aria-label="Secciones"
            className="col-span-2 md:col-span-3 lg:col-span-3"
          >
            <h2 className="eyebrow mb-4 text-cloud">La landing</h2>
            <ul className="flex flex-col gap-3">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="rounded-sm text-muted-foreground hover:text-cloud"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/#inscripcion"
                  className="rounded-sm text-muted-foreground hover:text-cloud"
                >
                  Inscripción
                </Link>
              </li>
              <li>
                <Link
                  href="/sobre-warf"
                  className="rounded-sm text-muted-foreground hover:text-cloud"
                >
                  Sobre WARF
                </Link>
              </li>
              <li>
                <Link
                  href="/baja"
                  className="rounded-sm text-muted-foreground hover:text-cloud"
                >
                  Darse de baja
                </Link>
              </li>
            </ul>
          </nav>

          <nav
            aria-label="Información legal"
            className="col-span-2 md:col-span-5 lg:col-span-4"
          >
            <h2 className="eyebrow mb-4 text-cloud">Legal</h2>
            <ul className="flex flex-col gap-3">
              {legalLinks.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="rounded-sm text-muted-foreground hover:text-cloud"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <CookieSettingsButton className="rounded-sm text-left text-muted-foreground underline underline-offset-4 hover:text-cloud" />
              </li>
            </ul>
          </nav>
        </div>

        <Separator />

        <div className="flex flex-col gap-3 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>© 2026 World Animals Rights Foundation (WARF).</p>
          <p>
            Prototipo académico · DAW2 · Datos oficiales pendientes de
            confirmar.
          </p>
        </div>
      </div>
    </footer>
  )
}
