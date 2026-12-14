"use client"

import * as React from "react"
import Link from "next/link"
import { Analytics } from "@vercel/analytics/next"
import { CookieIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import {
  closeCookieSettings,
  openCookieSettings,
  saveConsent,
  useConsent,
} from "@/lib/consent"

export function CookieConsent() {
  const { consent, settingsOpen, ready } = useConsent()
  const showBanner = ready && consent === null && !settingsOpen

  return (
    <>
      {/* Medición de audiencia: solo se carga con permiso expreso. */}
      {consent?.analytics ? <Analytics /> : null}

      {showBanner ? (
        <section
          role="region"
          aria-labelledby="cookie-title"
          className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-xl border border-border bg-[#1c1c1c] p-4 shadow-2xl sm:inset-x-6 sm:bottom-6 sm:p-6"
        >
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <CookieIcon
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-cloud"
              />
              <div className="flex flex-col gap-2">
                <h2
                  id="cookie-title"
                  className="text-lg font-bold tracking-normal"
                >
                  Tú decides sobre las cookies
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Usamos una cookie técnica para recordar esta elección y, solo
                  si lo aceptas, una medición de audiencia anónima. Sin
                  publicidad ni seguimiento entre sitios. Puedes cambiarlo
                  cuando quieras desde el pie de página.{" "}
                  <Link
                    href="/cookies"
                    className="font-bold text-cloud underline underline-offset-4"
                  >
                    Política de cookies
                  </Link>
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <Button
                variant="cloud"
                size="lg"
                onClick={() => saveConsent(false)}
              >
                Rechazar
              </Button>
              <Button
                variant="cloud"
                size="lg"
                onClick={() => saveConsent(true)}
              >
                Aceptar
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={openCookieSettings}
                className="col-span-2 sm:col-span-1"
              >
                Configurar
              </Button>
            </div>
          </div>
        </section>
      ) : null}

      <CookieSettingsDialog
        key={settingsOpen ? "abierto" : "cerrado"}
        open={settingsOpen}
        initialAnalytics={consent?.analytics ?? false}
      />
    </>
  )
}

function CookieSettingsDialog({
  open,
  initialAnalytics,
}: {
  open: boolean
  initialAnalytics: boolean
}) {
  // Se remonta al abrir (key), así parte siempre de la preferencia guardada.
  const [analytics, setAnalytics] = React.useState(initialAnalytics)

  return (
    <Dialog open={open} onOpenChange={(next) => !next && closeCookieSettings()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            Preferencias de cookies
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Elige qué permites. Las cookies opcionales están desactivadas hasta
            que las actives. Más detalle en la{" "}
            <Link href="/cookies" onClick={closeCookieSettings}>
              Política de cookies
            </Link>
            .
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col divide-y divide-border rounded-lg border border-border">
          <div className="flex items-start justify-between gap-4 p-4">
            <div className="flex flex-col gap-1">
              <p id="ck-tecnicas" className="font-bold">
                Técnicas (necesarias)
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Guardan tu elección sobre cookies (<code>warf_consent</code>, 6
                meses). Sin ellas no podríamos respetar tu decisión.
              </p>
            </div>
            <Switch checked disabled aria-labelledby="ck-tecnicas" />
          </div>
          <div className="flex items-start justify-between gap-4 p-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="ck-analitica" className="font-bold">
                Medición de audiencia (opcional)
              </label>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Vercel Web Analytics: cuenta visitas de forma agregada y sin
                identificarte. Nos ayuda a mejorar la claridad de la página.
              </p>
            </div>
            <Switch
              id="ck-analitica"
              checked={analytics}
              onCheckedChange={(v) => setAnalytics(Boolean(v))}
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:justify-between">
          <div className="grid grid-cols-2 gap-2">
            <Button variant="cloud" onClick={() => saveConsent(false)}>
              Rechazar todo
            </Button>
            <Button variant="cloud" onClick={() => saveConsent(true)}>
              Aceptar todo
            </Button>
          </div>
          <Button variant="outline" onClick={() => saveConsent(analytics)}>
            Guardar mi selección
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={openCookieSettings} className={className}>
      Configurar cookies
    </button>
  )
}
