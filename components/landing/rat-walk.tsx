"use client"

import * as React from "react"

import { useCalm } from "@/lib/motion"
import { GROUND, STRIDE, poseRat, type LegName } from "@/lib/rat-rig"
import { cn } from "@/lib/utils"

const WORDS = ["Siente.", "Juega.", "Elige.", "Importa."]
const VIEW = { x: -110, y: 10, w: 960, h: 392 }

// Pose de partida (y única en calma): a medio paso, mirando al frente.
const REST = { phase: 0.12, pace: 0.55, time: 0, call: 0 }

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

/**
 * El paseo de la rata del logotipo.
 *
 * La escena se queda fija mientras se hace scroll y la rata cruza la pantalla
 * a la velocidad de quien lee: anda si bajas, se da la vuelta si subes y se
 * para a olfatear si te detienes. Cada paso cubre justo la distancia que
 * recorre, así que los pies no patinan. Al final alza la cabeza y abre la
 * boca, como en el logotipo. En calma, la escena es una imagen quieta.
 */
export function RatWalk() {
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const stageRef = React.useRef<HTMLDivElement>(null)
  const moverRef = React.useRef<HTMLDivElement>(null)
  const svgRef = React.useRef<SVGSVGElement>(null)
  const trailRef = React.useRef<HTMLDivElement>(null)
  const wordsRef = React.useRef<HTMLParagraphElement>(null)
  const calm = useCalm()

  React.useEffect(() => {
    const wrap = wrapRef.current
    const stage = stageRef.current
    const mover = moverRef.current
    const svg = svgRef.current
    const trail = trailRef.current
    const words = wordsRef.current
    if (!wrap || !stage || !mover || !svg || !trail || !words) return

    const part = (name: string) =>
      svg.querySelector<SVGElement>(`[data-part="${name}"]`)!
    const el = {
      body: part("body"),
      head: part("head"),
      jaw: part("jaw"),
      whiskers: part("whiskers"),
      tail: part("tail"),
      rings: part("rings"),
    }
    const legs = (
      ["hindNear", "foreNear", "hindFar", "foreFar"] as LegName[]
    ).map((name) => ({
      name,
      upper: part(`${name}-upper`),
      lower: part(`${name}-lower`),
      foot: part(`${name}-foot`),
    }))
    const paint = (state: Parameters<typeof poseRat>[0]) => {
      const p = poseRat(state)
      el.body.setAttribute("transform", p.body)
      el.head.setAttribute("transform", p.head)
      el.jaw.setAttribute("transform", p.jaw)
      el.whiskers.setAttribute("transform", p.whiskers)
      el.tail.setAttribute("d", p.tail.shape)
      el.rings.setAttribute("d", p.tail.rings)
      for (const l of legs) {
        const q = p.legs[l.name]
        l.upper.setAttribute("transform", q.upper)
        l.lower.setAttribute("transform", q.lower)
        l.foot.setAttribute("transform", q.foot)
      }
    }
    const spans = Array.from(words.children) as HTMLElement[]

    if (calm !== false) {
      paint(REST)
      mover.style.transform = ""
      trail.style.clipPath = ""
      spans.forEach((s) => (s.dataset.on = ""))
      return
    }

    let stageW = 0
    let stageH = 0
    let ratW = 0
    const measure = () => {
      stageW = stage.clientWidth
      stageH = stage.clientHeight
      ratW = mover.offsetWidth
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stage)

    // Progreso: empieza cuando la escena asoma y acaba al soltarse.
    const progress = () => {
      const r = wrap.getBoundingClientRect()
      const lead = stageH * 0.45
      return clamp((lead - r.top) / (r.height - stageH + lead))
    }
    const targetX = (p: number) => {
      const from = -ratW * 0.8
      // Reserva el último tramo para la llamada, ya parada.
      const to = stageW - ratW * 0.98
      return from + (to - from) * clamp(p / 0.88)
    }

    let x = targetX(progress())
    let phase = 0
    let pace = 0
    let call = 0
    let facing = 1
    let turn = 1
    let last = performance.now()
    let raf = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const ease = (k: number) => 1 - Math.exp(-dt * k)

      const p = progress()
      const prev = x
      x += (targetX(p) - x) * ease(6)
      const dx = x - prev
      const speed = Math.abs(dx) / Math.max(dt, 0.001)

      // Solo se gira si de verdad cambia el sentido de la marcha.
      if (speed > 60) turn = Math.sign(dx)
      facing += (turn - facing) * ease(11)
      phase += (dx * turn * (VIEW.w / ratW)) / STRIDE
      pace += (clamp(speed / (ratW * 0.35)) - pace) * ease(8)
      call += ((p > 0.9 && pace < 0.35 ? 1 : 0) - call) * ease(5)

      // Una vuelta en perspectiva: nunca se queda de canto.
      const flip = Math.abs(facing) < 0.12 ? 0.12 * turn : facing
      mover.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`
      svg.style.transform = `scaleX(${flip.toFixed(3)})`
      paint({ phase, pace, time: now / 1000, call })

      const nose = x + ratW * 0.6
      trail.style.clipPath = `inset(0 ${Math.max(0, stageW - x - ratW * 0.42).toFixed(0)}px 0 0)`
      stage.style.setProperty("--rat-x", `${nose.toFixed(0)}px`)
      spans.forEach((s, i) => {
        const on = p > 0.16 + i * 0.2
        if (on !== "on" in s.dataset) {
          if (on) s.dataset.on = ""
          else delete s.dataset.on
        }
      })
    }

    // Solo trabaja cuando la escena está a la vista.
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    })
    io.observe(wrap)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      svg.style.transform = ""
    }
  }, [calm])

  const rest = React.useMemo(() => poseRat(REST), [])

  const renderLeg = (name: LegName) => {
    const hind = name.startsWith("hind")
    const l = rest.legs[name]
    return (
      <>
        <g data-part={`${name}-foot`} transform={l.foot}>
          {hind ? (
            <image
              href="/rat/foot.webp"
              x={-16}
              y={-18}
              width={92}
              height={36}
            />
          ) : (
            <image
              href="/rat/hand.webp"
              x={-16}
              y={-18}
              width={72}
              height={36}
            />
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
            <image
              href="/rat/arm.webp"
              x={-30}
              y={-30}
              width={104}
              height={60}
            />
          )}
        </g>
      </>
    )
  }

  return (
    <div ref={wrapRef} className="rat-walk border-t border-border">
      <div ref={stageRef} className="rat-stage">
        <div className="container-warf relative flex flex-1 flex-col justify-center gap-6 pt-24 md:gap-8">
          <p className="flex items-center gap-4">
            <span className="brand-bar" aria-hidden="true" />
            <span className="eyebrow text-cloud/70">Cada vida deja huella</span>
          </p>
          <p
            ref={wordsRef}
            className="flex flex-col text-[17vw] leading-[0.98] font-black tracking-tight md:flex-row md:justify-between md:text-[clamp(2.5rem,5.4vw,5.6rem)]"
          >
            {WORDS.map((w) => (
              <span key={w} className="rat-word last:data-on:text-signal">
                {w}{" "}
              </span>
            ))}
          </p>
        </div>

        <div aria-hidden="true" className="relative">
          <div ref={trailRef} className="rat-trail" />
          <div ref={moverRef} className="rat-mover">
            <svg
              ref={svgRef}
              viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
              className={cn("block w-full overflow-visible")}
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
              <path
                data-part="tail"
                d={rest.tail.shape}
                fill="url(#rat-tail)"
              />
              <path
                data-part="rings"
                d={rest.tail.rings}
                stroke="#1d1412"
                strokeOpacity="0.5"
                strokeWidth="1.3"
              />
              <g data-part="body" transform={rest.body}>
                <image
                  href="/rat/body.webp"
                  x={190}
                  y={120}
                  width={480}
                  height={230}
                />
              </g>
              {renderLeg("hindNear")}
              {renderLeg("foreNear")}
              <g data-part="head" transform={rest.head}>
                <g data-part="jaw" transform={rest.jaw}>
                  <image
                    href="/rat/jaw.webp"
                    x={640}
                    y={140}
                    width={160}
                    height={94}
                  />
                </g>
                <image
                  href="/rat/head.webp"
                  x={545}
                  y={36}
                  width={275}
                  height={206}
                />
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
                  <path
                    d="M752 154C736 136 722 118 712 96"
                    strokeOpacity="0.35"
                  />
                </g>
              </g>
            </svg>
          </div>
          <div className="rat-ground" />
        </div>
      </div>
    </div>
  )
}
