"use server"

import { consentText } from "@/lib/site"
import { addSubscriber, removeSubscriber } from "@/lib/subscribers"
import { messages, validateConsent, validateEmail } from "@/lib/validation"

export type SignupState = {
  status: "idle" | "error" | "success" | "exists"
  message?: string
  fieldErrors?: { email?: string; consent?: string }
  email?: string
}

export async function subscribe(
  _prev: SignupState,
  formData: FormData
): Promise<SignupState> {
  const email = String(formData.get("email") ?? "").trim()
  const consent = formData.get("consent")

  // Campo trampa para bots: las personas no lo ven ni lo rellenan.
  if (String(formData.get("website") ?? "") !== "") {
    return { status: "success", message: "Inscripción recibida." }
  }

  const fieldErrors = {
    email: validateEmail(email) ?? undefined,
    consent: validateConsent(consent) ?? undefined,
  }
  if (fieldErrors.email || fieldErrors.consent) {
    return {
      status: "error",
      message: "Revisa los campos marcados para completar tu inscripción.",
      fieldErrors,
      email,
    }
  }

  try {
    const result = await addSubscriber(email, consentText)
    if (result === "exists") {
      return {
        status: "exists",
        message:
          "Este correo ya estaba inscrito en WARF. No tienes que hacer nada más.",
        email,
      }
    }
    return {
      status: "success",
      message: `Ya formas parte de WARF. Te escribiremos a ${email.toLowerCase()} solo con la información que has aceptado recibir.`,
      email,
    }
  } catch {
    return {
      status: "error",
      message:
        "No hemos podido completar tu inscripción por un problema técnico. Inténtalo de nuevo en unos minutos.",
      email,
    }
  }
}

export type UnsubscribeState = {
  status: "idle" | "error" | "success"
  message?: string
  email?: string
}

export async function unsubscribe(
  _prev: UnsubscribeState,
  formData: FormData
): Promise<UnsubscribeState> {
  const email = String(formData.get("email") ?? "").trim()
  const error = validateEmail(email, messages.emailEmptyUnsubscribe)
  if (error) return { status: "error", message: error, email }

  try {
    await removeSubscriber(email)
    // Mismo mensaje exista o no el correo, para no revelar quién está inscrito.
    return {
      status: "success",
      message:
        "Hecho. Si ese correo estaba inscrito, ya no recibirá información de WARF.",
    }
  } catch {
    return {
      status: "error",
      message:
        "No hemos podido procesar la baja. Inténtalo de nuevo en unos minutos.",
      email,
    }
  }
}
