import type { Metadata } from "next"
import Link from "next/link"

import { LegalPage } from "@/components/legal-page"

export const metadata: Metadata = {
  alternates: { canonical: "/sobre-warf" },
  title: "Sobre WARF",
  description:
    "Qué es World Animals Rights Foundation, qué defiende, cómo trabaja y en qué estado está el proyecto.",
}

export default function Page() {
  return (
    <LegalPage
      current="/sobre-warf"
      eyebrow="Quiénes somos"
      title="Sobre WARF"
      updated="26 de diciembre de 2026"
      intro="World Animals Rights Foundation (WARF) defiende los derechos de los animales y la dignidad de toda vida consciente."
    >
      <h2>Qué defendemos</h2>
      <p>
        Ningún animal es un recurso, un decorado ni un espectáculo: es alguien
        con experiencias, necesidades y vínculos. Nos guía una idea: la
        conciencia es una característica que emerge de la vida y no pertenece a
        una sola especie.
      </p>

      <h2>Cómo trabajamos</h2>
      <ul>
        <li>
          <strong>Comprender</strong>: aprender cómo perciben, sienten y se
          relacionan los animales, también los que solemos ignorar.
        </li>
        <li>
          <strong>Contar con rigor</strong>: explicarlo con datos comprobables,
          sin sensacionalismo ni imágenes que hieran.
        </li>
        <li>
          <strong>Reunir</strong>: acompañar a personas que quieren tratar la
          vida animal con respeto en su día a día.
        </li>
      </ul>

      <h2>Qué ofrece la comunidad</h2>
      <p>
        Unirse es gratis y voluntario. Las personas inscritas reciben, como
        máximo una vez al mes, información sobre conciencia animal, guías
        prácticas y lecturas con su fuente. Solo pedimos el correo electrónico y
        puedes <Link href="/baja">darte de baja</Link> cuando quieras. Lo
        explicamos en la <Link href="/privacidad">Política de privacidad</Link>.
      </p>

      <h2>En qué punto estamos</h2>
      <p>
        WARF es una comunidad que está empezando, así que no publicamos cifras
        de miembros, campañas ni testimonios que no podamos comprobar. Esta web
        es un <strong>prototipo académico</strong> del módulo Desarrollo de
        Aplicaciones Web (DAW2) y aún no se envían correos desde ella. Los datos
        oficiales que faltan aparecen como «Pendiente de confirmar» en el{" "}
        <Link href="/aviso-legal">Aviso legal</Link>.
      </p>

      <h2>Contacto</h2>
      <p>
        Encontrarás cómo dirigirte a nosotros en la página de{" "}
        <Link href="/contacto-legal">Contacto</Link>.
      </p>
    </LegalPage>
  )
}
