"use client"

import {
  BEASTS,
  BOXES,
  GROUND,
  LEG_BOXES,
  LEG_NAMES,
  LEG_PARTS,
  poseBeast,
  tailBox,
  type BeastName,
  type Box,
  type LegName,
} from "@/lib/beast-rig"
import { STRIDE, VIEW as TIGER_VIEW } from "@/lib/tiger-rig"

import { TigerPhoto, rigTigerPhoto } from "./tiger-photo"
import { WalkScene, setTransforms, type WalkState } from "./walk-scene"

const VIEW: [number, number, number, number] = [-50, 40, 950, 496]
const PIECES = {
  hind: ["thigh", "shank", "hock", "paw"],
  fore: ["arm", "forearm", "wrist", "paw"],
}

const rigFor = (beast: BeastName) => (svg: Element) => {
  const move = setTransforms(svg)
  return (state: WalkState) => {
    const p = poseBeast(beast, state)
    move("body", p.body)
    move("neck", p.neck)
    move("head", p.head)
    move("jaw", p.jaw)
    p.tail.forEach((t, i) => move(`tail${i}`, t))
    for (const l of LEG_NAMES)
      for (const k of LEG_PARTS) move(`${l}-${k}`, p.legs[l][k])
  }
}

/** El dibujo articulado; las piezas salen de scripts/beast-sprites.mjs. */
function Beast({ beast, rest }: { beast: BeastName; rest: WalkState }) {
  const p = poseBeast(beast, rest)
  const piece = (name: string, [x, y, width, height]: Box) => (
    <image
      href={`/${beast}/${name}.webp`}
      x={x}
      y={y}
      width={width}
      height={height}
    />
  )
  const leg = (name: LegName) => {
    const names = name.startsWith("hind") ? PIECES.hind : PIECES.fore
    const far = name.endsWith("Far") ? "-far" : ""
    return LEG_PARTS.map((k, i) => (
      <g key={k} data-part={`${name}-${k}`} transform={p.legs[name][k]}>
        {piece(names[i] + far, LEG_BOXES[names[i]])}
      </g>
    )).reverse()
  }
  return (
    <>
      <defs>
        <radialGradient id={`${beast}-shadow`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.9" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        cx="450"
        cy={GROUND}
        rx="350"
        ry="17"
        fill={`url(#${beast}-shadow)`}
      />
      {leg("hindFar")}
      {leg("foreFar")}
      {p.tail
        .map((t, i) => (
          <g key={i} data-part={`tail${i}`} transform={t}>
            {piece(`tail${i}`, tailBox(beast))}
          </g>
        ))
        .reverse()}
      <g data-part="body" transform={p.body}>
        {piece("body", BOXES.body)}
      </g>
      {leg("hindNear")}
      <g data-part="neck" transform={p.neck}>
        {piece("neck", BOXES.neck)}
        <g data-part="head" transform={p.head}>
          <g data-part="jaw" transform={p.jaw}>
            {piece("jaw", BOXES.jaw)}
          </g>
          {piece("head", BOXES.head)}
        </g>
      </g>
      {leg("foreNear")}
    </>
  )
}

// En calma cada uno se queda en su gesto: rugiendo y aullando.
const REST: WalkState = { phase: 0.12, pace: 0, time: 0, call: 1 }
const rigWolf = rigFor("lobo")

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
      beast="tigre"
      eyebrow="Ninguna vida es un trofeo"
      words={["Mira.", "Siente.", "Decide.", "Ruge."]}
      view={TIGER_VIEW}
      photo
      stride={STRIDE}
      rest={REST}
      rig={rigTigerPhoto}
      backdrop={<div className="walk-sun" />}
      foreground={
        <>
          <Grass id="grass-back" className="walk-grass walk-grass-back" />
          <Grass id="grass-front" className="walk-grass walk-grass-front" />
        </>
      }
    >
      <TigerPhoto />
    </WalkScene>
  )
}

/** Interludio antes de Inscripción: el lobo llama a la manada. */
export function WolfWalk() {
  return (
    <WalkScene
      beast="lobo"
      heading="left"
      eyebrow="Nadie aúlla solo"
      words={["Busca.", "Cuida.", "Aúlla.", "Únete."]}
      view={VIEW}
      stride={BEASTS.lobo.stride}
      rest={REST}
      rig={rigWolf}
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
    >
      <Beast beast="lobo" rest={REST} />
    </WalkScene>
  )
}
