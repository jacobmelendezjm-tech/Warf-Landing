import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { UnsubscribeForm } from "@/components/unsubscribe-form"

export const metadata: Metadata = {
  alternates: { canonical: "/baja" },
  title: "Darse de baja",
  description:
    "Deja de recibir información de WARF por correo. Es gratis e inmediato.",
}

export default function Page() {
  return (
    <section
      aria-labelledby="baja-titulo"
      className="container-warf grid-warf py-16 md:py-24"
    >
      <div className="col-span-4 flex flex-col gap-5 md:col-span-8 lg:col-span-6">
        <Link
          href="/"
          className="flex w-fit items-center gap-2 rounded-sm text-sm font-bold text-cloud/80 hover:text-cloud"
        >
          <ArrowLeftIcon aria-hidden="true" className="size-4" />
          Volver a la landing
        </Link>
        <span className="brand-bar" aria-hidden="true" />
        <p className="eyebrow text-cloud/70">Darse de baja</p>
        <h1 id="baja-titulo" className="text-4xl leading-[1.02] md:text-6xl">
          Dejar de recibir correos.
        </h1>
        <p className="text-lg leading-relaxed text-cloud/85">
          Escribe el correo con el que te inscribiste y dejaremos de enviarte
          información. Es gratis, es inmediato y no tienes que dar
          explicaciones. Gracias por el tiempo que has compartido con WARF.
        </p>
        <p className="leading-relaxed text-cloud/70">
          Para otros derechos, como acceder a tus datos o borrarlos por
          completo, consulta la{" "}
          <Link
            href="/privacidad"
            className="font-bold text-cloud underline underline-offset-4"
          >
            Política de privacidad
          </Link>
          .
        </p>
      </div>
      <div className="col-span-4 rounded-xl border border-border bg-card p-6 sm:p-8 md:col-span-8 lg:col-span-5 lg:col-start-8 lg:self-end">
        <UnsubscribeForm />
      </div>
    </section>
  )
}
