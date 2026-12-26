import type { Metadata } from "next"
import Link from "next/link"

import { LegalPage, Pending } from "@/components/legal-page"

export const metadata: Metadata = {
  alternates: { canonical: "/seguridad" },
  title: "Seguridad y confidencialidad",
  description:
    "Medidas con las que WARF protege la web y el correo de las personas inscritas.",
}

export default function Page() {
  return (
    <LegalPage
      current="/seguridad"
      title="Seguridad y confidencialidad"
      intro="Qué hacemos para proteger tu correo y esta web, y qué puedes hacer si detectas un problema."
    >
      <h2>1. Minimización de datos</h2>
      <p>
        La mejor protección es no guardar lo que no necesitamos. Por eso solo
        pedimos tu correo electrónico: ni nombre, ni teléfono, ni datos de pago.
      </p>

      <h2>2. Medidas técnicas</h2>
      <ul>
        <li>
          <strong>Conexión cifrada</strong>: toda la web se sirve por HTTPS, de
          modo que lo que escribes en el formulario viaja cifrado.
        </li>
        <li>
          <strong>Validación en el servidor</strong>: el formulario comprueba el
          correo y el consentimiento también en el servidor, no solo en tu
          navegador.
        </li>
        <li>
          <strong>Protección frente a envíos automáticos</strong>: el formulario
          incluye un campo trampa que filtra inscripciones hechas por bots.
        </li>
        <li>
          <strong>Sin datos en el navegador</strong>: no guardamos tu correo en
          cookies ni en el almacenamiento local de tu dispositivo.
        </li>
        <li>
          <strong>Mensajes neutros</strong>: la página de baja responde igual
          esté o no inscrito un correo, para no revelar quién forma parte de la
          comunidad.
        </li>
        <li>
          <strong>Claves fuera del código</strong>: las credenciales de los
          servicios se guardan como variables de entorno protegidas, nunca en el
          código fuente.
        </li>
      </ul>

      <h2>3. Medidas organizativas</h2>
      <ul>
        <li>
          Solo las personas que lo necesitan para su tarea pueden acceder a la
          lista de inscripciones.
        </li>
        <li>
          Esas personas tienen deber de confidencialidad, también después de
          dejar su función.
        </li>
        <li>
          Los proveedores trabajan con contratos de encargo del tratamiento.
        </li>
        <li>
          Si se produjera una brecha de seguridad que afecte a tus datos, la
          notificaríamos a la AEPD en un plazo de 72 horas y, cuando proceda,
          también a las personas afectadas.
        </li>
      </ul>

      <h2>4. Proveedores e infraestructura</h2>
      <ul>
        <li>
          <strong>Vercel Inc.</strong>: alojamiento de la web, con cifrado en
          tránsito y protección frente a ataques de denegación de servicio.
        </li>
        <li>
          <strong>Base de datos de inscripciones</strong>: <Pending />. En este
          prototipo las inscripciones se guardan de forma temporal en el
          servidor de la web.
        </li>
      </ul>

      <h2>5. Si detectas un problema</h2>
      <p>
        Si encuentras una vulnerabilidad o crees que tus datos se han visto
        afectados, avísanos cuanto antes a través de{" "}
        <Link href="/contacto-legal">Contacto legal</Link>. Te pedimos que no la
        hagas pública hasta que hayamos podido corregirla.
      </p>
    </LegalPage>
  )
}
