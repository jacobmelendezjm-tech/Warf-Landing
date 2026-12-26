// Compartido por servidor y cliente (sin "use client").
export const MOTION_QUERY = "(prefers-reduced-motion: reduce)"
export const THEME_KEY = "warf-theme"

/** Script en línea para <head>: fija movimiento y tema antes de pintar. */
export const bootScript = `(function(){var d=document.documentElement;try{d.dataset.motion=matchMedia("${MOTION_QUERY}").matches?"calm":"full"}catch(e){}try{if(localStorage.getItem("${THEME_KEY}")==="light"){d.dataset.theme="light";d.classList.remove("dark")}localStorage.removeItem("warf-motion")}catch(e){}})()`
