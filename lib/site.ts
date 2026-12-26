/** Datos y enlaces compartidos de la landing de WARF. */

export const PENDING = "Pendiente de confirmar"

export const siteUrl = "https://warf-landing.vercel.app"

type PostalAddress = {
  street: string
  postalCode: string
  city: string
  region: string
  /** Código de país de dos letras: "ES". */
  country: string
}

/**
 * Datos de la entidad. Al rellenar aquí el correo o el domicilio, aparecen
 * solos en las páginas legales, en los datos estructurados y en llms.txt.
 */
export const org: {
  name: string
  short: string
  description: string
  legalForm: string
  taxId: string
  address: PostalAddress | null
  registry: string
  contactEmail: string
  privacyEmail: string
  lastUpdated: string
} = {
  name: "World Animals Rights Foundation",
  short: "WARF",
  description:
    "Comunidad gratuita que defiende los derechos de los animales y la dignidad de toda vida consciente, con información por correo electrónico.",
  legalForm: `${PENDING} (asociación o fundación sin ánimo de lucro)`,
  taxId: PENDING,
  address: null,
  registry: PENDING,
  contactEmail: PENDING,
  privacyEmail: PENDING,
  lastUpdated: "14 de diciembre de 2026",
}

/** Temas de WARF, con palabras que también se leen en la página. */
export const topics = [
  "derechos de los animales",
  "conciencia animal",
  "respeto animal",
]

/**
 * Páginas indexables, con la fecha de su último cambio de contenido.
 * De aquí salen el sitemap y las rutas que `proxy.ts` da por existentes.
 */
export const pages = [
  { path: "/", updated: "2026-12-26" },
  { path: "/sobre-warf", updated: "2026-12-26" },
  { path: "/contacto-legal", updated: "2026-12-14" },
  { path: "/privacidad", updated: "2026-12-14" },
  { path: "/cookies", updated: "2026-12-14" },
  { path: "/aviso-legal", updated: "2026-12-26" },
  { path: "/condiciones-de-uso", updated: "2026-12-14" },
  { path: "/uso-responsable-ia", updated: "2026-12-14" },
  { path: "/seguridad", updated: "2026-12-14" },
  { path: "/baja", updated: "2026-12-14" },
] as const

/** Direcciones habituales en inglés que muestran la página en español. */
export const aliases: Record<string, string> = {
  "/about": "/sobre-warf",
  "/contact": "/contacto-legal",
  "/privacy": "/privacidad",
}

export const consentText =
  "Quiero recibir información de WARF por correo electrónico."

export const navLinks = [
  { href: "/#mision", label: "Misión" },
  { href: "/#principios", label: "Principios" },
  { href: "/#comunidad", label: "Comunidad" },
  { href: "/#preguntas", label: "Preguntas" },
] as const

export const legalLinks = [
  { href: "/aviso-legal", label: "Aviso legal" },
  { href: "/privacidad", label: "Política de privacidad" },
  { href: "/cookies", label: "Política de cookies" },
  { href: "/condiciones-de-uso", label: "Condiciones de uso" },
  { href: "/uso-responsable-ia", label: "Uso responsable de IA" },
  { href: "/seguridad", label: "Seguridad y confidencialidad" },
  { href: "/contacto-legal", label: "Contacto legal" },
] as const
