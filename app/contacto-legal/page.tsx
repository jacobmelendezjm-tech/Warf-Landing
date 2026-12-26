import type { Metadata } from "next"
import Link from "next/link"

import { ControllerTable, LegalPage } from "@/components/legal-page"

export const metadata: Metadata = {
  alternates: { canonical: "/contacto-legal" },
  title: "Contacto legal",
  description:
    "Cómo contactar con WARF para ejercer tus derechos o resolver dudas legales.",
}

const cases = [
  {
    title: "Quiero dejar de recibir correos",
    text: (
      <>
        No necesitas escribirnos. Usa el enlace de baja de cualquier correo o la{" "}
        <Link href="/baja">página de baja</Link>. Es inmediato y gratuito.
      </>
    ),
  },
  {
    title: "Quiero acceder a mis datos, corregirlos o borrarlos",
    text: "Escribe al correo de privacidad indicando el derecho que quieres ejercer y el correo con el que te inscribiste. Te responderemos en un plazo máximo de un mes.",
  },
  {
    title: "Tengo una duda o una queja legal",
    text: "Escribe al correo de contacto de WARF explicando tu consulta. Si se trata de protección de datos y no quedas satisfecho, puedes reclamar ante la AEPD.",
  },
  {
    title: "He encontrado un problema de seguridad",
    text: "Avísanos por el correo de privacidad con el asunto «Seguridad». Lo trataremos con prioridad y confidencialidad.",
  },
]

export default function Page() {
  return (
    <LegalPage
      current="/contacto-legal"
      title="Contacto legal"
      intro="Dónde dirigirte para ejercer tus derechos, retirar tu consentimiento o plantear cualquier cuestión legal sobre WARF."
    >
      <h2>1. Datos de contacto</h2>
      <p>
        Los canales oficiales de WARF aún no se han facilitado y aparecen
        marcados como pendientes de confirmar.
      </p>
      <ControllerTable />

      <h2>2. Qué necesitas y cómo hacerlo</h2>
      <ul className="!ml-0 !list-none !gap-4">
        {cases.map((c) => (
          <li key={c.title} className="rounded-xl border border-border p-5">
            <h3 className="!mt-0 mb-2">{c.title}</h3>
            <p>{c.text}</p>
          </li>
        ))}
      </ul>

      <h2>3. Plazos y gratuidad</h2>
      <p>
        Atender tus derechos es gratuito. Respondemos en un plazo máximo de un
        mes, ampliable dos meses más en casos complejos; si fuera así, te lo
        diremos dentro del primer mes. Para evitar que otra persona actúe en tu
        nombre, podemos pedirte que confirmes que el correo es tuyo.
      </p>

      <h2>4. Autoridad de control</h2>
      <p>
        Agencia Española de Protección de Datos (AEPD), C/ Jorge Juan 6, 28001
        Madrid ·{" "}
        <a href="https://www.aepd.es" rel="noopener noreferrer" target="_blank">
          aepd.es
        </a>
        .
      </p>
    </LegalPage>
  )
}
