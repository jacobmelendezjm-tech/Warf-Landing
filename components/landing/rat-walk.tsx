"use client"

import { GROUND, STRIDE, poseRat, type LegName } from "@/lib/rat-rig"

import { WalkScene, setTransforms, type WalkState } from "./walk-scene"

const LEGS: LegName[] = ["hindNear", "foreNear", "hindFar", "foreFar"]

// Pose de partida (y única en calma): a medio paso, mirando al frente.
const REST: WalkState = { phase: 0.12, pace: 0.55, time: 0, call: 0 }
const rest = poseRat(REST)

/** Prepara el dibujo: devuelve la función que lo coloca en cada fotograma. */
function rig(svg: SVGSVGElement) {
  const move = setTransforms(svg)
  return (state: WalkState) => {
    const p = poseRat(state)
    move("body", p.body)
    move("head", p.head)
    move("jaw", p.jaw)
    move("whiskers", p.whiskers)
    move("tail", p.tail.shape, "d")
    move("rings", p.tail.rings, "d")
    for (const l of LEGS) {
      move(`${l}-upper`, p.legs[l].upper)
      move(`${l}-lower`, p.legs[l].lower)
      move(`${l}-foot`, p.legs[l].foot)
    }
  }
}

function renderLeg(name: LegName) {
  const hind = name.startsWith("hind")
  const l = rest.legs[name]
  return (
    <>
      <g data-part={`${name}-foot`} transform={l.foot}>
        {hind ? (
          <image href="/rat/foot.webp" x={-16} y={-18} width={92} height={36} />
        ) : (
          <image href="/rat/hand.webp" x={-16} y={-18} width={72} height={36} />
        )}
      </g>
      <g data-part={`${name}-lower`} transform={l.lower}>
        {hind ? (
          <image
            href="/rat/shank.webp"
            x={-20}
            y={-22}
            width={96}
            height={44}
          />
        ) : (
          <image
            href="/rat/forearm.webp"
            x={-18}
            y={-18}
            width={96}
            height={36}
          />
        )}
      </g>
      <g data-part={`${name}-upper`} transform={l.upper}>
        {hind ? (
          <image
            href="/rat/thigh.webp"
            x={-44}
            y={-46}
            width={134}
            height={92}
          />
        ) : (
          <image href="/rat/arm.webp" x={-30} y={-30} width={104} height={60} />
        )}
      </g>
    </>
  )
}

/** El paseo de la rata del logotipo: acaba alzando la cabeza, como en él. */
export function RatWalk() {
  return (
    <WalkScene
      beast="rata"
      eyebrow="Cada vida deja huella"
      words={["Siente.", "Juega.", "Elige.", "Importa."]}
      view={[-110, 10, 960, 392]}
      stride={STRIDE}
      rest={REST}
      rig={rig}
    >
      <defs>
        <linearGradient id="rat-tail" x1="0" x2="1">
          <stop offset="0" stopColor="#d9bdb5" />
          <stop offset="1" stopColor="#6d5752" />
        </linearGradient>
        <radialGradient id="rat-shadow">
          <stop offset="0" stopColor="#000" stopOpacity="0.85" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        cx="450"
        cy={GROUND + 2}
        rx="330"
        ry="15"
        fill="url(#rat-shadow)"
      />
      <g opacity="0.5">
        {renderLeg("hindFar")}
        {renderLeg("foreFar")}
      </g>
      <path data-part="tail" d={rest.tail.shape} fill="url(#rat-tail)" />
      <path
        data-part="rings"
        d={rest.tail.rings}
        stroke="#1d1412"
        strokeOpacity="0.5"
        strokeWidth="1.3"
      />
      <g data-part="body" transform={rest.body}>
        <image href="/rat/body.webp" x={190} y={120} width={480} height={230} />
      </g>
      {renderLeg("hindNear")}
      {renderLeg("foreNear")}
      <g data-part="head" transform={rest.head}>
        <g data-part="jaw" transform={rest.jaw}>
          <image href="/rat/jaw.webp" x={640} y={140} width={160} height={94} />
        </g>
        <image href="/rat/head.webp" x={545} y={36} width={275} height={206} />
        <g
          data-part="whiskers"
          transform={rest.whiskers}
          stroke="#f5f5f5"
          strokeOpacity="0.75"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        >
          <path d="M764 152C800 128 826 122 848 124" />
          <path d="M766 156C804 146 834 148 856 156" />
          <path d="M764 161C798 168 822 182 840 198" />
          <path d="M756 163C776 184 786 204 790 224" />
          <path d="M752 154C736 136 722 118 712 96" strokeOpacity="0.35" />
        </g>
      </g>
    </WalkScene>
  )
}
