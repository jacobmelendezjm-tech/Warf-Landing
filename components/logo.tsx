import Image from "next/image"

import whiteLogo from "@/public/brand/warf-logo-white.png"
import blackLogo from "@/public/brand/warf-logo-black.png"

/**
 * Logotipo oficial de WARF (Brand Guidelines, pág. 2).
 * - Blanco sobre fondos oscuros, negro sobre fondos claros.
 * - Proporción original fija (sin estirar ni recolorear).
 * - Ancho mínimo digital: 120 px.
 */
export function Logo({
  variant = "white",
  width = 152,
  priority = false,
  className,
}: {
  variant?: "white" | "black"
  width?: number
  priority?: boolean
  className?: string
}) {
  const src = variant === "white" ? whiteLogo : blackLogo
  const safeWidth = Math.max(width, 120)
  return (
    <Image
      src={src}
      alt="WARF, World Animals Rights Foundation"
      width={safeWidth}
      height={Math.round((safeWidth * src.height) / src.width)}
      priority={priority}
      className={className}
      style={{ minWidth: 120, height: "auto" }}
    />
  )
}
