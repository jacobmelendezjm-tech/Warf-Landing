"use client"

import { RAT, TIGER, WOLF } from "@/lib/beasts"

import { WalkScene } from "./walk-scene"

/** Interludio tras la Misión: un tigre de Bengala cruza ante el sol y ruge. */
export function TigerWalk() {
  return (
    <WalkScene
      beast={TIGER}
      eyebrow="Ninguna vida es un trofeo"
      words={["Mira.", "Siente.", "Decide.", "Ruge."]}
      sky={<div className="walk-sun" />}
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
      sky={
        <>
          <div className="walk-stars" />
          <div className="walk-moon" />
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
