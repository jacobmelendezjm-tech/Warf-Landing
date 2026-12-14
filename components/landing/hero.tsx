import Image from "next/image"
import Link from "next/link"
import { ArrowDownIcon, ArrowRightIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import rata from "@/public/photos/rata.webp"

const facts = [
  { value: "0 €", label: "de cuota, ahora y siempre" },
  { value: "1 dato", label: "solo te pedimos el correo" },
  { value: "1 clic", label: "para darte de baja" },
]

/** Sección 1 · Portada */
export function Hero() {
  return (
    <section
      aria-labelledby="portada-titulo"
      className="relative overflow-hidden"
    >
      <div className="container-warf grid-warf items-center pt-14 pb-20 md:pt-20 lg:min-h-[calc(100svh-4.5rem)] lg:pt-16 lg:pb-24">
        <div className="col-span-4 flex flex-col gap-7 md:col-span-8 lg:col-span-7">
          <span className="brand-bar" aria-hidden="true" />
          <p className="eyebrow text-cloud/70">
            World Animals Rights Foundation
          </p>
          <h1
            id="portada-titulo"
            className="text-5xl leading-[0.98] sm:text-6xl lg:text-7xl xl:text-[5.5rem]"
          >
            La vida consciente merece{" "}
            <span className="text-signal">dignidad.</span>
          </h1>
          <p className="max-w-xl text-xl leading-snug font-bold md:text-2xl">
            Únete gratis a una comunidad que defiende los derechos de todos los
            animales.
          </p>
          <p className="max-w-xl text-lg leading-relaxed text-cloud/80">
            WARF parte de una idea sencilla: la conciencia surge de la vida, y
            todo ser que siente merece respeto. Inscríbete con tu correo y
            recibe información clara para entender a los animales y actuar con
            criterio. Sin cuotas, sin pagos y sin obligaciones.
          </p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Link
              href="#inscripcion"
              className={buttonVariants({ size: "xl" })}
            >
              Unirme a WARF
              <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
            </Link>
            <Link
              href="#mision"
              className={buttonVariants({ size: "xl", variant: "outline" })}
            >
              Conocer la misión
              <ArrowDownIcon data-icon="inline-end" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="col-span-4 md:col-span-6 md:col-start-2 lg:col-span-5 lg:col-start-8">
          <figure className="photo-frame aspect-[4/5]">
            <Image
              src={rata}
              alt="Retrato de estudio de una rata parda con la mirada alzada, sobre un fondo oscuro."
              fill
              priority
              sizes="(min-width: 1024px) 40vw, (min-width: 768px) 75vw, 100vw"
              className="object-cover object-[60%_50%]"
              placeholder="blur"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-obsidian/80 to-transparent"
            />
            <figcaption className="absolute bottom-4 left-4 text-sm font-bold text-cloud/90">
              Dignidad antes que espectáculo.
            </figcaption>
          </figure>
        </div>

        <dl className="col-span-4 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3 md:col-span-8 lg:col-span-12">
          {facts.map((f) => (
            <div
              key={f.value}
              className="flex items-baseline gap-3 bg-obsidian px-6 py-5"
            >
              <dt className="sr-only">{f.label}</dt>
              <dd className="flex items-baseline gap-3">
                <span
                  className={cn(
                    "text-3xl font-black",
                    f.value === "0 €" && "text-signal"
                  )}
                >
                  {f.value}
                </span>
                <span className="text-cloud/80">{f.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
