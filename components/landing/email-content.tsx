import {
  BookOpenIcon,
  CalendarIcon,
  CompassIcon,
  LibraryIcon,
  MessageCircleIcon,
} from "lucide-react"

import { InboxReveal } from "@/components/landing/inbox-reveal"
import { Logo } from "@/components/logo"
import { SectionHeading } from "@/components/section-heading"

const items = [
  {
    icon: BookOpenIcon,
    title: "Explicaciones sobre conciencia animal",
    text: "Qué sabemos de cómo perciben, aprenden y sienten distintas especies, contado sin tecnicismos.",
  },
  {
    icon: CompassIcon,
    title: "Guías prácticas",
    text: "Ideas concretas para tener en cuenta a los animales al comprar, viajar o elegir actividades de ocio.",
  },
  {
    icon: LibraryIcon,
    title: "Lecturas con su fuente",
    text: "Artículos, libros y estudios recomendados, siempre enlazados para que puedas consultarlos.",
  },
  {
    icon: MessageCircleIcon,
    title: "Novedades de la comunidad",
    text: "Lo que WARF prepara y las preguntas que nos hacéis, cuando haya algo real que contar.",
  },
]

/** Sección 6 · Qué recibirás por correo (superficie clara Cloud) */
export function EmailContent() {
  return (
    <section
      id="correo"
      aria-labelledby="correo-titulo"
      className="surface-light section-y overflow-hidden"
    >
      <div className="container-warf grid-warf items-start">
        <div className="col-span-4 flex flex-col gap-10 md:col-span-8 lg:col-span-6">
          <SectionHeading
            id="correo-titulo"
            tone="light"
            eyebrow="Qué recibirás por correo"
            title="Pocos correos. Todos útiles."
            lead="Esto es lo que WARF propone compartir con las personas inscritas:"
          />
          <ul className="flex flex-col gap-7">
            {items.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-5">
                <span className="neu flex size-12 shrink-0 items-center justify-center rounded-xl text-obsidian">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-xl">{title}</h3>
                  <p className="leading-relaxed text-obsidian/75">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="neu-inset flex items-start gap-3 rounded-xl p-5 leading-relaxed">
            <CalendarIcon
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0"
            />
            <span>
              <strong className="font-bold">
                Como máximo, un correo al mes.
              </strong>{" "}
              Y cada uno incluye un enlace para darte de baja de forma sencilla
              y gratuita.
            </span>
          </p>
        </div>

        {/* Ejemplo de correo: logotipo negro sobre fondo claro. */}
        <figure className="col-span-4 [perspective:1400px] md:col-span-6 md:col-start-2 lg:col-span-5 lg:col-start-8 lg:mt-16">
          <div
            data-float3d
            className="relative overflow-hidden rounded-2xl border border-border bg-white shadow-[0_2px_0_rgb(23_23_23/0.04),0_50px_100px_-40px_rgb(23_23_23/0.45),0_20px_40px_-25px_rgb(23_23_23/0.3)] [transform-style:preserve-3d]"
          >
            {/* Barra de ventana del cliente de correo. */}
            <div
              aria-hidden="true"
              className="flex items-center gap-1.5 border-b border-border bg-[#fafafa] px-4 py-3"
            >
              <span className="size-2.5 rounded-full bg-obsidian/15" />
              <span className="size-2.5 rounded-full bg-obsidian/15" />
              <span className="size-2.5 rounded-full bg-obsidian/15" />
            </div>
            <div className="flex flex-col gap-1 border-b border-border px-6 py-4 text-sm">
              <p>
                <span className="font-bold">De:</span> WARF
              </p>
              <p>
                <span className="font-bold">Asunto:</span> Por qué juegan las
                ratas
              </p>
            </div>
            <InboxReveal>
              <div className="flex flex-col gap-5 p-6 md:p-8">
                <div className="w-fit p-1">
                  <Logo variant="black" width={136} />
                </div>
                <p className="text-2xl leading-tight font-black">
                  Por qué juegan las ratas.
                </p>
                <p className="leading-relaxed text-obsidian/80">
                  Este mes te contamos qué observan los equipos de investigación
                  cuando las ratas juegan entre ellas y qué nos dice eso sobre
                  su manera de sentir. Con enlaces a cada estudio citado.
                </p>
                <span className="w-fit rounded-lg bg-obsidian px-5 py-3 text-sm font-bold text-cloud">
                  Leer el artículo
                </span>
                <div className="border-t border-border pt-4 text-xs leading-relaxed text-obsidian/70">
                  Recibes este correo porque te inscribiste en la comunidad de
                  WARF. ¿Ya no quieres recibirlo?{" "}
                  <span className="font-bold underline underline-offset-2">
                    Darte de baja
                  </span>{" "}
                  es gratis y se hace en un clic.
                </div>
              </div>
            </InboxReveal>
          </div>
          <figcaption className="mt-8 text-sm text-obsidian/70">
            Ejemplo orientativo de un correo de WARF.
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
