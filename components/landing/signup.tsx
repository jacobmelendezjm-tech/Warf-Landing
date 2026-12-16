import { SignupBackdrop } from "@/components/landing/signup-backdrop"
import { SectionHeading } from "@/components/section-heading"
import { SignupForm } from "@/components/signup-form"

/** Sección 8 · Inscripción */
export function Signup() {
  return (
    <section
      id="inscripcion"
      aria-labelledby="inscripcion-titulo"
      className="group/signup section-y relative isolate overflow-hidden border-t border-border"
    >
      {/* Fondo: el ciervo a sangre, con paralaje de scroll y de ratón. */}
      <SignupBackdrop />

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

        <div className="relative col-span-4 mt-10 md:col-span-8 lg:col-span-6 lg:col-start-7 lg:mt-0">
          {/* Halo rojo: tenue siempre; se enciende al completar el alta. */}
          <div
            aria-hidden="true"
            className="signup-halo"
          />
          <div className="glass relative rounded-2xl p-6 sm:p-8 lg:p-10">
            <h3 className="mb-2 text-2xl">Recibe información de WARF</h3>
            <p className="mb-8 leading-relaxed text-cloud/80">
              Un solo campo y una casilla. Tardas menos de un minuto.
            </p>
            <SignupForm />
          </div>
        </div>
      </div>
    </section>
  )
}
