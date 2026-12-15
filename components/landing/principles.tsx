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
      <div className="container-warf grid-warf items-start">
        <div className="col-span-4 md:col-span-8 lg:sticky lg:top-32 lg:col-span-5">
          <SectionHeading
            id="principios-titulo"
            tone="light"
            eyebrow="Principios"
            title="Cuatro ideas que guían cada cosa que hacemos."
            lead="No son eslóganes. Son criterios concretos que puedes usar para juzgar si WARF cumple lo que promete."
          />
        </div>

        <ul
          data-stack
          className="col-span-4 flex flex-col gap-5 md:col-span-8 lg:col-span-7 lg:gap-10"
        >
          {principles.map(({ icon: Icon, title, text, example }, i) => (
            <li
              key={title}
              style={{ top: `${7.5 + i * 1.25}rem` }}
              className="flex origin-top flex-col gap-4 rounded-2xl border border-border bg-white p-7 shadow-[0_30px_60px_-35px_rgb(23_23_23/0.35)] md:p-9 lg:sticky"
            >
              <div className="flex items-center justify-between">
                <span className="neu flex size-14 items-center justify-center rounded-2xl text-obsidian">
                  <Icon aria-hidden="true" className="size-6" />
                </span>
                {/* Número decorativo en CSS: no es contenido. */}
                <span
                  aria-hidden="true"
                  data-num={String(i + 1).padStart(2, "0")}
                  className="text-5xl leading-none font-black text-obsidian/10 tabular-nums before:content-[attr(data-num)]"
                />
              </div>
              <h3 className="text-2xl leading-tight md:text-3xl">{title}</h3>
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
