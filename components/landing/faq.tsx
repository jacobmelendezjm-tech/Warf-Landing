import Link from "next/link"

import { FaqPet } from "@/components/boop/faq-pet"
import { SectionHeading } from "@/components/section-heading"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const faqs: { q: string; a: React.ReactNode }[] = [
  {
    q: "¿Cuánto cuesta unirse a WARF?",
    a: (
      <p>
        Nada. Unirte a la comunidad es gratis y lo seguirá siendo. No hay
        cuotas, pagos únicos ni planes de pago, y nunca te pediremos datos
        bancarios.
      </p>
    ),
  },
  {
    q: "¿Qué datos me pedís?",
    a: (
      <p>
        Solo tu dirección de correo electrónico. No te pedimos nombre, teléfono,
        dirección ni ningún otro dato. Además, guardamos la fecha en la que
        diste tu consentimiento, para poder demostrar que lo diste.
      </p>
    ),
  },
  {
    q: "¿Para qué usaréis mi correo?",
    a: (
      <p>
        Únicamente para enviarte la información de WARF que has aceptado
        recibir. No lo vendemos, no lo alquilamos y no lo usamos para publicidad
        de terceros. Tienes el detalle en la{" "}
        <Link href="/privacidad">Política de privacidad</Link>.
      </p>
    ),
  },
  {
    q: "¿Cada cuánto recibiré correos?",
    a: (
      <p>
        Como máximo, uno al mes. Preferimos escribirte poco y con algo que valga
        la pena leer.
      </p>
    ),
  },
  {
    q: "¿Cómo dejo de recibir información?",
    a: (
      <p>
        Cuando quieras, gratis y sin dar explicaciones. Cada correo incluye un
        enlace para darte de baja. También puedes hacerlo desde la{" "}
        <Link href="/baja">página de baja</Link>: escribes tu correo y listo.
      </p>
    ),
  },
  {
    q: "¿Compartiréis mis datos con alguien?",
    a: (
      <p>
        No los cedemos a nadie. Solo los tratan los proveedores técnicos que
        necesitamos para que la web funcione, como el alojamiento, y siempre por
        encargo nuestro. Los explicamos en la{" "}
        <Link href="/privacidad">Política de privacidad</Link> y en{" "}
        <Link href="/seguridad">Seguridad y confidencialidad</Link>.
      </p>
    ),
  },
  {
    q: "¿Tengo que participar en algo?",
    a: (
      <p>
        No. Inscribirte no te compromete a asistir a nada, firmar nada ni hacer
        voluntariado. Puedes limitarte a leer los correos.
      </p>
    ),
  },
  {
    q: "¿Quién está detrás de WARF?",
    a: (
      <p>
        World Animals Rights Foundation (WARF), una organización que defiende la
        dignidad de todos los seres vivos. Esta web es un prototipo y algunos
        datos oficiales de la entidad están pendientes de confirmar: los
        encontrarás en el <Link href="/aviso-legal">Aviso legal</Link>.
      </p>
    ),
  },
]

/** Sección 7 · Preguntas frecuentes */
export function Faq() {
  return (
    <section
      id="preguntas"
      aria-labelledby="preguntas-titulo"
      className="section-y"
    >
      <div className="container-warf grid-warf">
        <div className="col-span-4 flex flex-col gap-10 md:col-span-8 lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <SectionHeading
            id="preguntas-titulo"
            eyebrow="Preguntas frecuentes"
            title="Lo que conviene saber antes de unirte."
          />
          {/* ¿Otra duda?: tarjeta fija al lado de la lista en escritorio. */}
          <div className="neu-d spotlight flex items-center gap-5 rounded-2xl p-5">
            <FaqPet />
            <div className="flex flex-col gap-1.5">
              <p className="font-bold text-cloud">¿Te queda otra duda?</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Escríbenos desde{" "}
                <Link
                  href="/contacto-legal"
                  className="link-draw font-bold text-cloud"
                >
                  Contacto
                </Link>{" "}
                y te respondemos.
              </p>
            </div>
          </div>
        </div>
        <Accordion className="glass col-span-4 rounded-2xl md:col-span-8 lg:col-span-8 lg:col-start-5">
          {faqs.map((f, i) => (
            <AccordionItem
              key={f.q}
              value={f.q}
              className="spotlight group/faq relative transition-colors duration-500 before:absolute before:inset-y-5 before:left-0 before:w-[3px] before:origin-top before:scale-y-0 before:rounded-full before:bg-signal before:transition-transform before:duration-500 before:ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/[0.025] data-open:bg-white/[0.04] data-open:before:scale-y-100"
            >
              <AccordionTrigger className="items-center gap-5 px-6 py-6 text-lg hover:no-underline md:px-8">
                <span
                  aria-hidden="true"
                  className="w-7 shrink-0 text-sm font-bold text-cloud/35 tabular-nums transition-colors duration-500 group-data-open/faq:text-signal"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex-1">{f.q}</span>
              </AccordionTrigger>
              <AccordionContent className="pr-16 pl-14 text-lg leading-relaxed text-cloud/80 md:pl-16 [&_a]:font-bold [&_a]:text-cloud [&>p]:animate-in [&>p]:duration-700 [&>p]:fade-in [&>p]:slide-in-from-top-2">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
