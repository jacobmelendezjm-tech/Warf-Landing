import Image from "next/image"

import { SectionHeading } from "@/components/section-heading"
import { SignupForm } from "@/components/signup-form"
import ciervo from "@/public/photos/ciervo.webp"

/** Sección 8 · Inscripción */
export function Signup() {
  return (
    <section
      id="inscripcion"
      aria-labelledby="inscripcion-titulo"
      className="section-y border-t border-border"
    >
      <div className="container-warf grid-warf items-start">
        <div className="col-span-4 flex flex-col gap-10 md:col-span-8 lg:col-span-5">
          <SectionHeading
            id="inscripcion-titulo"
            eyebrow="Inscripción"
            title={
              <>
                Únete a <span className="text-signal">WARF.</span>
              </>
            }
            lead="Deja tu correo y recibe información para defender la vida consciente. Es gratis, es voluntario y puedes irte cuando quieras."
          />
          <figure className="photo-frame hidden aspect-[10/7] md:block">
            <Image
              src={ciervo}
              alt="Un ciervo con astas levanta la cabeza con calma, en un entorno natural en penumbra."
              fill
              sizes="(min-width: 1024px) 35vw, 80vw"
              className="object-cover"
              placeholder="blur"
            />
          </figure>
        </div>

        <div className="col-span-4 rounded-xl border border-border bg-[#1c1c1c] p-6 sm:p-8 md:col-span-8 lg:col-span-6 lg:col-start-7 lg:p-10">
          <h3 className="mb-2 text-2xl">Recibe información de WARF</h3>
          <p className="mb-8 leading-relaxed text-cloud/80">
            Un solo campo y una casilla. Tardas menos de un minuto.
          </p>
          <SignupForm />
        </div>
      </div>
    </section>
  )
}
