/**
 * Comprueba lo que ven los asistentes de IA y los buscadores.
 *   npm run test:agents                      → http://localhost:3000
 *   BASE_URL=https://… npm run test:agents   → web publicada
 */
import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { test } from "node:test"

const base = process.env.BASE_URL ?? "http://localhost:3000"
const site = "https://warf-landing.vercel.app"
const get = (path, accept = "text/html") =>
  fetch(base + path, { headers: { accept } })
const type = (r) => r.headers.get("content-type") ?? ""
const varies = (r) =>
  /(^|,)\s*accept\s*(,|$)/i.test(r.headers.get("vary") ?? "")

test("la portada responde en Markdown o en HTML según Accept", async () => {
  for (const accept of [
    "text/markdown",
    "text/markdown, text/html;q=0.9, */*;q=0.1",
  ]) {
    const r = await get("/", accept)
    assert.equal(r.status, 200)
    assert.match(type(r), /^text\/markdown/)
    assert.ok(varies(r))
    assert.match(await r.text(), /^# WARF/)
  }
  for (const accept of [
    "text/html",
    "*/*",
    "text/html, text/markdown;q=0.5",
    "text/html, text/markdown;q=0",
  ]) {
    const r = await get("/", accept)
    assert.equal(r.status, 200)
    assert.match(type(r), /^text\/html/, accept)
  }
})

test("el 404 conserva su estado y se explica en Markdown", async () => {
  const md = await get("/no-existe-123", "text/markdown")
  assert.equal(md.status, 404)
  assert.match(type(md), /^text\/markdown/)
  assert.match(await md.text(), /llms\.txt/)
  const html = await get("/no-existe-123")
  assert.equal(html.status, 404)
  assert.match(type(html), /^text\/html/)
})

test("el sitemap lista todas las páginas y todas existen", async () => {
  const r = await get("/sitemap.xml")
  assert.match(type(r), /xml/)
  const xml = await r.text()
  const paths = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(
    (m) => new URL(m[1]).pathname
  )
  const folders = readdirSync(new URL("../app", import.meta.url), {
    recursive: true,
  })
    .map((f) => f.replaceAll("\\", "/"))
    .filter((f) => /(^|\/)page\.tsx$/.test(f))
    .map((f) => "/" + f.replace(/\/?page\.tsx$/, ""))
  assert.deepEqual(paths.toSorted(), folders.toSorted())
  assert.equal(xml.match(/<lastmod>/g).length, paths.length)

  for (const path of paths) {
    const page = await get(path)
    assert.equal(page.status, 200, path)
    const html = await page.text()
    const canonical = html.match(/<link rel="canonical" href="(.*?)"/)?.[1]
    assert.equal(new URL(canonical).href, site + path)
    // Existe solo en HTML o también en Markdown, pero nunca es un 404.
    assert.equal((await get(path, "text/markdown")).status, 200, path)
  }
})

test("about, contact y privacy tienen contenido y página canónica", async () => {
  for (const [path, target] of [
    ["/about", "/sobre-warf"],
    ["/contact", "/contacto-legal"],
    ["/privacy", "/privacidad"],
  ]) {
    const r = await get(path)
    assert.equal(r.status, 200)
    assert.ok(!r.redirected)
    const html = await r.text()
    assert.ok(html.includes(`<link rel="canonical" href="${site}${target}"`))
    const article = html
      .match(/<article[\s\S]*?<\/article>/)[0]
      .replace(/<[^>]+>/g, "")
    assert.ok(article.length >= 500, path)
  }
})

test("la portada lleva datos estructurados y metadatos completos", async () => {
  const html = await (await get("/")).text()
  const data = [
    ...html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
    ),
  ].map((m) => JSON.parse(m[1]))
  const org = data.find((d) => d["@type"] === "Organization")
  for (const key of ["name", "description", "url", "logo", "contactPoint"])
    assert.ok(org[key], key)
  // Nunca se publica el texto provisional como si fuera un dato.
  assert.doesNotMatch(JSON.stringify(data), /pendiente/i)
  assert.match(html, /<html[^>]* lang="es"/)
  assert.match(html, /property="og:image"/)
  assert.match(html, /property="og:type"/)
})

test("robots.txt y llms.txt orientan a buscadores y asistentes", async () => {
  const robots = await get("/robots.txt")
  assert.equal(robots.status, 200)
  assert.match(await robots.text(), /Sitemap: .*\/sitemap\.xml/)
  const llms = await get("/llms.txt", "text/markdown")
  assert.equal(llms.status, 200)
  const text = await llms.text()
  assert.match(text, /^# WARF\n\n> /)
  for (const title of ["When to use", "When not to use", "How an agent should"])
    assert.ok(text.includes(`\n## ${title}`), title)
  assert.match(text, /Accept: text\/markdown/)
})

// `next dev` no comprime por adelantado: solo se prueba la versión compilada.
test("la primera carga es ligera y llega en gzip", async (t) => {
  const encoding = "gzip, deflate, br, zstd"
  const page = await fetch(base, {
    headers: { accept: "text/html", "accept-encoding": encoding },
  })
  const html = await page.text()
  if (/hmr-client|_next\/static\/development|\[turbopack\]/.test(html))
    return t.skip("servidor de desarrollo")
  assert.equal(page.headers.get("content-encoding"), "gzip")
  assert.match(html, /<\/html>/)

  // Ni código ni estilos aparte en la primera carga: los estilos van dentro y
  // el código se pide al terminar de cargar.
  const tags = [...html.matchAll(/<(?:script|link)\b[^>]*>/g)].map((m) => m[0])
  for (const tag of tags) {
    assert.ok(!/\ssrc=/.test(tag) || /nomodule/i.test(tag), tag)
    assert.doesNotMatch(tag, /rel="stylesheet"|as="script"/)
  }
  const css = [...html.matchAll(/<style>([^]*?)<\/style>/g)]
    .map((m) => m[1])
    .join("")
  assert.ok(css.length > 50_000, `solo ${css.length} de estilos`)
  assert.doesNotMatch(css, /url\(["']?\.\.?\//, "dirección relativa")
  const files = JSON.parse(
    html.match(
      /\}\)\((\["\/_next[^\]]+\]),\["\/_next[^\]]+\.css"\]\)<\/script>/
    )[1]
  )
  assert.ok(files.length >= 2 && files.length <= 3, files.join())
  const own = [...css.matchAll(/url\(["']?(\/_next\/[^"')]+)/g)].map(
    (m) => m[1]
  )
  for (const url of new Set(own))
    assert.equal((await fetch(new URL(url, base))).status, 200, url)

  for (const path of files) {
    const file = await fetch(new URL(path, base), {
      headers: { "accept-encoding": encoding },
    })
    assert.equal(file.status, 200, path)
    assert.equal(file.headers.get("content-encoding"), "gzip", path)
    assert.match(file.headers.get("cache-control"), /immutable/)
    // Comprimido una sola vez: al abrirlo se lee código, no bytes sueltos.
    assert.match(await file.text(), /^[\x20-\x7e\s]{40}/, path)
  }
  // Quien no acepta gzip recibe la página sin comprimir.
  const plain = await fetch(base, {
    headers: { accept: "text/html", "accept-encoding": "identity" },
  })
  assert.equal(plain.headers.get("content-encoding"), null)
  assert.match(await plain.text(), /<\/html>/)
})

test("las imágenes de los animales y el icono se guardan en el navegador", async () => {
  const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8")
  const v = read("lib/beasts.ts").match(/ART = "(\?v=\d+)"/)[1]
  const urls = [
    ...read("app/globals.css").matchAll(/url\("(\/(?:tigre|lobo|rata)\/.*?)"/g),
  ].map((m) => m[1])
  assert.ok(urls.length > 10)
  for (const url of urls) assert.ok(url.endsWith(v), url)

  const frames = ["tigre", "lobo", "rata"].flatMap((a) => [
    `/${a}/foto.webp${v}`,
    `/${a}/sombra.webp${v}`,
    `/${a}/800/103.avif${v}`,
  ])
  const icon = (await (await get("/")).text()).match(
    /rel="icon" href="([^"]+)"/
  )[1]
  for (const url of [...new Set(urls), ...frames, icon]) {
    const r = await get(url, "*/*")
    await r.arrayBuffer()
    assert.equal(r.status, 200, url)
    const age = r.headers.get("cache-control").match(/max-age=(\d+)/)?.[1]
    assert.ok(Number(age) >= 2592000, `${url}: ${age}`)
  }
})

test("la letra provisional mide lo mismo que Inter en cada grosor", async () => {
  const html = await (
    await fetch(`${base}/`, { headers: { accept: "text/html" } })
  ).text()
  const faces = html.match(/@font-face\s*\{[^}]*Inter Espera[^}]*\}/g) ?? []
  assert.equal(faces.length, 3, "un ajuste por grosor: 300, 700 y 900")
  for (const face of faces) assert.match(face, /size-adjust/)
})
