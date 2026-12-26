# Animales en 3D

Cómo se hacen los fotogramas de `public/{tigre,lobo,rata}/`. Todo corre en
Blender 5.3 sin ventana (`blender -b --factory-startup --python …`).

1. `preparar.py`: limpia el modelo de partida, lo endereza y lo guarda (giros: tigre 0 y -14.5, lobo 0 y -24, rata "rata" y 0).
2. `pesos.py`: decide a qué hueso obedece cada punto de la piel.
3. `render.py` (1440 px, 128 muestras, 600000 pelos): pone el pelo, la luz y
   pinta `p0/32`…`p31/32` (paso), `g0/12`…`g11/12` (gesto final), `v0/28`…`v27/28`
   (media vuelta de cara a la cámara) y `r0/32`…`r31/32` (paso de regreso, que
   enseña el otro costado: no es el espejo del primero).
4. `python empaquetar.py <carpeta>`: recorta, comprime a AVIF y escribe
   `lib/beast-frames.json`.

`bestias.py` tiene el esqueleto, el ciclo de paso y la media vuelta (`Giro`); `pieles.py`, el pelaje, la
cámara y los bigotes. Los modelos de partida (CC BY 4.0) están citados en
`lib/beasts.ts` y en el aviso legal; no se
guardan en el repositorio. Copia local de trabajo: `modelos-3d/` (fuera de git).

## El suelo que pisan

Lugar, sombra y huellas usan la misma cámara y el mismo esqueleto que el animal;
si cambian `bestias.py` o `vista` en `pieles.py`, hay que rehacer los tres.

1. `python huellas.py`: calcula dónde y cuándo pisa cada pata y la zancada, y
   escribe `lib/beast-steps.json` (lo usa `components/landing/paw-trail.ts`).
2. `entorno.py`: pinta el lugar de cada escena (2800 px, 110 muestras), en dos
   capas: `fondo` y `frente` (la hierba que tapa las patas).
3. `sombras.py`: la sombra de cada fotograma con el sol de esa escena.
4. `python empaquetar_entorno.py <láminas> <sombras>`: deja todo en
   `public/<animal>/lugar/` y `public/<animal>/sombra.webp`.

Vegetación, rocas y suelos: Poly Haven (CC0). Luna (`public/lobo/luna.webp`):
mapa LROC de la NASA. Los modelos se descargan aparte; no están en el repositorio.
