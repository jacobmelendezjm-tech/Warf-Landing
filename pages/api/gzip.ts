import { createHash } from "node:crypto"
import { gzipSync } from "node:zlib"
import type { NextApiRequest, NextApiResponse } from "next"

/**
 * Entrega en gzip la portada, el código y los estilos. Llegan aquí por las
 * reglas de `next.config.ts`; la dirección que ve el navegador no cambia. Pide
 * el archivo ya compilado a la propia web (`?plain=1` evita volver a entrar) y
 * la CDN de Vercel guarda la respuesta. Si algo falla, manda al original.
 *
 * Es una ruta de `pages/` porque las de `app/` borran Content-Encoding.
 */
const FILE = /^_next\/static\/(?:[\w~-]+\/)*[\w.~-]+\.(js|css)$/

/**
 * Pide el código cuando la página ya ha cargado, o antes si alguien la toca.
 * La portada se ve entera sin él: solo añade movimiento e interacción.
 * Los enlaces de estilos van desactivados (no se descargan): son la señal de
 * que ya están en la página. Sin ella React los pide otra vez y la congela.
 */
const LOADER = `((files,styles)=>{let done;const events=["pointerdown","pointermove","touchstart","keydown","wheel","scroll"];const start=()=>{if(done)return;done=1;styles.forEach(href=>{const l=document.createElement("link");l.setAttribute("disabled","");l.rel="stylesheet";l.dataset.precedence="next";l.setAttribute("href",href);document.head.append(l)});events.forEach(e=>removeEventListener(e,start,true));files.forEach(src=>{const s=document.createElement("script");s.async=true;s.src=src;document.head.append(s)})};events.forEach(e=>addEventListener(e,start,{capture:true,passive:true}));const idle=()=>window.requestIdleCallback?requestIdleCallback(start,{timeout:500}):setTimeout(start,100);document.readyState==="complete"?idle():addEventListener("load",idle,{once:true})})`

/** Mete los estilos en la página y deja el código para después de cargar. */
async function lighten(html: string, read: (path: string) => Promise<string>) {
  const styles = new Map<string, string>()
  const link =
    /<link rel="stylesheet" href="(\/_next\/static\/[^"?]+\.css)"[^>]*>/g
  await Promise.all(
    [...html.matchAll(link)].map(async ([, path]) => {
      const css = await read(path)
      if (/<\/style/i.test(css)) throw new Error("estilos no válidos")
      // Las direcciones relativas lo son al archivo, no a la página.
      styles.set(
        path,
        css.replace(
          /url\((["']?)(\.\.?\/[^"')]+)\1\)/g,
          (_, quote, url) =>
            `url(${quote}${new URL(url, `http://x${path}`).pathname}${quote})`
        )
      )
    })
  )

  const files: string[] = []
  const page = html
    .replace(link, (_, path) => `<style>${styles.get(path)}</style>`)
    .replace(/<link rel="preload" as="script"[^>]*>/g, "")
    .replace(
      /<script\b(?![^>]*\snomodule)[^>]*\ssrc="(\/_next\/static\/[^"]+)"[^>]*><\/script>/gi,
      (_, path) => {
        files.push(path)
        return ""
      }
    )
  const end = page.lastIndexOf("</body>")
  if (end < 0 || !files.length) throw new Error("portada inesperada")
  return `${page.slice(0, end)}<script>${LOADER}(${JSON.stringify(files)},${JSON.stringify([...styles.keys()])})</script>${page.slice(end)}`
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const file = String(req.query.file ?? "")
  const isFile = FILE.test(file)
  if (file && !isFile) return res.status(404).end()
  const original = `/${file}?plain=1`

  try {
    const local = /^(localhost|127\.0\.0\.1)(:|$)/.test(req.headers.host ?? "")
    const origin = `${local ? "http" : "https"}://${req.headers.host}`
    const headers = new Headers({ accept: isFile ? "*/*" : "text/html" })
    // Las vistas previas de Vercel piden sesión; la web publicada, no.
    if (process.env.VERCEL_ENV === "preview" && req.headers.cookie)
      headers.set("cookie", req.headers.cookie)

    const source = await fetch(origin + original, {
      headers,
      redirect: "manual",
    })
    const type = source.headers.get("content-type") ?? ""
    const text = await source.text()
    const good = isFile
      ? /javascript|css/.test(type)
      : type.includes("text/html") && text.includes("</html>")
    if (source.status !== 200 || !good) throw new Error("respuesta inesperada")

    const read = async (path: string) => {
      const css = await fetch(`${origin}${path}?plain=1`, { headers })
      if (!css.ok || !css.headers.get("content-type")?.includes("css"))
        throw new Error("estilos inesperados")
      return css.text()
    }
    const body = gzipSync(isFile ? text : await lighten(text, read), {
      level: 9,
    })
    const etag = `"${createHash("sha1").update(body).digest("base64url")}"`
    res.setHeader("Content-Type", type)
    res.setHeader("ETag", etag)
    res.setHeader(
      "Vary",
      isFile ? "Accept-Encoding" : "Accept, Accept-Encoding"
    )
    // El nombre de cada archivo cambia con su contenido; el de la portada, no.
    res.setHeader(
      "Cache-Control",
      isFile
        ? "public, max-age=31536000, immutable"
        : "public, max-age=0, must-revalidate"
    )
    res.setHeader(
      "Vercel-CDN-Cache-Control",
      isFile
        ? "public, s-maxage=31536000"
        : "public, s-maxage=300, stale-while-revalidate=86400"
    )
    if (req.headers["if-none-match"]?.includes(etag))
      return res.status(304).end()
    res.setHeader("Content-Encoding", "gzip")
    res.status(200).end(body)
  } catch {
    res.setHeader("Cache-Control", "no-store")
    res.redirect(307, original)
  }
}
