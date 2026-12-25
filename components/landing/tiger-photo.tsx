"use client"

import * as React from "react"

import { useCalm } from "@/lib/motion"
import { ATLAS, VIEW, buildMesh, type TigerMesh } from "@/lib/tiger-rig"

import type { WalkState } from "./walk-scene"

const VERTEX = `
attribute vec2 p; attribute vec2 t; attribute float l;
uniform vec4 view; varying vec2 uv; varying float light;
void main() {
  uv = t; light = l;
  vec2 q = (p - view.xy) / view.zw;
  gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0., 1.);
}`
// Un poco más de contraste y calidez: de carretera a atardecer.
const FRAGMENT = `
precision mediump float;
uniform sampler2D img; varying vec2 uv; varying float light;
void main() {
  vec4 c = texture2D(img, uv);
  vec3 k = c.a > 0. ? c.rgb / c.a : vec3(0.);
  k = mix(k, k * k * (3. - 2. * k), .45) * vec3(1.03, .95, .88) * light;
  gl_FragColor = vec4(k * c.a, c.a);
}`

/** Prepara WebGL y devuelve quien pinta, o null si no se puede. */
function painter(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  // Una copia pequeña dice qué celdas de la malla tienen tigre.
  const S = 10
  const probe = document.createElement("canvas")
  probe.width = ATLAS[0] / S
  probe.height = ATLAS[1] / S
  const ctx = probe.getContext("2d", { willReadFrequently: true })
  if (!ctx) return null
  ctx.drawImage(image, 0, 0, probe.width, probe.height)
  const alpha = ctx.getImageData(0, 0, probe.width, probe.height).data
  const solid = (x: number, y: number) => {
    const cx = Math.round(x / S)
    const cy = Math.round(y / S)
    for (let r = cy - 2; r <= cy + 2; r++)
      for (let c = cx - 2; c <= cx + 2; c++)
        if (
          c >= 0 &&
          r >= 0 &&
          c < probe.width &&
          r < probe.height &&
          alpha[(r * probe.width + c) * 4 + 3] > 4
        )
          return true
    return false
  }
  const mesh: TigerMesh = buildMesh(solid)

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
  for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.index, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.DYNAMIC_DRAW)
  let offset = 0
  for (const [name, size] of [
    ["p", 2],
    ["t", 2],
    ["l", 1],
  ] as const) {
    const at = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 20, offset)
    offset += size * 4
  }
  gl.uniform4f(gl.getUniformLocation(program, "view"), ...VIEW)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  return (state: WalkState) => {
    const width = Math.round(
      canvas.clientWidth * Math.min(window.devicePixelRatio, 2)
    )
    if (canvas.width !== width) {
      canvas.width = width
      canvas.height = Math.round((width * VIEW[3]) / VIEW[2])
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    mesh.bend(state)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.vertices)
    gl.drawElements(gl.TRIANGLES, mesh.index.length, gl.UNSIGNED_SHORT, 0)
  }
}

/** Conecta la escena con el lienzo; sin WebGL se queda la foto quieta. */
export function rigTigerPhoto(root: Element) {
  const canvas = root.querySelector("canvas")
  let paint: ReturnType<typeof painter> = null
  if (canvas) {
    const image = new Image()
    image.src = "/tigre/piezas.webp"
    image
      .decode()
      .then(() => {
        paint = painter(canvas, image)
      })
      .catch(() => {})
    canvas.addEventListener("webglcontextlost", () => {
      paint = null
      delete canvas.dataset.live
    })
  }
  return (state: WalkState) => {
    if (!canvas || !paint) return
    paint(state)
    canvas.dataset.live = ""
  }
}

/** Tigre de Bengala real. Foto de Pexels (5107270), licencia Pexels. */
export function TigerPhoto() {
  const calm = useCalm()
  return (
    <div className="tiger">
      <div className="tiger-shadow" />
      {calm === false && <canvas />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/tigre/foto.webp" alt="" width={1170} height={762} />
    </div>
  )
}
