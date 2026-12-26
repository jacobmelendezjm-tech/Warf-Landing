import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"

import "./globals.css"
import { CookieConsent } from "@/components/cookie-consent"
import { MotionLayer } from "@/components/motion/motion-layer"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { bootScript } from "@/lib/boot"
import { siteUrl } from "@/lib/site"
import { cn } from "@/lib/utils"

// Inter: 300 lectura · 700 subtítulos y CTA · 900 titulares (Brand Guidelines, pág. 4).
// next/font descarga la fuente al compilar y la sirve desde este mismo dominio.
const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "700", "900"],
  variable: "--font-sans",
  display: "swap",
  // Mientras llega, «Inter Espera» (globals.css) ocupa lo mismo en cada grosor.
  // La que genera Next solo ajusta un grosor y el titular cambiaba de altura.
  adjustFontFallback: false,
  fallback: ["Inter Espera", "Arial", "sans-serif"],
})

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "WARF · Comunidad por los derechos de los animales",
    template: "%s · WARF",
  },
  description:
    "WARF (World Animals Rights Foundation) defiende los derechos de los animales y la dignidad de toda vida consciente. Únete gratis y recibe información por correo.",
  openGraph: {
    title: "WARF · La vida consciente merece dignidad",
    description:
      "Únete gratis a una comunidad que defiende la dignidad de todos los seres vivos.",
    locale: "es_ES",
    type: "website",
    images: [
      {
        url: "/photos/rata.webp",
        width: 2000,
        height: 1904,
        alt: "Retrato de estudio de una rata",
      },
    ],
  },
}

export const viewport: Viewport = {
  themeColor: "#171717",
  colorScheme: "dark light",
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es"
      className={cn("dark", inter.variable)}
      suppressHydrationWarning
    >
      <head>
        {/* Fija movimiento y tema antes de pintar (ver lib/boot). */}
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="flex min-h-svh flex-col">
        {/* Primero en el DOM: el aviso de cookies es lo primero que alcanza el teclado. */}
        <CookieConsent />
        <SiteHeader />
        <main id="contenido" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <SiteFooter />
        <MotionLayer />
      </body>
    </html>
  )
}
