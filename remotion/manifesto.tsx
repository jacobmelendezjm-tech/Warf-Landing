import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion"

import ciervo from "@/public/photos/ciervo-xl.webp"
import lobo from "@/public/photos/lobo-xl.webp"
import rata from "@/public/photos/rata-xl.webp"

/**
 * Manifiesto de WARF: cuatro escenas de tipografía en movimiento sobre la
 * fotografía de la guía. En la web lo controla el scroll (la persona avanza
 * y retrocede el vídeo) y el cursor desplaza levemente las capas.
 */
export type ManifestoProps = {
  /** Posición del cursor normalizada en [-1, 1]. */
  pointer: { x: number; y: number }
}

export const MANIFESTO = {
  fps: 30,
  durationInFrames: 300,
  width: 1920,
  height: 900,
  /** Formato alto para móvil: el texto se lee sin ampliar. */
  portrait: { width: 1080, height: 1240 },
} as const

const SCENE = 75
const FONT = "var(--font-sans), Inter, system-ui, sans-serif"

const scenes = [
  {
    img: lobo.src,
    position: "50% 35%",
    lines: ["La conciencia", "emerge de la vida."],
  },
  {
    img: rata.src,
    position: "60% 45%",
    lines: ["Una rata que explora", "vive su mundo a su manera."],
  },
  {
    img: ciervo.src,
    position: "35% 50%",
    lines: ["Un ciervo que se mantiene alerta", "siente lo que le pasa."],
  },
] as const

export const Manifesto: React.FC<ManifestoProps> = ({ pointer }) => {
  const { fps } = useVideoConfig()
  return (
    <AbsoluteFill style={{ backgroundColor: "#171717", fontFamily: FONT }}>
      {scenes.map((s, i) => (
        <Sequence
          key={s.img}
          from={i * SCENE}
          durationInFrames={SCENE + Math.round(0.5 * fps)}
          name={`Escena ${i + 1}`}
        >
          <PhotoScene
            img={s.img}
            position={s.position}
            lines={s.lines}
            index={i}
            pointer={pointer}
          />
        </Sequence>
      ))}
      <Sequence from={3 * SCENE} name="Cierre">
        <Closing pointer={pointer} />
      </Sequence>
      <Progress />
    </AbsoluteFill>
  )
}

function PhotoScene({
  img,
  position,
  lines,
  index,
  pointer,
}: {
  img: string
  position: string
  lines: readonly string[]
  index: number
  pointer: { x: number; y: number }
}) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const total = SCENE + Math.round(0.5 * fps)

  return (
    <AbsoluteFill
      style={{
        // Fundido de entrada (salvo la primera) y de salida hacia la siguiente.
        opacity: interpolate(
          frame,
          [0, 0.5 * fps, total - 0.5 * fps, total],
          [index === 0 ? 1 : 0, 1, 1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        ),
      }}
    >
      <Img
        alt=""
        src={img}
        style={{
          position: "absolute",
          inset: "-4%",
          // Tailwind limita las imágenes al 100 %: aquí deben desbordar.
          maxWidth: "none",
          width: "108%",
          height: "108%",
          objectFit: "cover",
          objectPosition: position,
          // Ken Burns lento + paralaje con el cursor.
          scale: interpolate(frame, [0, total], [1.12, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.22, 1, 0.36, 1),
          }),
          translate: `${pointer.x * -24}px ${pointer.y * -16}px`,
        }}
      />
      {/* Velo para que el texto respire: Obsidian desde la izquierda. */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(23,23,23,0.92) 0%, rgba(23,23,23,0.55) 45%, rgba(23,23,23,0.1) 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: "0 7.3%",
          gap: 8,
          translate: `${pointer.x * 10}px ${pointer.y * 6}px`,
          // El texto sale antes del fundido para no solaparse con el siguiente.
          opacity: interpolate(frame, [SCENE - 14, SCENE - 2], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <Eyebrow index={index} />
        {lines.map((line, i) => (
          <Line key={line} text={line} delay={8 + i * 10} bold={i === 0} />
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  )
}

function Eyebrow({ index }: { index: number }) {
  const frame = useCurrentFrame()
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 24,
        marginBottom: 28,
        opacity: interpolate(frame, [0, 12], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      <div
        style={{
          height: 10,
          backgroundColor: "#dc2626",
          width: interpolate(frame, [0, 18], [0, 80], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.22, 1, 0.36, 1),
          }),
        }}
      />
      <span
        style={{
          color: "rgba(245,245,245,0.75)",
          fontSize: 30,
          fontWeight: 700,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
        }}
      >
        Manifiesto · 0{index + 1}
      </span>
    </div>
  )
}

/** Línea que sube palabra a palabra desde una máscara. */
function Line({
  text,
  delay,
  bold,
  accent,
}: {
  text: string
  delay: number
  bold?: boolean
  accent?: string
}) {
  const frame = useCurrentFrame()
  const words = text.split(" ")
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        columnGap: "0.28em",
        fontSize: bold ? 120 : 76,
        fontWeight: bold ? 900 : 300,
        lineHeight: 1.04,
        letterSpacing: bold ? "-0.03em" : "-0.01em",
        color: "#f5f5f5",
        maxWidth: 1500,
      }}
    >
      {words.map((w, i) => (
        <span
          key={i}
          style={{
            overflow: "hidden",
            display: "inline-block",
            // Hueco para g, j, p bajo la máscara.
            paddingBottom: "0.2em",
            marginBottom: "-0.2em",
          }}
        >
          <span
            style={{
              display: "inline-block",
              color: w === accent ? "#dc2626" : undefined,
              translate: `0 ${interpolate(
                frame,
                [delay + i * 3, delay + i * 3 + 16],
                [125, 0],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.bezier(0.16, 1, 0.3, 1),
                }
              )}%`,
            }}
          >
            {w}
          </span>
        </span>
      ))}
    </div>
  )
}

function Closing({ pointer }: { pointer: { x: number; y: number } }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#171717",
        opacity: interpolate(frame, [0, 0.5 * fps], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      {/* Halo rojo que sigue al cursor: el único acento de la escena. */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(900px circle at ${50 + pointer.x * 20}% ${
            50 + pointer.y * 20
          }%, rgba(220,38,38,0.22), transparent 60%)`,
        }}
      />
      <AbsoluteFill
        style={{ justifyContent: "center", padding: "0 7.3%", gap: 8 }}
      >
        <Eyebrow index={3} />
        <Line text="Todo ser que siente" delay={10} bold />
        <Line text="merece respeto." delay={20} bold accent="respeto." />
      </AbsoluteFill>
    </AbsoluteFill>
  )
}

/** Barra de progreso fina: muestra al usuario que el vídeo avanza con él. */
function Progress() {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()
  return (
    <div
      style={{
        position: "absolute",
        left: "7.3%",
        right: "7.3%",
        bottom: 70,
        height: 3,
        backgroundColor: "rgba(245,245,245,0.15)",
      }}
    >
      <div
        style={{
          height: "100%",
          backgroundColor: "#dc2626",
          width: `${(frame / (durationInFrames - 1)) * 100}%`,
        }}
      />
    </div>
  )
}
