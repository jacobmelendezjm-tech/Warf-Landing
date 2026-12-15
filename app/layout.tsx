import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"

import "./globals.css"
import { CookieConsent } from "@/components/cookie-consent"
import { MotionLayer } from "@/components/motion/motion-layer"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { motionBootScript } from "@/lib/motion-boot"
import { cn } from "@/lib/utils"

// Inter: 300 lectura · 700 subtítulos y CTA · 900 titulares (Brand Guidelines, pág. 4).
// next/font descarga la fuente al compilar y la sirve desde este mismo dominio.
const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "700", "900"],
  variable: "--font-sans",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://warf-landing.vercel.app"),
  title: {
    default: "WARF · La vida consciente merece dignidad",
    template: "%s · WARF",
  },
  description:
    "WARF (World Animals Rights Foundation) defiende la dignidad de todos los seres vivos. Únete gratis a su comunidad y recibe información por correo. Sin cuotas ni compromisos.",
  openGraph: {
    title: "WARF · La vida consciente merece dignidad",
    description:
      "Únete gratis a una comunidad que defiende la dignidad de todos los seres vivos.",
    locale: "es_ES",
    type: "website",
    images: [
      {
        url: "/photos/rata.webp",
        width: 832,
        height: 792,
        alt: "Retrato de estudio de una rata",
      },
    ],
  },
}

export const viewport: Viewport = {
  themeColor: "#171717",
  colorScheme: "dark",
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
        {/* Fija la preferencia de movimiento antes de pintar (ver lib/motion). */}
        <script dangerouslySetInnerHTML={{ __html: motionBootScript }} />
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
