# Animales en 3D

Cómo se hacen los fotogramas de `public/{tigre,lobo,rata}/`. Todo corre en
Blender 5.3 sin ventana (`blender -b --factory-startup --python …`).

1. `preparar.py`: limpia el modelo de partida, lo endereza y lo guarda (giros: tigre 0 y -14.5, lobo 0 y -24, rata "rata" y 0).
2. `pesos.py`: decide a qué hueso obedece cada punto de la piel.
3. `render.py`: pone el pelo, la luz y pinta `p0/32`…`p31/32` (paso) y
   `g0/12`…`g11/12` (gesto final).
4. `python empaquetar.py <carpeta>`: recorta, comprime a AVIF y escribe
   `lib/beast-frames.json`.

`bestias.py` tiene el esqueleto y el ciclo de paso; `pieles.py`, el pelaje, la
cámara y los bigotes. Los modelos de partida (CC BY 4.0) están citados en
`lib/beasts.ts` y en el aviso legal; no se
guardan en el repositorio. Copia local de trabajo: `modelos-3d/` (fuera de git).
