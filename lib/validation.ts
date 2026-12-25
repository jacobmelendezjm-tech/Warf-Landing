/** Validación compartida entre el navegador y el servidor. */

const EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/

export const messages = {
  emailEmpty: "Escribe tu correo electrónico para poder inscribirte.",
  emailEmptyUnsubscribe: "Escribe el correo con el que te inscribiste.",
  emailInvalid:
    "Este correo no parece válido. Revisa que tenga el formato nombre@dominio.com.",
  emailTooLong: "Este correo es demasiado largo. Revisa que esté bien escrito.",
  consentMissing:
    "Marca la casilla para confirmar que quieres recibir información de WARF.",
} as const

export function validateEmail(
  raw: string,
  emptyMessage: string = messages.emailEmpty
): string | null {
  const email = raw.trim()
  if (!email) return emptyMessage
  if (email.length > 254) return messages.emailTooLong
  if (!EMAIL_RE.test(email)) return messages.emailInvalid
  return null
}

export function validateConsent(value: unknown): string | null {
  return value === true || value === "yes" ? null : messages.consentMissing
}

/** Erratas habituales en dominios de correo → el dominio que se quería. */
const TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.co": "gmail.com",
  "hotmial.com": "hotmail.com",
  "hotmai.com": "hotmail.com",
  "hotmal.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "outlok.com": "outlook.com",
  "outlook.con": "outlook.com",
  "yaho.com": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "iclod.com": "icloud.com",
  "icloud.con": "icloud.com",
}

/** Propone una corrección si el dominio parece una errata; si no, null. */
export function suggestEmail(email: string): string | null {
  const at = email.lastIndexOf("@")
  if (at < 1) return null
  const fix =
    TYPOS[
      email
        .slice(at + 1)
        .trim()
        .toLowerCase()
    ]
  return fix ? `${email.slice(0, at).trim()}@${fix}` : null
}
