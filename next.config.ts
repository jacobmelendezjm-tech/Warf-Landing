import type { NextConfig } from "next"

import { aliases } from "./lib/site"

const production = process.env.NODE_ENV === "production"
const gzip = {
  type: "header",
  key: "accept-encoding",
  value: ".*gzip.*",
} as const

const plain = { type: "query", key: "plain" } as const

const cache = (seconds: number, extra = "") => ({
  key: "Cache-Control",
  value: `public, max-age=${seconds}${extra}`,
})

const nextConfig: NextConfig = {
  // Sin el botón flotante de Next.js en localhost (los errores sí se muestran).
  devIndicators: false,
  // 90: las fotos de pelo se emborronan con la calidad por defecto (75).
  images: { qualities: [75, 90] },
  experimental: {
    // Pocos archivos de código grandes en vez de muchos pequeños.
    turbopackChunking: {
      minChunkSize: 5_000_000,
      maxChunkCountPerGroup: 1,
      maxMergeChunkSize: 10_000_000,
      requestCost: 10_000_000,
      firstPageLoadPriority: 1,
    },
  },
  rewrites: async () => ({
    // Se miran antes que los archivos estáticos. Vercel comprime con Brotli y
    // hay analizadores (Pingdom) que solo reconocen gzip: se entrega gzip a
    // todo el que lo acepta, que son todos los navegadores.
    beforeFiles: production
      ? [
          {
            source: "/:file(_next/static/.*\\.(?:js|css))",
            destination: "/api/gzip?file=:file",
            has: [gzip],
            missing: [plain],
          },
          {
            source: "/",
            destination: "/api/gzip",
            has: [
              gzip,
              { type: "header", key: "accept", value: ".*text/html.*" },
            ],
            // Ni la navegación interna ni el envío del formulario.
            missing: [
              plain,
              { type: "header", key: "rsc" },
              { type: "header", key: "next-action" },
              { type: "header", key: "content-type" },
            ],
          },
        ]
      : [],
    afterFiles: Object.entries(aliases).map(([source, destination]) => ({
      source,
      destination,
    })),
    fallback: [],
  }),
  // La misma dirección puede responder HTML o Markdown (ver proxy.ts).
  headers: async () => [
    // Imágenes de los animales: con versión en la dirección (ART en lib/beasts).
    {
      source: "/:animal(tigre|lobo|rata)/:ruta*",
      has: [{ type: "query", key: "v" }],
      headers: [cache(31536000, ", immutable")],
    },
    { source: "/icon.png", headers: [cache(2592000)] },
    { source: "/:carpeta(vendor|video)/:ruta*", headers: [cache(604800)] },
    {
      source: "/((?!_next/|.*\\.).*)",
      headers: [
        {
          key: "Vary",
          // Lo que ya envía Next.js, más Accept. En local Next.js lo reescribe.
          value:
            "rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch, Accept",
        },
      ],
    },
  ],
}

export default nextConfig
