"use client"

import * as React from "react"

/** Se cumple cuando la página ya ha cargado y el navegador está libre. */
export function afterLoad() {
  return new Promise<void>((resolve) => {
    const idle = () =>
      "requestIdleCallback" in window
        ? window.requestIdleCallback(() => resolve(), { timeout: 1500 })
        : setTimeout(resolve, 200)
    if (document.readyState === "complete") idle()
    else window.addEventListener("load", idle, { once: true })
  })
}

/** `true` cuando el elemento está a menos de una pantalla de verse. */
export function useNear(ref: React.RefObject<Element | null>) {
  const [near, setNear] = React.useState(false)
  React.useEffect(() => {
    const node = ref.current
    if (!node) return
    let alive = true
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        afterLoad().then(() => alive && setNear(true))
      },
      { rootMargin: "100% 0px" }
    )
    io.observe(node)
    return () => {
      alive = false
      io.disconnect()
    }
  }, [ref])
  return near
}
