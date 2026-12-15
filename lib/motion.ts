"use client"

import * as React from "react"

/**
 * Preferencia de movimiento de la web.
 *
 * Por defecto sigue al sistema («reducir movimiento»). El interruptor de la
 * cabecera permite elegir «Calma» o «Activo»; la elección se guarda en el
 * navegador y manda sobre la del sistema. El estado vive en
 * <html data-motion="calm|full">, que también usa el CSS.
 */
import { MOTION_KEY, MOTION_QUERY as QUERY } from "./motion-boot"

const listeners = new Set<() => void>()

function stored(): "calm" | "full" | null {
  try {
    const v = localStorage.getItem(MOTION_KEY)
    return v === "calm" || v === "full" ? v : null
  } catch {
    return null
  }
}

/** ¿Está la web en calma (sin animaciones no esenciales)? Solo en el cliente. */
export function isCalm(): boolean {
  const s = stored()
  if (s) return s === "calm"
  return window.matchMedia(QUERY).matches
}

function apply() {
  document.documentElement.dataset.motion = isCalm() ? "calm" : "full"
  listeners.forEach((l) => l())
}

export function setCalm(calm: boolean) {
  try {
    localStorage.setItem(MOTION_KEY, calm ? "calm" : "full")
  } catch {}
  apply()
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  const mq = window.matchMedia(QUERY)
  const onSystem = () => apply()
  const onStorage = (e: StorageEvent) => e.key === MOTION_KEY && apply()
  mq.addEventListener("change", onSystem)
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(cb)
    mq.removeEventListener("change", onSystem)
    window.removeEventListener("storage", onStorage)
  }
}

/** `null` en el servidor y en la hidratación; después, true/false. */
export function useCalm(): boolean | null {
  return React.useSyncExternalStore<boolean | null>(
    subscribe,
    isCalm,
    () => null
  )
}
