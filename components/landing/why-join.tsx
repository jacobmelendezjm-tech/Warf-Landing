import Link from "next/link"
import { ArrowRightIcon, CheckIcon, XIcon } from "lucide-react"

import { SectionHeading } from "@/components/section-heading"
import { buttonVariants } from "@/components/ui/button"

const gets = [
  "Explicaciones claras sobre cómo sienten y viven los animales.",
  "Ideas prácticas para aplicar el respeto animal en tu día a día.",
  "Lecturas seleccionadas, siempre con su fuente.",
  "Un espacio para proponer temas y preguntas.",
]

const never = [
  "Dinero: no hay cuotas, pagos ni planes de pago.",
  "Más datos: no queremos tu nombre, teléfono ni dirección.",
  "Compromisos: no tienes que asistir, firmar ni hacer nada.",
]

/** Sección 4 · Por qué unirse */
export function WhyJoin() {
  return (
    <section
      id="por-que-unirse"
      aria-labelledby="unirse-titulo"
      className="section-y"
    >
      <div className="container-warf grid-warf">
        <SectionHeading
          id="unirse-titulo"
          eyebrow="Por qué unirse"
          title={
            <>
              Unirte es gratis.
              <br />
              Quedarte, también.
            </>
          }
          lead="La inscripción es voluntaria y solo sirve para una cosa: que te llegue información de WARF. Esto es lo que recibes y lo que nunca te pediremos."
          className="col-span-4 md:col-span-8 lg:col-span-7"
        />

        <div className="col-span-4 flex flex-col gap-6 md:col-span-8 lg:col-span-7">
          <h3 className="text-2xl">Lo que recibes</h3>
          <ul data-draw className="flex flex-col gap-4">
            {gets.map((g) => (
              <li
                key={g}
                className="flex items-start gap-4 text-lg leading-relaxed"
              >
                <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-cloud text-obsidian shadow-[0_0_0_4px_rgb(245_245_245/0.08)]">
                  <CheckIcon
                    aria-hidden="true"
                    className="size-4"
                    strokeWidth={3}
                  />
                </span>
                {g}
              </li>
            ))}
          </ul>

          <h3 className="pt-4 text-2xl">Lo que nunca te pediremos</h3>
          <ul className="flex flex-col gap-4">
            {never.map((n) => (
              <li
                key={n}
                className="flex items-start gap-4 text-lg leading-relaxed text-cloud/85"
              >
                <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full border border-cloud/40">
                  <XIcon
                    aria-hidden="true"
                    className="size-3.5"
                    strokeWidth={3}
                  />
                </span>
                {n}
              </li>
            ))}
          </ul>
        </div>

        {/* Tarjeta de dato de impacto (Brand Guidelines, pág. 6). */}
        <aside
          aria-label="Coste de la membresía"
          data-tilt="10"
          className="tilt glass spotlight relative col-span-4 flex flex-col justify-between gap-10 overflow-hidden rounded-2xl p-8 md:col-span-6 lg:sticky lg:top-32 lg:col-span-4 lg:col-start-9 lg:self-start"
        >
          {/* Resplandor rojo contenido: el acento ocupa solo este punto. */}
          <div
            aria-hidden="true"
            className="halo-signal pointer-events-none absolute -top-1/3 -right-1/3 size-[120%]"
          />
          <div className="relative flex flex-col gap-2">
            <p className="text-[7.5rem] leading-none font-black tracking-tighter text-signal [text-shadow:0_20px_60px_rgb(220_38_38/0.35)] md:text-[9rem]">
              0€
            </p>
            <p className="text-2xl font-bold">de cuota obligatoria</p>
            <p className="leading-relaxed text-cloud/80">
              Ni ahora ni más adelante. La membresía de la comunidad es abierta
              y gratuita, sin letra pequeña.
            </p>
          </div>
          <Link
            href="#inscripcion"
            data-magnetic
            className={buttonVariants({ size: "xl", className: "relative" })}
          >
            Quiero unirme
            <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </section>
  )
}
