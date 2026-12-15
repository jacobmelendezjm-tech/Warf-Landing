import Image from "next/image"

import { SectionHeading } from "@/components/section-heading"
import lobo from "@/public/photos/lobo.webp"

const pillars = [
  {
    title: "Comprender",
    text: "Aprender cómo perciben, sienten y se relacionan los animales, también los que solemos ignorar.",
  },
  {
    title: "Contar con rigor",
    text: "Explicarlo con datos comprobables, sin sensacionalismo ni imágenes que hieran.",
  },
  {
    title: "Reunir",
    text: "Acompañar a personas que quieren tratar la vida animal con respeto en su día a día.",
  },
]

/** Sección 2 · Misión */
export function Mission() {
  return (
    <section
      id="mision"
      aria-labelledby="mision-titulo"
      className="section-y border-t border-border"
    >
      <div className="container-warf grid-warf">
        <SectionHeading
          id="mision-titulo"
          eyebrow="Nuestra misión"
          title="Defender la dignidad de todo lo que siente."
          className="col-span-4 md:col-span-8 lg:col-span-5"
        />

        <div className="col-span-4 flex flex-col gap-6 text-lg leading-relaxed text-cloud/85 md:col-span-8 lg:col-span-6 lg:col-start-7 lg:pt-24">
          <p>
            Para WARF, defender la dignidad de los seres vivos significa
            reconocer que cada animal tiene una vida propia que le importa. No
            es un recurso, un decorado ni un espectáculo: es alguien con
            experiencias, necesidades y vínculos.
          </p>
          <p data-words>
            Nos guía una idea:{" "}
            <strong className="font-bold text-cloud">
              la conciencia es una característica que emerge de la vida
            </strong>
            . No pertenece a una sola especie. Una rata que explora, un lobo que
            cuida de su grupo o un ciervo que se mantiene alerta viven su mundo
            a su manera, y esa experiencia merece consideración.
          </p>
          <p>
            Por eso nuestra misión tiene tres partes, y todas caben en un correo
            que puedes leer con calma.
          </p>
        </div>

        <figure
          data-expand
          className="photo-frame col-span-4 aspect-[16/9] md:col-span-8 md:aspect-[21/8] lg:col-span-12"
        >
          <Image
            src={lobo}
            alt="Primer plano de un lobo gris que mira de frente a la cámara, con luz suave de estudio."
            fill
            sizes="100vw"
            className="object-cover object-[50%_35%]"
            placeholder="blur"
          />
        </figure>

        <ol className="col-span-4 grid gap-4 md:col-span-8 md:grid-cols-3 lg:col-span-12">
          {pillars.map((p, i) => (
            <li
              key={p.title}
              data-tilt="7"
              className="tilt glass spotlight flex flex-col gap-3 rounded-xl p-7 md:p-8"
            >
              <span className="tilt-pop flex items-center gap-3 text-sm font-bold text-cloud/60">
                <span className="h-px w-6 bg-signal" aria-hidden="true" />0
                {i + 1}
              </span>
              <h3 className="tilt-pop text-2xl">{p.title}</h3>
              <p className="leading-relaxed text-cloud/80">{p.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
