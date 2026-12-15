// Copia el runtime de boopface a public/vendor/boopface para servirlo tal cual.
// boopface carga sus piezas con import(new URL(..., import.meta.url)), algo que
// el empaquetador de Next no resuelve; servido como módulo nativo funciona.
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const from = join(root, "node_modules", "boopface")
const to = join(root, "public", "vendor", "boopface")

if (!existsSync(from)) {
  console.warn("boopface no está instalado; se omite la copia.")
  process.exit(0)
}
rmSync(to, { recursive: true, force: true })
mkdirSync(to, { recursive: true })
const skipMaps = { filter: (p) => !p.endsWith(".map") }
cpSync(join(from, "boopface.js"), join(to, "boopface.js"))
cpSync(join(from, "src"), join(to, "src"), { recursive: true, ...skipMaps })
cpSync(join(from, "LICENSE"), join(to, "LICENSE"))
console.log("boopface copiado a public/vendor/boopface")
