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

/** Pasa los archivos de código de <head> al final de <body>. */
function scriptsLast(html: string) {
  const cut = html.indexOf("</head>")
  const end = html.lastIndexOf("</body>")
  if (cut < 0 || end < cut) return html
  const moved: string[] = []
  const head = html
    .slice(0, cut)
    .replace(/<script\b[^>]*\ssrc="[^"]*"[^>]*><\/script>/g, (tag) => {
      moved.push(tag)
      return ""
    })
  return head + html.slice(cut, end) + moved.join("") + html.slice(end)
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

    const body = gzipSync(isFile ? text : scriptsLast(text), { level: 9 })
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
