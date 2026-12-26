import frames from "./beast-frames.json"
import steps from "./beast-steps.json"

type Paw = { kind: string; off: number; x: number; y: number }

/**
 * Un animal en 3D, ya pintado. Fotogramas, en este orden: 32 de paso, 12 de
 * gesto final, 28 de media vuelta (de cara a la cámara) y 32 de paso de regreso.
 */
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
  paws: Paw[]
  /** Lo mismo cuando camina de regreso. */
  back: Paw[]
  /** Pisadas de la media vuelta (0..1): cuándo posa y levanta, dónde y giro. */
  turn: {
    kind: string
    down: number
    up: number
    x: number
    y: number
    rot: number
  }[]
  /** Recorte de cada fotograma (izq., arriba, der., abajo), en anchos. */
  boxes: number[][]
}

export const WALK_FRAMES = 32
export const CALL_FRAMES = 12
/**
 * Versión de las imágenes de `public/{tigre,lobo,rata}`. El navegador las
 * guarda un año: al cambiar cualquiera, sube este número aquí y en globals.css.
 */
export const ART = "?v=1"

export const TURN_FRAMES = 28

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
