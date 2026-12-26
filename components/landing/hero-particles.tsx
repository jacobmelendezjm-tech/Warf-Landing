"use client"

import * as React from "react"
import { afterLoad } from "@/lib/lazy"
import { SmartImage } from "@/components/ui/smart-image"
import { Spinner } from "@/components/ui/spinner"

import { cn } from "@/lib/utils"
import rata from "@/public/photos/rata.webp"
import { useCalm } from "@/lib/motion"
import { useLight } from "@/lib/theme"

/**
 * Pieza 3D de la portada: el retrato de la rata se forma con miles de
 * partículas que se reúnen al cargar («la conciencia emerge de la vida»),
 * tienen profundidad según la luz de la foto y se apartan del cursor. Al pasar
 * el cursor la foto desaparece y queda solo el puntillismo, en la tinta del
 * tema: blanco en oscuro, negro en claro.
 *
 * La foto real se pinta primero (LCP rápido y alternativa sin WebGL o con
 * «reducir movimiento»). Three.js se descarga aparte, solo en el cliente.
 */
export function HeroParticles({ className }: { className?: string }) {
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = React.useState(false)
  // Formado el retrato, queda la foto nítida; las partículas vuelven al pasar
  // el cursor.
  const [settled, setSettled] = React.useState(false)
  const [loading3d, setLoading3d] = React.useState(false)
  const calm = useCalm()
  const light = useLight()
  // La lee cada fotograma: cambiar de tema no vuelve a montar la escena.
  const inkRef = React.useRef(0)
  React.useEffect(() => {
    inkRef.current = light ? 1 : 0
  }, [light])

  React.useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    if (calm !== false) return
    const probe = document.createElement("canvas")
    if (!probe.getContext("webgl2") && !probe.getContext("webgl")) return

    let disposed = false
    let cleanup = () => {}
    let settle = 0
    const loadingFrame = requestAnimationFrame(() => setLoading3d(true))

    ;(async () => {
      await afterLoad()
      if (disposed) return
      const THREE = await import("three")
      const img = await loadImage(rata.src)
      if (disposed) return

      const coarse = window.matchMedia("(pointer: coarse)").matches
      const small = window.innerWidth < 768
      const cols = small ? 190 : 300
      const rows = Math.round((cols * img.height) / img.width)

      // Muestreo de la foto: luz → presencia, tamaño y profundidad.
      const off = document.createElement("canvas")
      off.width = cols
      off.height = rows
      const ctx2d = off.getContext("2d", { willReadFrequently: true })!
      ctx2d.drawImage(img, 0, 0, cols, rows)
      const data = ctx2d.getImageData(0, 0, cols, rows).data

      // La misma foto desenfocada: lo que destaca sobre ella es detalle (pelo,
      // bigotes, borde de la oreja) y se dibuja aunque la zona sea oscura.
      const mini = document.createElement("canvas")
      mini.width = Math.round(cols / 9)
      mini.height = Math.round(rows / 9)
      const miniCtx = mini.getContext("2d")!
      miniCtx.imageSmoothingQuality = "high"
      miniCtx.drawImage(off, 0, 0, mini.width, mini.height)
      ctx2d.drawImage(mini, 0, 0, cols, rows)
      const soft = ctx2d.getImageData(0, 0, cols, rows).data
      const lum = (d: Uint8ClampedArray, i: number) =>
        (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) /
        255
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
      geometry.setAttribute(
        "aStart",
        new THREE.Float32BufferAttribute(starts, 3)
      )
      geometry.setAttribute(
        "aLum",
        new THREE.Float32BufferAttribute(lumAttr, 1)
      )
      geometry.setAttribute("aRand", new THREE.Float32BufferAttribute(rands, 1))

      const dpr = Math.min(window.devicePixelRatio, 2)
      const uniforms = {
        uProgress: { value: 0 },
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(9, 9) },
        uHover: { value: 0 },
        uInk: { value: inkRef.current }, // 0 = blanca, 1 = negra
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
      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: false,
        powerPreference: "high-performance",
      })
      renderer.setPixelRatio(dpr)

      const resize = () => {
        const { width, height } = canvas.getBoundingClientRect()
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
      const ro = new ResizeObserver(resize)
      ro.observe(wrap)

      // Puntero → coordenadas del plano z = 0.
      const pointer = { x: 0, y: 0, inside: false }
      const onMove = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect()
        const nx = ((e.clientX - r.left) / r.width) * 2 - 1
        const ny = -(((e.clientY - r.top) / r.height) * 2 - 1)
        pointer.x = nx
        pointer.y = ny
        pointer.inside = Math.abs(nx) < 1.15 && Math.abs(ny) < 1.15
      }
      const onLeave = () => (pointer.inside = false)
      window.addEventListener("pointermove", onMove, { passive: true })
      document.addEventListener("pointerleave", onLeave)

      // Solo se dibuja cuando la portada está a la vista.
      let visible = true
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
      })
      io.observe(wrap)

      const t0 = performance.now()
      const assemble = 2.8
      let rotX = 0
      let rotY = 0
      let raf = 0
      const render = () => {
        raf = requestAnimationFrame(render)
        if (!visible || document.hidden) return
        const t = (performance.now() - t0) / 1000
        uniforms.uTime.value = t
        uniforms.uInk.value += (inkRef.current - uniforms.uInk.value) * 0.12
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
      setReady(true)
      settle = window.setTimeout(() => setSettled(true), 3600)
      setLoading3d(false)

      cleanup = () => {
        cancelAnimationFrame(raf)
        ro.disconnect()
        io.disconnect()
        window.removeEventListener("pointermove", onMove)
        document.removeEventListener("pointerleave", onLeave)
        geometry.dispose()
        material.dispose()
        renderer.dispose()
      }
    })().catch(() => {
      // Sin WebGL o sin imagen: se queda la foto.
      setLoading3d(false)
    })

    return () => {
      cancelAnimationFrame(loadingFrame)
      disposed = true
      window.clearTimeout(settle)
      setSettled(false)
      cleanup()
      // En calma vuelve la foto.
      setReady(false)
      setLoading3d(false)
    }
  }, [calm])

  return (
    <div
      ref={wrapRef}
      className={cn("surface-dark group/hero relative rounded-xl", className)}
      // Sin fondo propio: al irse la foto, las partículas quedan sobre la página.
      style={{ backgroundColor: "transparent" }}
    >
      <div
        aria-hidden="true"
        className={cn(
          "halo-signal pointer-events-none absolute -inset-[15%] transition-opacity duration-700",
          ready && !settled && "opacity-0",
          settled && "pointer-fine:group-hover/hero:opacity-0"
        )}
      />
      <SmartImage
        src={rata}
        alt="Retrato de estudio de una rata parda con la mirada alzada, sobre un fondo oscuro."
        fill
        priority
        sizes="(min-width: 1024px) 42vw, (min-width: 768px) 75vw, 100vw"
        className={cn(
          "rounded-xl object-cover object-[60%_50%] transition-opacity duration-700 ease-out",
          ready && !settled && "opacity-0",
          settled && "pointer-fine:group-hover/hero:opacity-0"
        )}
      />
      {loading3d ? (
        <div className="neu-d-sm absolute bottom-4 left-4 z-10 flex items-center gap-2.5 rounded-full px-4 py-2 text-sm font-bold text-cloud/90">
          <Spinner
            label="Preparando la vista 3D"
            className="size-4 text-signal"
          />
          <span aria-hidden="true">Preparando vista 3D</span>
        </div>
      ) : null}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn(
          // Algo mayor que la foto: los bigotes no se cortan en el borde.
          "pointer-events-none absolute -inset-[9%] size-[118%] max-w-none transition-opacity duration-700",
          ready && !settled ? "opacity-100" : "opacity-0",
          settled && "pointer-fine:group-hover/hero:opacity-100"
        )}
      />
    </div>
  )
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image()
    img.decoding = "async"
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}
