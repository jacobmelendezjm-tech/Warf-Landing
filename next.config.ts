import type { NextConfig } from "next"

import { aliases } from "./lib/site"

const nextConfig: NextConfig = {
  // Sin el botón flotante de Next.js en localhost (los errores sí se muestran).
  devIndicators: false,
  // 90: las fotos de pelo se emborronan con la calidad por defecto (75).
  images: { qualities: [75, 90] },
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
