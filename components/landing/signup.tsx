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
      className="section-y relative isolate overflow-hidden border-t border-border"
    >
      {/* Fondo: el ciervo a sangre, oscurecido para que el texto respire. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div data-parallax="0.2" className="absolute inset-x-0 -inset-y-[12%]">
          <Image
            src={ciervo}
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-[30%_50%] opacity-60"
            placeholder="blur"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-l from-obsidian via-obsidian/75 to-obsidian/35" />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian via-transparent to-obsidian" />
      </div>

      <div className="container-warf grid-warf items-center">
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
        </div>

        <div className="glass relative col-span-4 mt-10 rounded-2xl lg:mt-0 p-6 sm:p-8 md:col-span-8 lg:col-span-6 lg:col-start-7 lg:p-10">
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
