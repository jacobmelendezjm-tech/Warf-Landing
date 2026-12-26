import type Lenis from "lenis"

import { isCalm } from "./motion"

/** El scroll suave de la landing, mientras está en marcha (motion-layer). */
let smooth: Lenis | null = null
export const setSmoothScroll = (lenis: Lenis | null) => {
  smooth = lenis
}

/** Vuelve al principio de la página; en calma, de un salto. */
export function scrollToTop() {
  if (smooth) smooth.scrollTo(0, { duration: 1.4 })
  else window.scrollTo({ top: 0, behavior: isCalm() ? "instant" : "smooth" })
}
