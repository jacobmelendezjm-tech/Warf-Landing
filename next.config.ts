import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Sin el botón flotante de Next.js en localhost (los errores sí se muestran).
  devIndicators: false,
  // 90: las fotos de pelo se emborronan con la calidad por defecto (75).
  images: { qualities: [75, 90] },
}

export default nextConfig
