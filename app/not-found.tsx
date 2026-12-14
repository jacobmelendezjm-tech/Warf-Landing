import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

export default function NotFound() {
  return (
    <section className="container-warf flex flex-col items-start gap-6 py-24 md:py-32">
      <span className="brand-bar" aria-hidden="true" />
      <p className="eyebrow text-cloud/70">Error 404</p>
      <h1 className="text-5xl leading-none md:text-7xl">
        Esta página no existe.
      </h1>
      <p className="max-w-xl text-lg leading-relaxed text-cloud/80">
        Puede que el enlace esté mal escrito o que la página se haya movido.
        Vuelve al inicio para seguir conociendo WARF.
      </p>
      <Link href="/" className={buttonVariants({ size: "xl" })}>
        <ArrowLeftIcon data-icon="inline-start" aria-hidden="true" />
        Volver al inicio
      </Link>
    </section>
  )
}
