import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { legalLinks, org, PENDING } from "@/lib/site"

export function LegalPage({
  title,
  intro,
  current,
  eyebrow = "Información legal",
  updated = org.lastUpdated,
  children,
}: {
  title: string
  intro: React.ReactNode
  current: string
  eyebrow?: string
  updated?: string
  children: React.ReactNode
}) {
  return (
    <article className="container-warf grid-warf py-16 md:py-24">
      <header className="col-span-4 flex flex-col gap-5 md:col-span-8 lg:col-span-8">
        <Link
          href="/"
          className="flex w-fit items-center gap-2 rounded-sm text-sm font-bold text-cloud/80 hover:text-cloud"
        >
          <ArrowLeftIcon aria-hidden="true" className="size-4" />
          Volver a la landing
        </Link>
        <span className="brand-bar" aria-hidden="true" />
        <p className="eyebrow text-cloud/70">{eyebrow}</p>
        <h1 className="text-4xl leading-[1.02] md:text-6xl">{title}</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-cloud/85">
          {intro}
        </p>
        <p className="text-sm text-cloud/70">Última actualización: {updated}</p>
      </header>

      <div className="prose-legal col-span-4 text-cloud/85 md:col-span-8 lg:col-span-8">
        {children}
      </div>

      <nav
        aria-label="Otras páginas legales"
        className="col-span-4 md:col-span-8 lg:col-span-3 lg:col-start-10 lg:row-start-2"
      >
        <div className="flex flex-col gap-4 rounded-xl border border-border p-6 lg:sticky lg:top-28">
          <h2 className="eyebrow text-cloud">Legal</h2>
          <ul className="flex flex-col gap-3">
            {legalLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={l.href === current ? "page" : undefined}
                  className="rounded-sm text-cloud/75 hover:text-cloud aria-[current=page]:font-bold aria-[current=page]:text-cloud"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </article>
  )
}

/** Marca visible para datos oficiales que aún faltan. */
export function Pending({
  children = PENDING,
}: {
  children?: React.ReactNode
}) {
  return (
    <mark className="rounded-sm border border-dashed border-cloud/50 bg-transparent px-1.5 py-0.5 text-cloud">
      {children}
    </mark>
  )
}

/** El dato, o la marca de pendiente si aún no se ha facilitado. */
function Value({ children }: { children: string }) {
  return children === PENDING ? <Pending /> : children
}

/** Tabla de datos del responsable, reutilizada en varias páginas. */
export function ControllerTable() {
  const a = org.address
  const rows: [string, React.ReactNode][] = [
    ["Denominación", org.name + " (WARF)"],
    ["Forma jurídica", <Pending key="f" />],
    ["NIF", <Value key="n">{org.taxId}</Value>],
    [
      "Domicilio",
      <Value key="d">
        {a ? `${a.street}, ${a.postalCode} ${a.city} (${a.region})` : PENDING}
      </Value>,
    ],
    ["Inscripción registral", <Value key="r">{org.registry}</Value>],
    ["Correo de contacto", <Value key="c">{org.contactEmail}</Value>],
    ["Correo de privacidad", <Value key="p">{org.privacyEmail}</Value>],
  ]
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-left text-base">
        <caption className="sr-only">Datos identificativos de WARF</caption>
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k} className="border-b border-border last:border-0">
              <th
                scope="row"
                className="w-1/3 p-4 align-top font-bold text-cloud"
              >
                {k}
              </th>
              <td className="p-4">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
