import { cn } from "@/lib/utils"

/** Encabezado de sección: barra roja de marca + antetítulo + titular 900. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  lead,
  className,
  tone = "dark",
}: {
  id: string
  eyebrow: string
  title: React.ReactNode
  lead?: React.ReactNode
  className?: string
  tone?: "dark" | "light"
}) {
  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <div className="flex items-center gap-4">
        <span className="brand-bar" aria-hidden="true" />
        <p
          className={cn(
            "eyebrow",
            tone === "dark" ? "text-cloud/70" : "text-obsidian/70"
          )}
        >
          {eyebrow}
        </p>
      </div>
      <h2
        id={id}
        data-split
        className="text-4xl leading-[1.02] md:text-5xl lg:text-6xl"
      >
        {title}
      </h2>
      {lead ? (
        <p
          className={cn(
            "max-w-2xl text-lg leading-relaxed md:text-xl",
            tone === "dark" ? "text-cloud/80" : "text-obsidian/80"
          )}
        >
          {lead}
        </p>
      ) : null}
    </div>
  )
}
