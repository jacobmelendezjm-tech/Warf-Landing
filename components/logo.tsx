import Image from "next/image"

import whiteLogo from "@/public/brand/warf-logo-white.png"
import blackLogo from "@/public/brand/warf-logo-black.png"
import { cn } from "@/lib/utils"

/**
 * Logotipo oficial de WARF (Brand Guidelines, pág. 2).
 * - Blanco sobre fondos oscuros, negro sobre fondos claros.
 * - Proporción original fija (sin estirar ni recolorear).
 * - Sin `variant` sigue al tema de la web.
 * - Ancho mínimo digital: 120 px.
 */
export function Logo({
  variant,
  width = 152,
  priority = false,
  className,
}: {
  variant?: "white" | "black"
  width?: number
  priority?: boolean
  className?: string
}) {
  const safeWidth = Math.max(width, 120)
  const draw = (src: typeof whiteLogo, show?: string) => (
    <Image
      src={src}
      alt="WARF, World Animals Rights Foundation"
      width={safeWidth}
      height={Math.round((safeWidth * src.height) / src.width)}
      priority={priority}
      quality={90}
      className={cn(show, className)}
      style={{ minWidth: 120, height: "auto" }}
    />
  )
  if (variant) return draw(variant === "white" ? whiteLogo : blackLogo)
  return (
    <>
      {draw(whiteLogo, "hidden dark:block")}
      {draw(blackLogo, "dark:hidden")}
    </>
  )
}
