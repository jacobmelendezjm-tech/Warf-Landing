import frames from "./beast-frames.json"

/** Un animal en 3D, ya pintado: 32 fotogramas de paso y 12 de gesto final. */
export type Beast = {
  name: "tigre" | "lobo" | "rata"
  /** Distancia que cubre un ciclo de paso, en anchos de imagen. */
  stride: number
  width: number
  height: number
  /** Hueco bajo los pies, en anchos de imagen. */
  sole: number
  /** Recorte de cada fotograma (izq., arriba, der., abajo), en anchos. */
  boxes: number[][]
}

export const WALK_FRAMES = 32
export const CALL_FRAMES = 12

const beast = (name: Beast["name"], stride: number): Beast => ({
  name,
  stride,
  ...frames[name],
})

// Zancada = recorrido del pie / parte del ciclo que pisa, visto por la cámara
// (scripts/blender: bestias.py y render.py). Con ella los pies no patinan.
export const TIGER = beast("tigre", 0.298)
export const WOLF = beast("lobo", 0.278)
export const RAT = beast("rata", 0.1327)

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
