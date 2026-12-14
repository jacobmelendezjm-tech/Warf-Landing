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
