import type { Metadata } from "next"
import Link from "next/link"

import { ControllerTable, LegalPage, Pending } from "@/components/legal-page"
import { consentText } from "@/lib/site"

export const metadata: Metadata = {
  alternates: { canonical: "/privacidad" },
  title: "Política de privacidad",
  description:
    "Cómo trata WARF tu correo electrónico: finalidad, base legal, conservación, destinatarios y tus derechos.",
}

export default function Page() {
  return (
    <LegalPage
      current="/privacidad"
      title="Política de privacidad"
      intro="Te explicamos qué hacemos con tu correo electrónico, por qué y cómo puedes ejercer tus derechos, conforme al Reglamento General de Protección de Datos (RGPD) y a la Ley Orgánica 3/2018 (LOPDGDD)."
    >
      <h2>1. Responsable del tratamiento</h2>
      <ControllerTable />

      <h2>2. Qué datos tratamos</h2>
      <ul>
        <li>
          <strong>Tu dirección de correo electrónico</strong>, que escribes en
          el formulario de inscripción. Es el único dato que te pedimos.
        </li>
        <li>
          <strong>La prueba de tu consentimiento</strong>: el texto que
          aceptaste («{consentText}») y la fecha y hora en que lo hiciste.
        </li>
        <li>
          <strong>Datos técnicos de conexión</strong> (como la dirección IP),
          que el proveedor de alojamiento registra automáticamente para entregar
          la web y protegerla de abusos.
        </li>
      </ul>

      <h2>3. Para qué los usamos</h2>
      <p>
        Usamos tu correo <strong>solo para enviarte información de WARF</strong>
        : explicaciones sobre conciencia animal, guías prácticas, lecturas
        recomendadas y novedades de la comunidad, con una frecuencia máxima de
        un correo al mes. No elaboramos perfiles ni tomamos decisiones
        automatizadas sobre ti.
      </p>

      <h2>4. Base legal</h2>
      <p>
        Tu <strong>consentimiento</strong> (artículo 6.1.a del RGPD), que das al
        marcar la casilla del formulario. La casilla aparece sin marcar y unirte
        es voluntario. Puedes retirar el consentimiento en cualquier momento,
        sin que eso afecte a los envíos anteriores.
      </p>

      <h2>5. Cuánto tiempo los conservamos</h2>
      <p>
        Mientras sigas inscrito. Cuando te das de baja, eliminamos tu correo de
        la lista de envíos. Podemos conservar de forma bloqueada la prueba de tu
        consentimiento y de tu baja durante el plazo necesario para atender
        posibles responsabilidades legales.
      </p>

      <h2>6. A quién se comunican</h2>
      <p>
        No vendemos, alquilamos ni cedemos tus datos. Solo acceden a ellos los
        proveedores que necesitamos para que la web funcione, que actúan por
        encargo de WARF con un contrato de encargo del tratamiento:
      </p>
      <ul>
        <li>
          <strong>Vercel Inc.</strong> (alojamiento de la web y, si lo aceptas,
          medición de audiencia). Puede tratar datos en Estados Unidos con las
          garantías del Marco de Privacidad de Datos UE-EE. UU. y cláusulas
          contractuales tipo.
        </li>
        <li>
          <strong>
            Servicio de base de datos para la lista de inscripciones
          </strong>
          : <Pending />. En este prototipo las inscripciones se registran en el
          propio servidor de la web.
        </li>
        <li>
          <strong>Servicio de envío de correos</strong>: <Pending />. Aún no se
          envían correos desde esta web.
        </li>
      </ul>

      <h2>7. Tus derechos</h2>
      <p>
        Puedes ejercer en cualquier momento, de forma gratuita, tus derechos de:
      </p>
      <ul>
        <li>Acceso: saber si tratamos tus datos y cuáles.</li>
        <li>Rectificación: corregir tu correo si es inexacto.</li>
        <li>Supresión: pedir que lo borremos.</li>
        <li>Oposición y limitación del tratamiento.</li>
        <li>Portabilidad: recibir tus datos en un formato de uso común.</li>
        <li>
          Retirada del consentimiento, sin necesidad de dar explicaciones.
        </li>
      </ul>
      <h3>Cómo ejercerlos</h3>
      <ul>
        <li>
          <strong>Para dejar de recibir correos</strong>: usa el enlace de baja
          que incluye cada correo o la <Link href="/baja">página de baja</Link>.
          Es inmediato y gratuito.
        </li>
        <li>
          <strong>Para el resto de derechos</strong>: escribe al correo de
          privacidad de WARF (<Pending />) o usa los cauces de la página de{" "}
          <Link href="/contacto-legal">Contacto legal</Link>, indicando qué
          derecho quieres ejercer y el correo con el que te inscribiste.
        </li>
      </ul>
      <p>
        Si crees que no hemos atendido bien tu solicitud, puedes reclamar ante
        la Agencia Española de Protección de Datos en{" "}
        <a href="https://www.aepd.es" rel="noopener noreferrer" target="_blank">
          aepd.es
        </a>
        .
      </p>

      <h2>8. Menores de edad</h2>
      <p>
        La inscripción está pensada para personas mayores de 14 años, edad a
        partir de la cual la LOPDGDD permite consentir el tratamiento de los
        propios datos.
      </p>

      <h2>9. Seguridad</h2>
      <p>
        Aplicamos medidas técnicas y organizativas para proteger tus datos. Las
        explicamos en{" "}
        <Link href="/seguridad">Seguridad y confidencialidad</Link>.
      </p>
    </LegalPage>
  )
}
