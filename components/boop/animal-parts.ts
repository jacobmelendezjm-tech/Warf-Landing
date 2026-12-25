/**
 * Rasgos de animal para las caras boopface: orejas (detrás de la cabeza) y
 * hocico, bigotes y manchas (delante). Se dibujan en el mismo lienzo de
 * 240 × 240 que usa boopface y se insertan dentro de su cabeza, así que
 * asienten, saltan y se inclinan con ella.
 */
export type AnimalSpec = {
  name: string
  /** Lo que «dice» en la manada. */
  says: string
  shape: "cat" | "pillow" | "original"
  /** Piel del catálogo de boopface; si falta, se usa `color`. */
  skin?: number
  color?: string
  eyes?: string
  /** Capa trasera: orejas, crestas. */
  back: string
  /** Capa sobre la piel, debajo de los ojos: manchas. Gira con la cara. */
  marks?: string
  /** Capa delantera: hocico, nariz, bigotes. Gira con la cara. */
  front: string
}

/** Dibuja la parte izquierda y su reflejo. */
const pair = (s: string) => `${s}<g transform="matrix(-1 0 0 1 240 0)">${s}</g>`

const whiskers = (color: string, y = 168) =>
  pair(
    `<g stroke="${color}" stroke-width="3" stroke-linecap="round" fill="none"><path d="M84 ${y}Q52 ${y - 8} 24 ${y - 6}"/><path d="M84 ${y + 9}Q54 ${y + 10} 28 ${y + 18}"/></g>`
  )
const mouth = (color: string, y = 176) =>
  `<path d="M120 ${y - 8}V${y}M120 ${y}Q112 ${y + 11} 102 ${y + 4}M120 ${y}Q128 ${y + 11} 138 ${y + 4}" stroke="${color}" stroke-width="4" stroke-linecap="round" fill="none"/>`
const nose = (color: string, y = 163, w = 11) =>
  `<path d="M${120 - w} ${y - 5}Q120 ${y - 11} ${120 + w} ${y - 5}Q${120 + w - 2} ${y + 5} 120 ${y + 8}Q${120 - w + 2} ${y + 5} ${120 - w} ${y - 5}Z" fill="${color}"/><ellipse cx="${120 - w * 0.35}" cy="${y - 4}" rx="${w * 0.3}" ry="2" fill="#fff" fill-opacity=".55"/>`
const pointedEar = (fur: string, inner: string, tip = "") =>
  pair(
    `<path d="M34 104Q26 40 40 14Q46 6 56 14Q88 38 106 66Z" fill="${fur}"/><path d="M48 84Q42 48 50 30Q72 46 86 66Z" fill="${inner}"/>${tip ? `<path d="M34 46Q36 24 40 14Q46 6 56 14Q66 22 74 30Q52 32 34 46Z" fill="${tip}"/>` : ""}`
  )

export const ANIMALS = {
  rata: {
    name: "Rata",
    says: "Exploro, juego y me asusto. Tengo mi propio mundo.",
    shape: "original",
    color: "#9a8f8c",
    eyes: "#17110f",
    back: pair(
      `<circle cx="48" cy="52" r="42" fill="#8a7d7a"/><circle cx="50" cy="55" r="28" fill="#f0a3a8"/>`
    ),
    marks: `<ellipse cx="120" cy="188" rx="58" ry="40" fill="#efe7e3"/>`,
    front: `${whiskers("#f5f5f5", 170)}${nose("#ee7f8b", 165, 12)}<path d="M120 173V181" stroke="#6d5450" stroke-width="4" stroke-linecap="round"/><path d="M111 181h8v13q-8 1-8-5zM121 181h8v8q0 6-8 5z" fill="#fffdf6" stroke="#cbbfb6" stroke-width="1.5"/>`,
  },
  cerdo: {
    name: "Cerdo",
    says: "No soy un producto. Soy alguien.",
    shape: "original",
    color: "#f7a8b8",
    eyes: "#2b1518",
    back: pair(
      `<path d="M30 92Q14 40 34 22Q66 22 98 56Z" fill="#ec8ca1"/><path d="M42 78Q32 50 42 38Q62 42 78 58Z" fill="#d66f88"/>`
    ),
    marks: pair(
      `<ellipse cx="56" cy="168" rx="18" ry="12" fill="#f27f97" fill-opacity=".55"/>`
    ),
    front: `<rect x="82" y="152" width="76" height="46" rx="23" fill="#ee8198"/><rect x="86" y="154" width="68" height="20" rx="10" fill="#fff" fill-opacity=".18"/>${pair(`<ellipse cx="106" cy="175" rx="7" ry="10" fill="#9c3d55"/>`)}`,
  },
  vaca: {
    name: "Vaca",
    says: "Mi vida me importa. Igual que a ti la tuya.",
    shape: "original",
    color: "#fbf6ee",
    eyes: "#1b1310",
    back: pair(
      `<path d="M66 50Q44 38 46 10Q48 4 54 10Q62 30 88 38Z" fill="#e9cf9c"/><path d="M50 74Q14 48 -4 68Q-6 96 26 104Q44 104 54 94Z" fill="#6b4128"/><path d="M40 82Q18 68 8 76Q10 90 30 94Z" fill="#f0a9a6"/>`
    ),
    marks: `<path d="M20 30H104Q116 74 104 118Q84 162 44 154Q16 136 10 100Z" fill="#6b4128"/><path d="M196 176Q176 188 184 216L240 216V160Q214 158 196 176Z" fill="#6b4128"/>`,
    front: `<ellipse cx="120" cy="182" rx="60" ry="29" fill="#f5b5b0"/>${pair(`<ellipse cx="98" cy="176" rx="7" ry="9" fill="#8a4a48"/>`)}<path d="M102 196Q120 205 138 196" stroke="#8a4a48" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  },
  pollito: {
    name: "Pollito",
    says: "Ser pequeño no me hace menos.",
    shape: "original",
    color: "#ffd23f",
    eyes: "#1d1406",
    back: `<path d="M120 44Q96 26 98 6Q112 10 118 22Q122 2 138 -2Q142 14 132 26Q146 18 156 24Q150 42 128 48Z" fill="#ffb71c"/>${pair(`<path d="M32 112Q0 116 -2 146Q18 160 44 146Z" fill="#ffb71c"/>`)}`,
    marks: pair(
      `<ellipse cx="54" cy="166" rx="17" ry="11" fill="#ff9d2e" fill-opacity=".6"/>`
    ),
    front: `<path d="M94 168Q120 146 146 168Q134 180 120 180Q106 180 94 168Z" fill="#ff8a1f"/><path d="M98 171Q120 178 142 171Q134 192 120 194Q106 192 98 171Z" fill="#e06a0c"/><ellipse cx="114" cy="163" rx="9" ry="3" fill="#fff" fill-opacity=".45"/>`,
  },
  zorro: {
    name: "Zorro",
    says: "Mi abrigo es mío.",
    shape: "cat",
    color: "#f0712c",
    eyes: "#1a0d06",
    back: pointedEar("#f0712c", "#ffe3cf", "#2a1610"),
    marks: `${pair(`<path d="M0 142Q52 132 84 160Q104 178 120 176V240H0Z" fill="#fff4ea"/>`)}`,
    front: `${nose("#2a1610", 165, 13)}${mouth("#2a1610", 180)}`,
  },
  tigre: {
    name: "Tigre",
    says: "No nací para el espectáculo.",
    shape: "original",
    color: "#ff9a2e",
    eyes: "#160b03",
    back: pair(
      `<circle cx="52" cy="50" r="33" fill="#2a1508"/><circle cx="53" cy="52" r="21" fill="#fff1de"/>`
    ),
    marks: `<path d="M112 28H128L122 76H118ZM88 32L104 34L108 66ZM152 32L136 34L132 66Z" fill="#2a1508"/>${pair(`<path d="M14 96L54 108L16 114ZM14 128L48 134L18 146ZM20 162L52 160L28 178Z" fill="#2a1508"/><ellipse cx="66" cy="84" rx="20" ry="9" fill="#fff1de"/>`)}<ellipse cx="120" cy="190" rx="52" ry="32" fill="#fff1de"/>`,
    front: `${whiskers("#fff8ef", 178)}${nose("#e26a78", 166, 13)}${mouth("#2a1508", 181)}`,
  },
  husky: {
    name: "Perro",
    says: "Quererme también es respetarme.",
    shape: "cat",
    color: "#5d7189",
    eyes: "#10243a",
    back: pointedEar("#4b5d74", "#f3c6c3"),
    marks: `${pair(`<path d="M120 92Q98 66 72 78Q40 92 34 128Q36 182 70 214H120Z" fill="#fdfdfb"/>`)}`,
    front: `${nose("#1b2430", 165, 14)}${mouth("#1b2430", 181)}<path d="M111 187Q120 192 129 187Q130 204 120 205Q110 204 111 187Z" fill="#f0808d"/>`,
  },
  conejo: {
    name: "Conejo",
    says: "Que no me oigas no significa que no sienta.",
    shape: "original",
    color: "#d9b48f",
    eyes: "#22140b",
    back: `<g transform="translate(0 14)">${pair(`<path d="M62 62Q34 -8 50 -42Q64 -58 80 -38Q100 0 98 54Z" fill="#c99f78"/><path d="M70 48Q50 -6 60 -28Q68 -36 76 -22Q88 8 88 46Z" fill="#f4b1b0"/>`)}</g>`,
    marks: `<ellipse cx="120" cy="190" rx="50" ry="36" fill="#fbf0e3"/>`,
    front: `${whiskers("#fff8ef", 172)}${nose("#ee7f8b", 165, 10)}${mouth("#6e4a32", 179)}`,
  },
  gato: {
    name: "Gato",
    says: "Te elijo cuando me dejas elegir.",
    shape: "cat",
    skin: 2101,
    back: pointedEar("#f39a34", "#ffc9c4"),
    front: `${whiskers("#fff8ef", 172)}${nose("#ee6f7c", 164, 10)}${mouth("#5a2a0c", 178)}`,
  },
} satisfies Record<string, AnimalSpec>

export type AnimalKind = keyof typeof ANIMALS

const NS = "http://www.w3.org/2000/svg"
const REST = { x: 120, y: 126 }

function layer(html: string) {
  const g = document.createElementNS(NS, "g")
  g.setAttribute("pointer-events", "none")
  g.innerHTML = html
  return g
}

/**
 * Inserta los rasgos en la cabeza de una cara ya montada y los hace girar
 * con la mirada: siguen el desplazamiento de los ojos que calcula boopface.
 * Si cambia su estructura interna, no hace nada: queda la cara de serie.
 */
export function dressAnimal(host: HTMLElement, spec: AnimalSpec) {
  const root = host.shadowRoot
  if (!root) return () => {}
  // boopface rehace la cabeza al cargar la forma o la vista 3D: si nuestros
  // rasgos ya no están, se vuelven a poner.
  let worn = putOn(root, spec)
  const mo = new MutationObserver(() => {
    if (worn && worn.anchor.isConnected && worn.top.isConnected) return
    worn?.remove()
    worn = putOn(root, spec)
    mo.takeRecords()
  })
  mo.observe(root, { childList: true, subtree: true })
  return () => {
    mo.disconnect()
    worn?.remove()
  }
}

function putOn(root: ShadowRoot, spec: AnimalSpec) {
  const motion = root.getElementById("headMotion")
  const head = root.getElementById("head")
  const left = root.getElementById("leftEye")
  const right = root.getElementById("rightEye")
  if (!motion || !head || !left || !right) return null

  const back = layer(spec.back)
  const front = layer(spec.front)
  motion.insertBefore(back, motion.firstChild)

  // Volumen y manchas, recortados a la silueta y por debajo de los ojos.
  let marks: SVGElement | null = null
  let skin: SVGElement | null = null
  if (!spec.skin) {
    const id = `luz-${Math.random().toString(36).slice(2, 8)}`
    skin = layer(
      `<defs><radialGradient id="${id}" cx=".36" cy=".2" r=".95"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></radialGradient></defs><g data-marks>${spec.marks ?? ""}</g><rect x="0" y="0" width="240" height="240" fill="url(#${id})"/>`
    )
    if (root.getElementById("headClip"))
      skin.setAttribute("clip-path", "url(#headClip)")
    marks = skin.querySelector("[data-marks]")
    head.after(skin)
  }
  motion.appendChild(front)

  // Los párpados son del color de la piel: se limitan al hueco del ojo para
  // que no tapen las manchas.
  const lids = root.querySelector("#eyeMaskClip rect")
  for (const [k, v] of [
    ["x", -29],
    ["y", -32],
    ["width", 58],
    ["height", 64],
  ])
    lids?.setAttribute(String(k), String(v))

  // Brillo en la mirada: acompaña a cada ojo y se apaga al parpadear.
  const glints = [left, right].map((eye) => {
    const g = layer(
      `<circle cx="8" cy="-11" r="7" fill="#fff"/><circle cx="-8" cy="9" r="3.4" fill="#fff" fill-opacity=".7"/>`
    )
    eye.parentNode?.appendChild(g)
    return g
  })
  const isOpen = (side: "left" | "right") => {
    const base = root.getElementById(`${side}Base`)
    const top = root.getElementById(`${side}Top`)
    const num = (el: Element | null, k: string, d: number) =>
      parseFloat(el?.getAttribute(k) ?? "") || d
    return (
      num(base, "ry", 0) > 20 &&
      num(base, "opacity", 0) > 0.6 &&
      num(top, "y", -126) < -112
    )
  }

  const read = (el: Element) => {
    const m = /translate\(\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/.exec(
      el.getAttribute("transform") ?? ""
    )
    return m ? [parseFloat(m[1]), parseFloat(m[2])] : null
  }
  const follow = () => {
    glints.forEach((g, i) => {
      g.setAttribute(
        "transform",
        (i ? right : left).getAttribute("transform") ?? ""
      )
      g.setAttribute("opacity", isOpen(i ? "right" : "left") ? "1" : "0")
    })
    const a = read(left)
    const b = read(right)
    if (!a || !b) return
    const dx = (a[0] + b[0]) / 2 - REST.x
    const dy = (a[1] + b[1]) / 2 - REST.y
    // El hocico sobresale: se mueve más. Las orejas, en sentido contrario.
    front.setAttribute(
      "transform",
      `translate(${(dx * 1.12).toFixed(1)} ${(dy * 0.9).toFixed(1)})`
    )
    marks?.setAttribute(
      "transform",
      `translate(${(dx * 0.8).toFixed(1)} ${(dy * 0.6).toFixed(1)})`
    )
    back.setAttribute(
      "transform",
      `translate(${(dx * -0.16).toFixed(1)} ${(dy * -0.12).toFixed(1)})`
    )
  }
  follow()
  const mo = new MutationObserver(follow)
  for (const eye of [left, right])
    mo.observe(eye, {
      attributes: true,
      attributeFilter: ["transform", "ry", "y", "opacity"],
      subtree: true,
    })
  return {
    anchor: back,
    top: front,
    remove() {
      mo.disconnect()
      back.remove()
      glints.forEach((g) => g.remove())
      front.remove()
      skin?.remove()
    },
  }
}
