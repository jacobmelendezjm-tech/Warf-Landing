import * as THREE from "three"

/**
 * Escena del puntillismo de la portada. Corre en un hilo aparte (Web Worker):
 * preparar la tarjeta gráfica tarda y, en el hilo de la página, la congelaría.
 * No usa nada del DOM; la página le avisa del tamaño, el cursor y el tema.
 */
export type StartMessage = {
  type: "start"
  canvas: OffscreenCanvas
  image: ImageBitmap
  width: number
  height: number
  dpr: number
  small: boolean
  coarse: boolean
  ink: number
}
export type SceneMessage =
  | StartMessage
  | { type: "size"; width: number; height: number }
  | { type: "pointer"; x: number; y: number; inside: boolean }
  | { type: "ink"; ink: number }
  | { type: "visible"; visible: boolean }

const scope = self as unknown as {
  onmessage: ((e: MessageEvent<SceneMessage>) => void) | null
  postMessage: (message: "ready" | "failed") => void
}

let update: ((message: SceneMessage) => void) | undefined

scope.onmessage = ({ data }) => {
  if (data.type !== "start") return update?.(data)
  try {
    update = start(data)
    scope.postMessage("ready")
  } catch {
    // Sin tarjeta gráfica: se queda la foto.
    scope.postMessage("failed")
  }
}

function start(options: StartMessage) {
  const { canvas, image: img, dpr, small, coarse } = options
  let { width, height, ink } = options

  // Antes que nada: si no hay tarjeta gráfica, no se trabaja en balde. Sin
  // ella lo dibujaría el procesador, a tirones.
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    powerPreference: "high-performance",
    failIfMajorPerformanceCaveat: true,
  })
  if (!context) throw new Error("sin tarjeta gráfica")
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true })
  renderer.setPixelRatio(dpr)

  const cols = small ? 190 : 300
  const rows = Math.round((cols * img.height) / img.width)

  // Muestreo de la foto: luz → presencia, tamaño y profundidad.
  const off = new OffscreenCanvas(cols, rows)
  const ctx2d = off.getContext("2d", { willReadFrequently: true })!
  ctx2d.drawImage(img, 0, 0, cols, rows)
  const data = ctx2d.getImageData(0, 0, cols, rows).data

  // La misma foto desenfocada: lo que destaca sobre ella es detalle (pelo,
  // bigotes, borde de la oreja) y se dibuja aunque la zona sea oscura.
  const mini = new OffscreenCanvas(Math.round(cols / 9), Math.round(rows / 9))
  const miniCtx = mini.getContext("2d")!
  miniCtx.imageSmoothingQuality = "high"
  miniCtx.drawImage(off, 0, 0, mini.width, mini.height)
  ctx2d.drawImage(mini, 0, 0, cols, rows)
  const soft = ctx2d.getImageData(0, 0, cols, rows).data
  const lum = (d: Uint8ClampedArray, i: number) =>
    (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255
  const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

  const worldH = 2
  const worldW = (worldH * cols) / rows
  const targets: number[] = []
  const starts: number[] = []
  const lumAttr: number[] = []
  const rands: number[] = []
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      // Fondo fuera: solo cuenta la luz por encima del gris del estudio.
      const i = y * cols + x
      const n = lum(data, i)
      const base = Math.pow(clamp((n - 0.1) / 0.52), 0.6)
      const l = clamp(base + clamp((n - lum(soft, i)) * 4, -0.25, 0.6))
      if (l < 0.08) continue
      // Bordes difuminados para que no se lea el rectángulo de la foto.
      const edge = Math.min(x / cols, 1 - x / cols, y / rows, 1 - y / rows)
      const fade = Math.min(edge / 0.06, 1)
      if (Math.random() > Math.min(l * 1.5, 1) * fade) continue
      const jx = (Math.random() - 0.5) / cols
      const jy = (Math.random() - 0.5) / rows
      const tx = (x / cols - 0.5 + jx) * worldW
      const ty = (0.5 - y / rows + jy) * worldH
      const tz = (base - 0.45) * 0.5 + (Math.random() - 0.5) * 0.04
      targets.push(tx, ty, tz)
      // Origen: una nube amplia y profunda.
      const a = Math.random() * Math.PI * 2
      const rad = 1.4 + Math.random() * 2.2
      starts.push(
        Math.cos(a) * rad,
        Math.sin(a) * rad * 0.8,
        -1.5 + Math.random() * 3
      )
      lumAttr.push(l)
      rands.push(Math.random())
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(targets, 3)
  )
  geometry.setAttribute("aStart", new THREE.Float32BufferAttribute(starts, 3))
  geometry.setAttribute("aLum", new THREE.Float32BufferAttribute(lumAttr, 1))
  geometry.setAttribute("aRand", new THREE.Float32BufferAttribute(rands, 1))

  const uniforms = {
    uProgress: { value: 0 },
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(9, 9) },
    uHover: { value: 0 },
    uInk: { value: ink }, // 0 = blanca, 1 = negra
    uSize: { value: (small ? 13 : 11.5) * dpr },
  }

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute vec3 aStart;
      attribute float aLum;
      attribute float aRand;
      uniform float uProgress;
      uniform float uTime;
      uniform vec2 uMouse;
      uniform float uHover;
      uniform float uSize;
      varying float vLum;
      void main() {
        float delay = aRand * 0.45;
        float p = clamp((uProgress - delay) / 0.55, 0.0, 1.0);
        p = 1.0 - pow(1.0 - p, 4.0);
        vec3 pos = mix(aStart, position, p);
        // Respiración: deriva mínima de cada partícula.
        pos.x += sin(uTime * 0.7 + aRand * 40.0) * 0.004;
        pos.y += cos(uTime * 0.6 + aRand * 25.0) * 0.004;
        // El cursor aparta las partículas y las acerca a cámara.
        vec2 d = pos.xy - uMouse;
        float dist = length(d);
        float force = smoothstep(0.26, 0.0, dist) * uHover * p;
        pos.xy += normalize(d + 1e-5) * force * 0.07;
        pos.z += force * 0.22;
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * (0.45 + aLum * 0.9) / -mv.z;
        vLum = aLum;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vLum;
      uniform float uInk;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;
        float soft = smoothstep(0.5, 0.05, d);
        vec3 col = mix(vec3(0.96) * (0.6 + 0.5 * vLum), vec3(0.06), uInk);
        float a = mix(0.45 + 0.55 * vLum, 0.6 + 0.4 * vLum, uInk);
        gl_FragColor = vec4(col, soft * a);
      }
    `,
  })

  const points = new THREE.Points(geometry, material)
  const scene = new THREE.Scene()
  scene.add(points)
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 20)

  const resize = () => {
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    // Encaja el retrato entero, con aire alrededor.
    const fit = 1.04
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2)
    const distH = ((worldH / 2) * fit) / Math.tan(halfFov)
    const distW = ((worldW / 2) * fit) / (Math.tan(halfFov) * camera.aspect)
    camera.position.z = Math.max(distH, distW)
    camera.updateProjectionMatrix()
  }
  resize()

  let pointer = { x: 0, y: 0, inside: false }
  // Solo se dibuja cuando la portada está a la vista.
  let visible = true
  const t0 = performance.now()
  const assemble = 2.8
  let rotX = 0
  let rotY = 0
  let raf = 0
  const render = () => {
    raf = requestAnimationFrame(render)
    const t = (performance.now() - t0) / 1000
    uniforms.uTime.value = t
    uniforms.uInk.value += (ink - uniforms.uInk.value) * 0.12
    uniforms.uProgress.value = Math.min(t / assemble, 1)

    const halfH =
      Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z
    const halfW = halfH * camera.aspect
    const mouse = uniforms.uMouse.value
    mouse.x += (pointer.x * halfW - mouse.x) * 0.15
    mouse.y += (pointer.y * halfH - mouse.y) * 0.15
    uniforms.uHover.value +=
      ((pointer.inside && !coarse ? 1 : 0) - uniforms.uHover.value) * 0.06

    // Paralaje 3D: el retrato gira levemente hacia el cursor;
    // en táctil, un balanceo lento para revelar la profundidad.
    const tx = coarse ? Math.sin(t * 0.4) * 0.05 : -pointer.y * 0.12
    const ty = coarse ? Math.sin(t * 0.3) * 0.12 : pointer.x * 0.22
    rotX += (tx - rotX) * 0.05
    rotY += (ty - rotY) * 0.05
    points.rotation.x = rotX
    points.rotation.y = rotY

    renderer.render(scene, camera)
  }
  render()

  return (message: SceneMessage) => {
    if (message.type === "size") {
      ;({ width, height } = message)
      resize()
    } else if (message.type === "pointer") pointer = message
    else if (message.type === "ink") ink = message.ink
    else if (message.type === "visible" && message.visible !== visible) {
      visible = message.visible
      cancelAnimationFrame(raf)
      if (visible) render()
    }
  }
}
