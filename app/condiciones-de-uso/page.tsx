import type { Metadata } from "next"
import Link from "next/link"

import { LegalPage } from "@/components/legal-page"

export const metadata: Metadata = {
  alternates: { canonical: "/condiciones-de-uso" },
  title: "Condiciones de uso",
  description:
    "Normas para usar la web de WARF y la inscripción gratuita a su comunidad.",
}

export default function Page() {
  return (
    <LegalPage
      current="/condiciones-de-uso"
      title="Condiciones de uso"
      intro="Normas sencillas para usar esta web y la inscripción gratuita a la comunidad de WARF."
    >
      <h2>1. Ámbito</h2>
      <p>
        Estas condiciones se aplican a todas las personas que visitan la web de
        WARF y a quienes se inscriben para recibir información por correo.
        Completan el <Link href="/aviso-legal">Aviso legal</Link>.
      </p>

      <h2>2. La inscripción es gratuita y voluntaria</h2>
      <ul>
        <li>Unirse a la comunidad no tiene coste ni lo tendrá.</li>
        <li>
          No hay cuotas, pagos ni compromisos de permanencia o participación.
        </li>
        <li>
          Puedes darte de baja cuando quieras, gratis y sin dar explicaciones,
          desde el enlace de cada correo o la{" "}
          <Link href="/baja">página de baja</Link>.
        </li>
      </ul>

      <h2>3. Qué te pedimos al inscribirte</h2>
      <ul>
        <li>
          Que uses una dirección de correo que sea tuya o que estés autorizado a
          usar.
        </li>
        <li>Que tengas al menos 14 años.</li>
        <li>
          Que no inscribas direcciones de otras personas sin su permiso. Si
          detectamos inscripciones de terceros, las eliminaremos.
        </li>
      </ul>

      <h2>4. Uso adecuado de la web</h2>
      <p>No está permitido:</p>
      <ul>
        <li>Intentar acceder a zonas o datos no públicos de la web.</li>
        <li>Enviar inscripciones de forma automatizada o masiva.</li>
        <li>Introducir código malicioso o sobrecargar el servicio.</li>
        <li>Usar la marca WARF de forma que pueda inducir a error.</li>
      </ul>

      <h2>5. Contenidos e información</h2>
      <p>
        Los contenidos de WARF tienen carácter informativo. Procuramos citar
        siempre las fuentes para que puedas comprobarlas, pero no sustituyen el
        consejo de profesionales, por ejemplo en veterinaria.
      </p>

      <h2>6. Disponibilidad</h2>
      <p>
        Esta web es un prototipo. Puede cambiar, interrumpirse o retirarse sin
        previo aviso. Si cambiamos estas condiciones, publicaremos la nueva
        versión aquí con su fecha de actualización.
      </p>

      <h2>7. Contacto</h2>
      <p>
        Para cualquier duda sobre estas condiciones, consulta{" "}
        <Link href="/contacto-legal">Contacto legal</Link>.
      </p>
    </LegalPage>
  )
}
