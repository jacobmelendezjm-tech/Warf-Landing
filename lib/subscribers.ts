import "server-only"

/**
 * Almacén de inscripciones.
 *
 * PROVISIONAL: guarda las altas en memoria del servidor. Sirve para probar el
 * recorrido completo, pero en Vercel los datos no persisten entre instancias.
 * Ver PENDIENTES.md: este es el único archivo que hay que conectar a Supabase.
 */

export type Subscriber = {
  email: string
  consentText: string
  consentedAt: string
}

type Store = Map<string, Subscriber>

const globalForStore = globalThis as unknown as { __warfSubscribers?: Store }
const store: Store = (globalForStore.__warfSubscribers ??= new Map())

export async function addSubscriber(
  email: string,
  consentText: string
): Promise<"created" | "exists"> {
  const key = email.toLowerCase()
  if (store.has(key)) return "exists"
  store.set(key, {
    email: key,
    consentText,
    consentedAt: new Date().toISOString(),
  })
  return "created"
}

export async function removeSubscriber(email: string): Promise<void> {
  store.delete(email.toLowerCase())
}
