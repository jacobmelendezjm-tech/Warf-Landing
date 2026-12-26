import { NextResponse, type NextRequest } from "next/server"

import { aboutMarkdown, homeMarkdown, notFoundMarkdown } from "@/lib/markdown"
import { aliases, pages } from "@/lib/site"

const markdown: Record<string, string> = {
  "/": homeMarkdown,
  "/sobre-warf": aboutMarkdown,
}
const known = new Set<string>(pages.map((p) => p.path))

/** Preferencia (0 a 1) por un tipo según la cabecera Accept (RFC 9110). */
function quality(accept: string, type: string) {
  const ranges = accept.split(",").map((part) => {
    const [name, ...params] = part.split(";").map((s) => s.trim().toLowerCase())
    const q = params.find((p) => p.startsWith("q="))
    const value = q ? Number(q.slice(2)) : 1
    return { name, q: Number.isNaN(value) ? 0 : value }
  })
  // El rango más concreto manda sobre los comodines.
  for (const name of [type, `${type.split("/")[0]}/*`, "*/*"]) {
    const match = ranges.find((r) => r.name === name)
    if (match) return match.q
  }
  return 0
}

/** Responde en Markdown a quien lo pide; los navegadores no pasan por aquí. */
export function proxy(request: NextRequest) {
  const accept = request.headers.get("accept") ?? ""
  const q = quality(accept, "text/markdown")
  const readable = request.method === "GET" || request.method === "HEAD"
  if (!readable || q === 0 || q < quality(accept, "text/html"))
    return NextResponse.next()

  const { pathname } = request.nextUrl
  const path = aliases[pathname] ?? pathname
  const body = markdown[path]
  // Página que existe pero solo en HTML.
  if (!body && known.has(path)) return NextResponse.next()

  return new NextResponse(body ?? notFoundMarkdown, {
    status: body ? 200 : 404,
    headers: { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept" },
  })
}

export const config = {
  matcher: [
    {
      // Sin archivos (llevan punto) ni rutas internas.
      source: "/((?!_next/|_vercel/|.*\\.).*)",
      has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
    },
  ],
}
