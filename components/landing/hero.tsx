import Link from "next/link"
import { ArrowDownIcon, ArrowRightIcon } from "lucide-react"

import { HeroParticles } from "@/components/landing/hero-particles"
import { FilmDialog } from "@/components/video/film-dialog"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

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
      {/* Retícula técnica muy tenue: profundidad sin añadir color. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [background-image:linear-gradient(rgb(245_245_245/0.035)_1px,transparent_1px),linear-gradient(90deg,rgb(245_245_245/0.035)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_70%_40%,black_10%,transparent_70%)] [background-size:72px_72px]"
      />

      <div className="container-warf grid-warf relative items-center pt-12 pb-16 md:pt-16 lg:min-h-[calc(100svh-4.5rem)] lg:gap-y-8 lg:pt-8 lg:pb-10">
        <div
          data-enter
          className="col-span-4 flex flex-col gap-6 md:col-span-8 lg:col-span-7"
        >
          <div className="flex items-center gap-4">
            <span className="brand-bar" aria-hidden="true" />
            <p className="eyebrow text-cloud/70">
              World Animals Rights Foundation
            </p>
          </div>
          <h1
            id="portada-titulo"
            data-split="load"
            className="text-5xl leading-[0.98] sm:text-6xl lg:text-[4.25rem] xl:text-[5rem]"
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
              data-magnetic
              className={buttonVariants({ size: "xl" })}
            >
              Unirme a WARF
              <ArrowRightIcon
                data-icon="inline-end"
                aria-hidden="true"
                className="transition-transform group-hover/button:translate-x-1"
              />
            </Link>
            <Link
              href="#mision"
              data-magnetic
              className={buttonVariants({ size: "xl", variant: "outline" })}
            >
              Conocer la misión
              <ArrowDownIcon
                data-icon="inline-end"
                aria-hidden="true"
                className="transition-transform group-hover/button:translate-y-0.5"
              />
            </Link>
          </div>
          <FilmDialog className="-mt-1 self-start" />
        </div>

        <div className="col-span-4 md:col-span-6 md:col-start-2 lg:col-span-5 lg:col-start-8">
          <HeroParticles className="aspect-[4/5]" />
        </div>

        <dl className="col-span-4 grid grid-cols-1 gap-3 sm:grid-cols-3 md:col-span-8 lg:col-span-12">
          {facts.map((f) => (
            <div
              key={f.value}
              className="neu-d spotlight flex items-baseline gap-3 rounded-2xl px-6 py-5"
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
