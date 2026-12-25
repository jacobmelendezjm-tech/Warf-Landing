// Versiones grandes de las fotos de la guía para el manifiesto y el fondo de
// la inscripción. Los originales son pequeños: se amplían con Lanczos, se
// suavizan los bloques de compresión y se añade grano de estudio.
// Uso: node scripts/enhance-photos.mjs  →  public/photos/*-xl.webp
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "photos")
for (const name of ["lobo", "rata", "ciervo"]) {
  const { width, height } = await sharp(join(dir, `${name}.webp`)).metadata()
  const w = Math.round(width * (1920 / width))
  const h = Math.round(height * (1920 / width))
  const smooth = await sharp(join(dir, `${name}.webp`))
    .median(3)
    .resize(w, h, { kernel: "lanczos3" })
    .blur(0.8)
    .sharpen({ sigma: 2.2, m1: 0.4, m2: 1.4 })
    .toBuffer()
  const grain = await sharp({
    create: { width: w, height: h, channels: 3, background: "#808080",
      noise: { type: "gaussian", mean: 128, sigma: 13 } },
  }).png().toBuffer()
  const info = await sharp(smooth)
    .composite([{ input: grain, blend: "soft-light" }])
    .webp({ quality: 74 })
    .toFile(join(dir, `${name}-xl.webp`))
  console.log(name, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`)
}
