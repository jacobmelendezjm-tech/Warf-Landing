"use client"

import * as React from "react"

/**
 * Preferencia de movimiento: la del sistema («reducir movimiento»). También
 * vive en <html data-motion="calm|full">, que usa el CSS (ver lib/boot).
 */
import { MOTION_QUERY as QUERY } from "./boot"

/** ¿Está la web en calma (sin animaciones no esenciales)? Solo en el cliente. */
export function isCalm(): boolean {
  return window.matchMedia(QUERY).matches
}

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY)
  const onSystem = () => {
    document.documentElement.dataset.motion = isCalm() ? "calm" : "full"
    cb()
  }
  mq.addEventListener("change", onSystem)
  return () => mq.removeEventListener("change", onSystem)
}

/** `null` en el servidor y en la hidratación; después, true/false. */
export function useCalm(): boolean | null {
  return React.useSyncExternalStore<boolean | null>(
    subscribe,
    isCalm,
    () => null
  )
}
