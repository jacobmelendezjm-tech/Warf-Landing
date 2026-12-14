/** Datos y enlaces compartidos de la landing de WARF. */

export const PENDING = "Pendiente de confirmar"

export const org = {
  name: "World Animals Rights Foundation",
  short: "WARF",
  legalForm: `${PENDING} (asociación o fundación sin ánimo de lucro)`,
  taxId: PENDING,
  address: PENDING,
  registry: PENDING,
  contactEmail: PENDING,
  privacyEmail: PENDING,
  lastUpdated: "14 de diciembre de 2026",
} as const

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
