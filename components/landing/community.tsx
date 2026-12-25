import { AnimalPack } from "@/components/boop/animal-pack"
import { GalleryCarousel } from "@/components/landing/gallery-carousel"
import { SectionHeading } from "@/components/section-heading"
import ciervo from "@/public/photos/ciervo.webp"
import comunidad from "@/public/photos/comunidad.webp"
import lobo from "@/public/photos/lobo.webp"
import pancarta from "@/public/photos/pancarta.webp"
import parche from "@/public/photos/parche.webp"
import rata from "@/public/photos/rata.webp"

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
          className="col-span-4 md:col-span-8 lg:col-span-6"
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
                className="neu-d-sm relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border border-transparent text-sm font-bold text-cloud/70 tabular-nums transition-all duration-500 group-[.is-active]/step:border-signal group-[.is-active]/step:text-cloud group-[.is-active]/step:shadow-[0_0_0_6px_rgb(220_38_38/0.15)]"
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

        <div className="col-span-4 flex flex-col gap-4 md:col-span-8 lg:sticky lg:top-28 lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:self-start">
          <GalleryCarousel
            label="Galería de WARF"
            slides={[
              {
                src: comunidad,
                alt: "Tres personas sonrientes con ropa de WARF posan juntas al aire libre bajo un cielo nublado.",
              },
              {
                src: lobo,
                alt: "Primer plano de un lobo gris que mira de frente a la cámara, con luz suave de estudio.",
                position: "object-[50%_35%]",
              },
              {
                src: parche,
                alt: "Unas manos sostienen una prenda negra con el parche bordado de WARF.",
              },
              {
                src: rata,
                alt: "Retrato de estudio de una rata parda con la mirada alzada, sobre un fondo oscuro.",
              },
              {
                src: pancarta,
                alt: "Una pancarta de cartón escrita a mano con el mensaje «Animals have rights».",
              },
              {
                src: ciervo,
                alt: "Un ciervo con astas levanta la cabeza con calma, en un entorno natural en penumbra.",
              },
            ]}
          />
          <p className="text-sm leading-relaxed text-cloud/70">
            Imágenes ilustrativas de la guía de marca de WARF. No corresponden a
            actos ni a personas concretas de la organización.
          </p>
        </div>
      </div>

      <div className="container-warf mt-16 md:mt-24">
        {/* La manada: el toque de color y de juego de la página. */}
        <div className="flex flex-col gap-8 border-t border-border pt-14 md:pt-20">
          <div className="flex flex-col gap-3">
            <h3 className="text-3xl font-black md:text-4xl">
              Si pudieran decírtelo.
            </h3>
            <p className="text-lg text-cloud/80">
              Toca a cada animal y escucha lo que quizá te diría.
            </p>
          </div>
          <AnimalPack />
        </div>
      </div>
    </section>
  )
}
