"use client"

import { useSyncExternalStore } from "react"

/**
 * Preferencias de cookies.
 * - La preferencia se guarda en una cookie técnica propia: `warf_consent`
 *   (necesaria, 6 meses). No se usa para nada más.
 * - `analytics` (medición de audiencia con Vercel Web Analytics) está
 *   desactivada hasta que la persona la acepta.
 */

export const CONSENT_COOKIE = "warf_consent"
const MAX_AGE = 60 * 60 * 24 * 182 // ~6 meses

export type Consent = { analytics: boolean; decidedAt: string }

type Snapshot = {
  consent: Consent | null
  settingsOpen: boolean
  ready: boolean
}

let state: Snapshot = { consent: null, settingsOpen: false, ready: false }
const listeners = new Set<() => void>()

function emit(next: Partial<Snapshot>) {
  state = { ...state, ...next }
  listeners.forEach((l) => l())
}

function readCookie(): Consent | null {
  const match = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${CONSENT_COOKIE}=`))
  if (!match) return null
  try {
    const parsed = JSON.parse(decodeURIComponent(match.split("=")[1]))
    if (typeof parsed?.analytics === "boolean") return parsed as Consent
  } catch {}
  return null
}

function subscribe(listener: () => void) {
  if (!state.ready && typeof document !== "undefined") {
    state = { ...state, consent: readCookie(), ready: true }
  }
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const serverSnapshot: Snapshot = {
  consent: null,
  settingsOpen: false,
  ready: false,
}

export function useConsent() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => serverSnapshot
  )
}

export function saveConsent(analytics: boolean) {
  const consent: Consent = { analytics, decidedAt: new Date().toISOString() }
  const secure = location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(
    JSON.stringify(consent)
  )}; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax${secure}`
  emit({ consent, settingsOpen: false })
}

export function openCookieSettings() {
  emit({ settingsOpen: true })
}

export function closeCookieSettings() {
  emit({ settingsOpen: false })
}
