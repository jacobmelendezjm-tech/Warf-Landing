import Image from "next/image"

import { SectionHeading } from "@/components/section-heading"
import comunidad from "@/public/photos/comunidad.webp"
import pancarta from "@/public/photos/pancarta.webp"
import parche from "@/public/photos/parche.webp"

const steps = [
  {
    title: "Infórmate a tu ritmo",
    text: "Lee los correos cuando te venga bien. Ninguno exige respuesta ni tiene fecha límite.",
  },
  {
    title: "Conversa con calma",
    text: "Si te apetece, comparte lo que aprendas con tu entorno. Una conversación tranquila suele llegar más lejos que una discusión.",
  },
  {
    title: "Decide con criterio",
    text: "Aplica lo que te resulte útil en tus decisiones diarias: qué consumes, qué apoyas y cómo hablas de los animales.",
  },
  {
    title: "Propón temas",
    text: "Responde a cualquier correo para sugerir preguntas o asuntos que quieras entender mejor. Leeremos todas las propuestas.",
  },
]

/** Sección 5 · Comunidad */
export function Community() {
  return (
    <section
      id="comunidad"
      aria-labelledby="comunidad-titulo"
      className="section-y border-t border-border"
    >
      <div className="container-warf grid-warf">
        <SectionHeading
          id="comunidad-titulo"
          eyebrow="Comunidad"
          title="Una comunidad que se construye contigo."
          lead="WARF es una comunidad abierta que está empezando. Por eso no verás aquí cifras de miembros, campañas ni testimonios que no podamos comprobar. Te contamos, en cambio, cómo puedes participar desde hoy."
          className="col-span-4 md:col-span-8 lg:col-span-8"
        />

        <ol className="col-span-4 flex flex-col gap-px overflow-hidden rounded-xl border border-border bg-border md:col-span-8 lg:col-span-6">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-6 bg-obsidian p-6 md:p-7">
              <span
                className="w-12 shrink-0 text-4xl leading-none font-black text-cloud/35 tabular-nums"
                aria-hidden="true"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="flex flex-col gap-2">
                <h3 className="text-xl">{s.title}</h3>
                <p className="leading-relaxed text-cloud/80">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="col-span-4 grid grid-cols-2 gap-4 md:col-span-8 lg:col-span-6">
          <figure className="photo-frame col-span-2 aspect-[23/10]">
            <Image
              src={comunidad}
              alt="Tres personas sonrientes con ropa de WARF posan juntas al aire libre bajo un cielo nublado."
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
              placeholder="blur"
            />
          </figure>
          <figure className="photo-frame aspect-[4/3]">
            <Image
              src={parche}
              alt="Unas manos sostienen una prenda negra con el parche bordado de WARF."
              fill
              sizes="(min-width: 1024px) 22vw, 50vw"
              className="object-cover"
              placeholder="blur"
            />
          </figure>
          <figure className="photo-frame aspect-[4/3]">
            <Image
              src={pancarta}
              alt="Una pancarta de cartón escrita a mano con el mensaje «Animals have rights»."
              fill
              sizes="(min-width: 1024px) 22vw, 50vw"
              className="object-cover"
              placeholder="blur"
            />
          </figure>
          <p className="col-span-2 text-sm leading-relaxed text-cloud/70">
            Imágenes ilustrativas de la guía de marca de WARF. No corresponden a
            actos ni a personas concretas de la organización.
          </p>
        </div>
      </div>
    </section>
  )
}
