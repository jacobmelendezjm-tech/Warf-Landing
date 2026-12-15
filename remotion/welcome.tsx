import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion"

/**
 * Bienvenida tras el alta: partículas que convergen en un anillo, un check
 * que se dibuja y el mensaje. Reacciona al resultado del formulario.
 */
export type WelcomeProps = { variant: "success" | "exists" }

export const WELCOME = {
  fps: 30,
  durationInFrames: 120,
  width: 1280,
  height: 720,
} as const

const FONT = "var(--font-sans), Inter, system-ui, sans-serif"
const CX = 640
const CY = 270
const R = 92

export const Welcome: React.FC<WelcomeProps> = ({ variant }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const title =
    variant === "success"
      ? "Te damos la bienvenida a WARF."
      : "Ya formabas parte de WARF."
  const sub =
    variant === "success"
      ? "Te escribiremos como máximo una vez al mes."
      : "No hace falta hacer nada más. Gracias por volver."

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#171717",
        fontFamily: FONT,
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          background: `radial-gradient(520px circle at 50% 38%, rgba(220,38,38,${interpolate(
            frame,
            [10, 40],
            [0, 0.2],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          )}), transparent 65%)`,
        }}
      />
      <Particles />
      <Ring />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 430,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          textAlign: "center",
        }}
      >
        <div
          style={{
            color: "#f5f5f5",
            fontSize: 60,
            fontWeight: 900,
            letterSpacing: "-0.03em",
            opacity: interpolate(frame, [38, 52], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            translate: `0 ${interpolate(frame, [38, 60], [40, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            })}px`,
          }}
        >
          {title}
        </div>
        <div
          style={{
            color: "rgba(245,245,245,0.8)",
            fontSize: 32,
            fontWeight: 300,
            opacity: interpolate(frame, [52, 0.5 * fps + 52], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          {sub}
        </div>
      </div>
    </AbsoluteFill>
  )
}

/** 36 partículas que viajan desde el borde hasta el anillo. */
function Particles() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return (
    <>
      {Array.from({ length: 36 }, (_, i) => {
        const a = (i / 36) * Math.PI * 2
        const far = 380 + random(`d${i}`) * 260
        const p = spring({
          frame: frame - random(`t${i}`) * 10,
          fps,
          config: { damping: 18, mass: 0.7 },
        })
        const dist = interpolate(p, [0, 1], [far, R])
        const size = 6 + random(`s${i}`) * 6
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: CX + Math.cos(a) * dist - size / 2,
              top: CY + Math.sin(a) * dist - size / 2,
              width: size,
              height: size,
              borderRadius: "50%",
              backgroundColor: i % 6 === 0 ? "#dc2626" : "#f5f5f5",
              opacity: interpolate(frame, [0, 6, 30, 40], [0, 0.9, 0.9, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          />
        )
      })}
    </>
  )
}

/** Anillo en relieve con el arco rojo y el check que se dibuja. */
function Ring() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const circ = 2 * Math.PI * R
  const pop = spring({ frame: frame - 22, fps, config: { damping: 12 } })
  return (
    <div
      style={{
        position: "absolute",
        left: CX - 130,
        top: CY - 130,
        width: 260,
        height: 260,
        borderRadius: "50%",
        background: "linear-gradient(145deg, #1d1d1d, #131313)",
        boxShadow:
          "16px 16px 36px rgba(0,0,0,0.6), -12px -12px 30px rgba(255,255,255,0.04)",
        scale: interpolate(pop, [0, 1], [0.6, 1]),
        opacity: interpolate(frame, [18, 26], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      <svg width={260} height={260} viewBox="0 0 260 260">
        <circle
          cx={130}
          cy={130}
          r={R}
          fill="none"
          stroke="rgba(245,245,245,0.12)"
          strokeWidth={10}
        />
        <circle
          cx={130}
          cy={130}
          r={R}
          fill="none"
          stroke="#dc2626"
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={interpolate(frame, [24, 54], [circ, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.65, 0, 0.35, 1),
          })}
          transform="rotate(-90 130 130)"
        />
        <path
          d="M92 133 L118 159 L170 105"
          fill="none"
          stroke="#f5f5f5"
          strokeWidth={14}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={120}
          strokeDashoffset={interpolate(frame, [40, 58], [120, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.33, 1, 0.68, 1),
          })}
        />
      </svg>
    </div>
  )
}
