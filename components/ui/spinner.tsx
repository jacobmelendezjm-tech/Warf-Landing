import { cn } from "cn"

/**
 * Spinner de WARF: pista hundida y arco Signal Red que gira.
 * Con «reducir movimiento» el arco late en lugar de girar.
 */
function Spinner({
  className,
  label = "Cargando",
  ...props
}: React.ComponentProps<"span"> & { label?: string }) {
  return (
    <span
      data-slot="spinner"
      role="status"
      aria-label={label}
      className={cn("relative inline-block size-4 shrink-0", className)}
      {...props}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="size-full motion-safe:animate-spin motion-reduce:animate-pulse"
      >
        <circle
          cx="12"
          cy="12"
          r="9.5"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="3"
        />
        <path
          d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

export { Spinner }
