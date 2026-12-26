import type { NextConfig } from "next"

import { aliases } from "./lib/site"

const nextConfig: NextConfig = {
  // Sin el botón flotante de Next.js en localhost (los errores sí se muestran).
  devIndicators: false,
  // 90: las fotos de pelo se emborronan con la calidad por defecto (75).
  images: { qualities: [75, 90] },
  experimental: {
    // Estilos dentro del HTML: la primera visita no espera a otro archivo.
    inlineCss: true,
    // Pocos archivos de código grandes en vez de muchos pequeños.
    turbopackChunking: {
      minChunkSize: 5_000_000,
      maxChunkCountPerGroup: 1,
      maxMergeChunkSize: 10_000_000,
      requestCost: 10_000_000,
      firstPageLoadPriority: 1,
    },
  },
  rewrites: async () =>
    Object.entries(aliases).map(([source, destination]) => ({
      source,
      destination,
    })),
  // La misma dirección puede responder HTML o Markdown (ver proxy.ts).
  headers: async () => [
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
