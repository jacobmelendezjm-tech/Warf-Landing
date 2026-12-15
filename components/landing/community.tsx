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

        <ol className="relative col-span-4 flex flex-col gap-2 md:col-span-8 lg:col-span-6">
          {/* Raíl del recorrido y su progreso con el scroll. */}
          <span
            aria-hidden="true"
            className="absolute top-8 bottom-8 left-[2.5rem] w-px bg-border md:left-[2.75rem]"
          />
          <span
            aria-hidden="true"
            data-progress
            className="absolute top-8 bottom-8 left-[2.5rem] w-px origin-top bg-signal md:left-[2.75rem]"
          />
          {steps.map((s, i) => (
            <li
              key={s.title}
              data-step
              className="group/step relative flex gap-6 rounded-xl p-5 transition-colors duration-500 md:p-6 [&.is-active]:bg-white/[0.035]"
            >
              <span
                aria-hidden="true"
                className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-obsidian text-sm font-bold text-cloud/70 tabular-nums transition-all duration-500 group-[.is-active]/step:border-signal group-[.is-active]/step:text-cloud group-[.is-active]/step:shadow-[0_0_0_6px_rgb(220_38_38/0.15)]"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="flex flex-col gap-2 pt-1.5">
                <h3 className="text-xl">{s.title}</h3>
                <p className="leading-relaxed text-cloud/80">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="col-span-4 grid grid-cols-2 gap-4 md:col-span-8 lg:col-span-6">
          <figure className="photo-frame photo-zoom col-span-2 aspect-[23/10]">
            <div
              data-parallax="0.18"
              className="absolute inset-x-0 -inset-y-[12%]"
            >
              <Image
                src={comunidad}
                alt="Tres personas sonrientes con ropa de WARF posan juntas al aire libre bajo un cielo nublado."
                fill
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
                placeholder="blur"
              />
            </div>
          </figure>
          <figure className="photo-frame photo-zoom aspect-[4/3] lg:translate-y-8">
            <div
              data-parallax="0.3"
              className="absolute inset-x-0 -inset-y-[15%]"
            >
              <Image
                src={parche}
                alt="Unas manos sostienen una prenda negra con el parche bordado de WARF."
                fill
                sizes="(min-width: 1024px) 22vw, 50vw"
                className="object-cover"
                placeholder="blur"
              />
            </div>
          </figure>
          <figure className="photo-frame photo-zoom aspect-[4/3]">
            <div
              data-parallax="0.12"
              className="absolute inset-x-0 -inset-y-[10%]"
            >
              <Image
                src={pancarta}
                alt="Una pancarta de cartón escrita a mano con el mensaje «Animals have rights»."
                fill
                sizes="(min-width: 1024px) 22vw, 50vw"
                className="object-cover"
                placeholder="blur"
              />
            </div>
          </figure>
          <p className="col-span-2 text-sm leading-relaxed text-cloud/70 lg:pt-8">
            Imágenes ilustrativas de la guía de marca de WARF. No corresponden a
            actos ni a personas concretas de la organización.
          </p>
        </div>
      </div>
    </section>
  )
}
