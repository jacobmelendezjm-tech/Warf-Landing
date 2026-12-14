import { BookOpenCheckIcon, EyeIcon, SproutIcon, UsersIcon } from "lucide-react"

import { SectionHeading } from "@/components/section-heading"

const principles = [
  {
    icon: EyeIcon,
    title: "Dignidad antes que espectáculo",
    text: "Mostramos a los animales como son, sin violencia gráfica ni morbo.",
    example:
      "Si hablamos del uso de animales en el ocio, explicaremos qué viven y qué alternativas existen, sin recurrir a imágenes que hieren.",
  },
  {
    icon: SproutIcon,
    title: "La conciencia no tiene una sola forma",
    text: "Cada especie percibe y siente a su manera. Ninguna es un objeto.",
    example:
      "Te contaremos qué dice la investigación sobre el juego, el miedo o el cuidado en animales a los que solemos prestar poca atención, como las ratas o las gallinas.",
  },
  {
    icon: UsersIcon,
    title: "Comunidad sin cuotas ni presión",
    text: "Formar parte de WARF no cuesta dinero ni exige nada a cambio.",
    example:
      "No te pediremos donaciones en cada correo ni te haremos sentir culpable por no hacer más. Participas como y cuando quieras.",
  },
  {
    icon: BookOpenCheckIcon,
    title: "Información que puedas comprobar",
    text: "Lo que afirmamos, lo respaldamos con fuentes que puedes consultar.",
    example:
      "Si citamos un estudio, indicaremos quién lo hizo y dónde leerlo. Y si algo aún no está claro, lo diremos así.",
  },
]

/** Sección 3 · Principios (superficie clara Cloud) */
export function Principles() {
  return (
    <section
      id="principios"
      aria-labelledby="principios-titulo"
      className="surface-light section-y"
    >
      <div className="container-warf grid-warf">
        <SectionHeading
          id="principios-titulo"
          tone="light"
          eyebrow="Principios"
          title="Cuatro ideas que guían cada cosa que hacemos."
          lead="No son eslóganes. Son criterios concretos que puedes usar para juzgar si WARF cumple lo que promete."
          className="col-span-4 md:col-span-8 lg:col-span-8"
        />

        <ul className="col-span-4 grid gap-5 md:col-span-8 md:grid-cols-2 lg:col-span-12">
          {principles.map(({ icon: Icon, title, text, example }) => (
            <li
              key={title}
              className="flex flex-col gap-4 rounded-xl border border-border bg-white p-7 md:p-8"
            >
              <span className="flex size-12 items-center justify-center rounded-lg bg-obsidian text-cloud">
                <Icon aria-hidden="true" className="size-6" />
              </span>
              <h3 className="text-2xl leading-tight">{title}</h3>
              <p className="text-lg leading-relaxed">{text}</p>
              <p className="border-l-2 border-signal pl-4 leading-relaxed text-obsidian/75">
                <span className="font-bold text-obsidian">Por ejemplo: </span>
                {example}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
