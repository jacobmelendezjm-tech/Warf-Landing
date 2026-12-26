import type { Metadata } from "next"
import Link from "next/link"

import { CookieSettingsButton } from "@/components/cookie-consent"
import { LegalPage } from "@/components/legal-page"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = {
  alternates: { canonical: "/cookies" },
  title: "Política de cookies",
  description:
    "Qué cookies usa la web de WARF, para qué y cómo cambiar tus preferencias.",
}

const rows = [
  {
    name: "warf_consent",
    owner: "WARF (propia)",
    type: "Técnica · necesaria",
    purpose: "Recordar si aceptas o rechazas la medición de audiencia.",
    duration: "6 meses",
  },
  {
    name: "warf-theme",
    owner: "WARF (propia)",
    type: "Técnica · necesaria",
    purpose:
      "Recordar si prefieres el modo claro u oscuro. Se guarda en tu navegador solo si usas el interruptor.",
    duration: "Hasta que borres los datos del sitio",
  },
  {
    name: "Vercel Web Analytics",
    owner: "Vercel Inc. (tercero)",
    type: "Analítica · opcional",
    purpose:
      "Contar visitas y páginas vistas de forma agregada. No instala cookies ni identifica a las personas.",
    duration: "No almacena nada en tu dispositivo",
  },
]

export default function Page() {
  return (
    <LegalPage
      current="/cookies"
      title="Política de cookies"
      intro="Usamos lo mínimo. Una cookie técnica para recordar tu decisión y, solo si la aceptas, una medición de audiencia anónima. Sin publicidad y sin seguimiento entre sitios."
    >
      <h2>1. Qué son las cookies</h2>
      <p>
        Son pequeños archivos que una web guarda en tu navegador para recordar
        información entre visitas. Tecnologías parecidas, como los scripts de
        medición, se rigen por las mismas reglas: las que no son necesarias
        requieren tu permiso previo (artículo 22.2 de la LSSI).
      </p>

      <h2>2. Qué usamos en esta web</h2>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[640px] text-left text-base">
          <caption className="sr-only">
            Cookies y tecnologías utilizadas
          </caption>
          <thead>
            <tr className="border-b border-border">
              {["Nombre", "Titular", "Tipo", "Finalidad", "Duración"].map(
                (h) => (
                  <th key={h} scope="col" className="p-4 font-bold text-cloud">
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.name}
                className="border-b border-border align-top last:border-0"
              >
                <td className="p-4 font-bold text-cloud">
                  <code>{r.name}</code>
                </td>
                <td className="p-4">{r.owner}</td>
                <td className="p-4">{r.type}</td>
                <td className="p-4">{r.purpose}</td>
                <td className="p-4">{r.duration}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        La medición de audiencia está <strong>desactivada por defecto</strong> y
        solo se carga si la aceptas. Si la rechazas, la web funciona exactamente
        igual.
      </p>

      <h2>3. Cómo gestionar tus preferencias</h2>
      <p>
        La primera vez que visitas la web te mostramos un aviso con tres
        opciones con el mismo peso: <strong>Aceptar</strong>,{" "}
        <strong>Rechazar</strong> y <strong>Configurar</strong>. Puedes cambiar
        tu decisión cuando quieras desde el enlace «Configurar cookies» del pie
        de página o desde aquí:
      </p>
      <p>
        <CookieSettingsButton
          className={buttonVariants({ size: "lg", variant: "cloud" })}
        />
      </p>
      <p>
        También puedes borrar o bloquear las cookies desde la configuración de
        tu navegador. Si borras <code>warf_consent</code>, volveremos a
        preguntarte.
      </p>

      <h2>4. El consentimiento para recibir correos va aparte</h2>
      <p>
        Aceptar o rechazar cookies no te inscribe en nada. El permiso para
        recibir información por correo se da únicamente en el formulario de
        inscripción, marcando su casilla. Más detalle en la{" "}
        <Link href="/privacidad">Política de privacidad</Link>.
      </p>

      <h2>5. Más información</h2>
      <p>
        Esta política sigue la{" "}
        <a
          href="https://www.aepd.es/guias/guia-cookies.pdf"
          rel="noopener noreferrer"
          target="_blank"
        >
          Guía sobre el uso de las cookies de la AEPD
        </a>
        . La actualizaremos si cambian las tecnologías que usamos.
      </p>
    </LegalPage>
  )
}
