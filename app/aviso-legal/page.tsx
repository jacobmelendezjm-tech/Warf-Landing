import type { Metadata } from "next"
import Link from "next/link"

import { ControllerTable, LegalPage } from "@/components/legal-page"
import { MODEL_CREDITS } from "@/lib/beasts"

export const metadata: Metadata = {
  alternates: { canonical: "/aviso-legal" },
  title: "Aviso legal",
  description:
    "Datos identificativos de WARF y condiciones generales de este sitio web.",
}

export default function Page() {
  return (
    <LegalPage
      current="/aviso-legal"
      title="Aviso legal"
      intro="Quién está detrás de esta web y en qué condiciones puedes usarla, según la Ley 34/2002 de servicios de la sociedad de la información (LSSI)."
    >
      <h2>1. Titular del sitio web</h2>
      <p>
        Este sitio web es la página de presentación de World Animals Rights
        Foundation (WARF). Los datos oficiales que todavía no se han facilitado
        aparecen marcados como <strong>«Pendiente de confirmar»</strong>.
      </p>
      <ControllerTable />

      <h2>2. Naturaleza del sitio</h2>
      <p>
        Esta web es un <strong>prototipo</strong> desarrollado en el marco
        académico del módulo Desarrollo de Aplicaciones Web (DAW2). Su objetivo
        es presentar a WARF e invitar a unirse gratis a su comunidad para
        recibir información por correo electrónico. No vende productos ni
        servicios y no acepta pagos ni donaciones.
      </p>

      <h2>3. Objeto y aceptación</h2>
      <p>
        Al navegar por esta web aceptas este aviso legal y las{" "}
        <Link href="/condiciones-de-uso">Condiciones de uso</Link>. Si no estás
        de acuerdo, te pedimos que no la utilices.
      </p>

      <h2>4. Propiedad intelectual e industrial</h2>
      <p>
        El nombre WARF, su logotipo, la guía de marca, los textos y las imágenes
        de esta web pertenecen a WARF o se usan con autorización. Puedes
        compartir enlaces a la web, pero no puedes reproducir, modificar ni
        distribuir sus contenidos con fines comerciales sin permiso previo y por
        escrito.
      </p>
      <p>
        El logotipo no debe estirarse, rotarse, contornearse ni recolorearse,
        tal como establece la guía de marca.
      </p>
      <p>
        Los animales que caminan por la web son modelos en 3D animados y
        pintados por WARF a partir de estas obras, publicadas con licencia{" "}
        <a
          href="https://creativecommons.org/licenses/by/4.0/deed.es"
          target="_blank"
          rel="noopener noreferrer"
        >
          Creative Commons Atribución 4.0
        </a>
        :
      </p>
      <ul>
        {MODEL_CREDITS.map((c) => (
          <li key={c.url}>
            {c.animal}:{" "}
            <a href={c.url} target="_blank" rel="noopener noreferrer">
              «{c.title}»
            </a>
            , de {c.author}. Modificado: esqueleto, movimiento, pelaje y luz.
          </li>
        ))}
      </ul>

      <h2>5. Responsabilidad</h2>
      <p>
        Cuidamos que la información publicada sea correcta y esté actualizada,
        pero no podemos garantizar que no contenga errores. Cuando enlazamos a
        sitios de terceros lo hacemos para ampliar información; no controlamos
        su contenido ni respondemos de él.
      </p>

      <h2>6. Protección de datos y cookies</h2>
      <p>
        El tratamiento de tus datos se explica en la{" "}
        <Link href="/privacidad">Política de privacidad</Link>, y el uso de
        cookies en la <Link href="/cookies">Política de cookies</Link>.
      </p>

      <h2>7. Legislación aplicable</h2>
      <p>
        Este aviso legal se rige por la legislación española. Para cualquier
        controversia serán competentes los juzgados y tribunales que
        correspondan conforme a la normativa vigente, en particular la de
        protección de las personas consumidoras.
      </p>
    </LegalPage>
  )
}
