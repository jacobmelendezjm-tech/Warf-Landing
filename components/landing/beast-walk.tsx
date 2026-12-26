"use client"

import { RAT, TIGER, WOLF } from "@/lib/beasts"

import { WalkScene } from "./walk-scene"

/** Hierba alta: briznas repetidas, en dos planos con distinta velocidad. */
const BLADES = Array.from({ length: 46 }, (_, i) => {
  const x = i * 13 + ((i * 37) % 11)
  const h = 34 + ((i * 53) % 62)
  const lean = ((i * 29) % 34) - 17
  return `M${x} 110Q${x + lean * 0.2} ${110 - h * 0.6} ${x + lean} ${110 - h}Q${x + 4 + lean * 0.2} ${110 - h * 0.5} ${x + 6} 110Z`
}).join("")
function Grass({ id, className }: { id: string; className: string }) {
  return (
    <svg className={className} aria-hidden="true">
      <defs>
        <pattern id={id} width="600" height="110" patternUnits="userSpaceOnUse">
          <path d={BLADES} fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="110" fill={`url(#${id})`} />
    </svg>
  )
}

/** Interludio tras la Misión: un tigre de Bengala cruza ante el sol y ruge. */
export function TigerWalk() {
  return (
    <WalkScene
      beast={TIGER}
      eyebrow="Ninguna vida es un trofeo"
      words={["Mira.", "Siente.", "Decide.", "Ruge."]}
      backdrop={<div className="walk-sun" />}
      foreground={
        <>
          <Grass id="grass-back" className="walk-grass walk-grass-back" />
          <Grass id="grass-front" className="walk-grass walk-grass-front" />
        </>
      }
    />
  )
}

/** Interludio antes de Inscripción: el lobo llama a la manada. */
export function WolfWalk() {
  return (
    <WalkScene
      beast={WOLF}
      heading="left"
      eyebrow="Nadie aúlla solo"
      words={["Busca.", "Cuida.", "Aúlla.", "Únete."]}
      backdrop={
        <>
          <div className="walk-stars" />
          <div className="walk-moon" />
          <svg
            className="walk-ridge"
            viewBox="0 0 1200 160"
            preserveAspectRatio="none"
          >
            <path d="M0 160V96L90 58L170 92L270 30L360 84L450 52L560 104L660 44L760 90L850 62L960 110L1060 50L1140 86L1200 64V160Z" />
          </svg>
        </>
      }
    />
  )
}

/** El paseo de la rata del logotipo: acaba alzando el hocico, como en él. */
export function RatWalk() {
  return (
    <WalkScene
      beast={RAT}
      eyebrow="Cada vida deja huella"
      words={["Siente.", "Juega.", "Elige.", "Importa."]}
    />
  )
}
