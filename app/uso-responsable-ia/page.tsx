import type { Metadata } from "next"
import Link from "next/link"

import { LegalPage } from "@/components/legal-page"

export const metadata: Metadata = {
  alternates: { canonical: "/uso-responsable-ia" },
  title: "Uso responsable de IA",
  description:
    "Cómo se ha usado la inteligencia artificial en la web de WARF y qué compromisos asumimos.",
}

export default function Page() {
  return (
    <LegalPage
      current="/uso-responsable-ia"
      title="Uso responsable de IA"
      intro="Contamos con transparencia dónde se ha usado inteligencia artificial en esta web y dónde no, siguiendo el espíritu del Reglamento europeo de IA (Reglamento (UE) 2024/1689)."
    >
      <h2>1. Dónde se ha usado IA</h2>
      <ul>
        <li>
          <strong>Desarrollo de la web.</strong> El equipo ha usado asistentes
          de programación con IA para escribir y revisar parte del código. Todo
          el código ha sido revisado y probado por personas antes de publicarse.
        </li>
        <li>
          <strong>Apoyo en la redacción.</strong> Algunos borradores de texto se
          han preparado con ayuda de IA. Las versiones finales se han revisado
          para que sean exactas, sigan el tono de WARF y no atribuyan a la
          organización cifras, campañas ni testimonios sin verificar.
        </li>
        <li>
          <strong>Imágenes.</strong> Las fotografías proceden de la guía de
          marca de WARF y pueden haberse generado o retocado con herramientas de
          IA. Se usan como imágenes ilustrativas y no representan hechos, actos
          ni personas reales de la organización.
        </li>
      </ul>

      <h2>2. Dónde no se usa IA</h2>
      <ul>
        <li>No hay chatbots ni asistentes automáticos en la web.</li>
        <li>
          Tu correo electrónico no se analiza con IA ni se usa para entrenar
          modelos.
        </li>
        <li>
          No se toman decisiones automatizadas ni se elaboran perfiles sobre las
          personas inscritas.
        </li>
      </ul>

      <h2>3. Nuestros compromisos</h2>
      <ul>
        <li>
          <strong>Supervisión humana</strong>: ninguna pieza generada con IA se
          publica sin revisión.
        </li>
        <li>
          <strong>Veracidad</strong>: comprobamos los datos antes de publicarlos
          y citamos sus fuentes.
        </li>
        <li>
          <strong>Dignidad</strong>: no usaremos IA para crear imágenes
          violentas, engañosas o que ridiculicen a los animales.
        </li>
        <li>
          <strong>Transparencia</strong>: si en el futuro usamos IA de otra
          forma, lo indicaremos en esta página.
        </li>
      </ul>

      <h2>4. ¿Dudas?</h2>
      <p>
        Si crees que algún contenido no cumple estos compromisos, cuéntanoslo a
        través de <Link href="/contacto-legal">Contacto legal</Link>.
      </p>
    </LegalPage>
  )
}
