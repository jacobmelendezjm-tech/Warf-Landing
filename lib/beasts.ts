import frames from "./beast-frames.json"
import steps from "./beast-steps.json"

/** Un animal en 3D, ya pintado: 32 fotogramas de paso y 12 de gesto final. */
export type Beast = {
  name: "tigre" | "lobo" | "rata"
  /** Distancia que cubre un ciclo de paso, en anchos de imagen. */
  stride: number
  width: number
  height: number
  /** Parte del ciclo que cada pata pasa apoyada. */
  duty: number
  /** Altura del suelo de la escena dentro de la imagen, en anchos. */
  ground: number
  /** Dónde y cuándo pisa cada pata: x, y en anchos; off, desfase del paso. */
  paws: { kind: string; off: number; x: number; y: number }[]
  /** Recorte de cada fotograma (izq., arriba, der., abajo), en anchos. */
  boxes: number[][]
}

export const WALK_FRAMES = 32
export const CALL_FRAMES = 12

// Zancada y pisadas salen del mismo esqueleto y la misma cámara que pintan al
// animal (scripts/blender/huellas.py): los pies no patinan y dejan la huella
// justo donde han pisado.
const beast = (name: Beast["name"]): Beast => ({
  name,
  ...frames[name],
  ...steps[name],
})

export const TIGER = beast("tigre")
export const WOLF = beast("lobo")
export const RAT = beast("rata")

/** Autoría de los modelos de partida (CC BY 4.0 exige citarla). */
export const MODEL_CREDITS = [
  {
    animal: "Tigre",
    title: "Walking Tiger",
    author: "Nudelkulle",
    url: "https://sketchfab.com/3d-models/walking-tiger-171f156e393b4bcca2837d077a46cb3a",
  },
  {
    animal: "Lobo",
    title: "Gray Wolf",
    author: "hamidkhan224",
    url: "https://sketchfab.com/3d-models/gray-wolf-a2832b845e4e4edd9d439342cf4fd590",
  },
  {
    animal: "Rata",
    title: "Mouse",
    author: "Protec-KOGA",
    url: "https://sketchfab.com/3d-models/mouse-2943470a34b049a78e05898a920c1dd2",
  },
]
