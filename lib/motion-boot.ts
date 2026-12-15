// Compartido por servidor y cliente (sin "use client").
export const MOTION_KEY = "warf-motion"
export const MOTION_QUERY = "(prefers-reduced-motion: reduce)"

/** Script en línea para <head>: fija data-motion antes de pintar. */
export const motionBootScript = `try{var m=localStorage.getItem("${MOTION_KEY}");if(m!=="calm"&&m!=="full")m=matchMedia("${MOTION_QUERY}").matches?"calm":"full";document.documentElement.dataset.motion=m}catch(e){}`
