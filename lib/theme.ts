"use client"

import * as React from "react"
import { flushSync } from "react-dom"

import { THEME_KEY } from "./boot"
import { isCalm } from "./motion"

/**
 * Tema de la web: oscuro por defecto (la guía de marca es «dark-first») o
 * claro, si se elige con el interruptor. La elección se guarda en el
 * navegador; el estado vive en <html data-theme="light"> (ver lib/boot).
 */
const listeners = new Set<() => void>()

const isLight = () => document.documentElement.dataset.theme === "light"

function apply(light: boolean) {
  const root = document.documentElement
  if (light) root.dataset.theme = "light"
  else delete root.dataset.theme
  root.classList.toggle("dark", !light)
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", light ? "#f5f5f5" : "#171717")
  listeners.forEach((l) => l())
}

/** Cambia el tema; el nuevo se abre en círculo desde `origin`. */
export function setLight(light: boolean, origin?: Element) {
  try {
    localStorage.setItem(THEME_KEY, light ? "light" : "dark")
  } catch {}
  const root = document.documentElement
  if (!origin || isCalm() || !document.startViewTransition) return apply(light)
  const r = origin.getBoundingClientRect()
  root.style.setProperty("--tx", `${r.left + r.width / 2}px`)
  root.style.setProperty("--ty", `${r.top + r.height / 2}px`)
  root.dataset.themeSwitch = ""
  const done = () => delete root.dataset.themeSwitch
  document
    .startViewTransition(() => flushSync(() => apply(light)))
    .finished.then(done, done)
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  const onStorage = (e: StorageEvent) =>
    e.key === THEME_KEY && apply(e.newValue === "light")
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(cb)
    window.removeEventListener("storage", onStorage)
  }
}

/** `null` en el servidor y en la hidratación; después, true/false. */
export function useLight(): boolean | null {
  return React.useSyncExternalStore<boolean | null>(
    subscribe,
    isLight,
    () => null
  )
}
