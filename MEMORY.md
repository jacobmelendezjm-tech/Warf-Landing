# MEMORY — WARF Landing

Bitácora viva del proyecto. Quien retome el trabajo (persona o IA) debe leer esto primero.
Se actualiza en cada avance. Última actualización: 2026-12-26.

## Por dónde seguir (cierre del 2026-12-26)

- **Publicado y aprobado:** todo lo hecho hasta hoy está en `main` (código: `6d5bd89`) y en Vercel.
- **Notas confirmadas por el usuario:** Is Agentic 100, Pingdom 100 (Londres), PageSpeed 100 en móvil y escritorio.
- **Siguiente paso propuesto:** base de datos de inscripciones (`PENDIENTES.md` §1). **El formulario publicado aún no guarda los correos de forma permanente.** Falta que el usuario elija dónde; no crear nada en Supabase sin su visto bueno.
- Después: analítica, datos oficiales y Google (`PENDIENTES.md` §2-§4).

## Qué es

Práctica DAW2: landing de **WARF (World Animals Rights Foundation)**, una ONG que defiende la dignidad de todos los seres vivos.
Objetivo de la página: explicar qué defiende WARF e invitar a **unirse gratis** a su comunidad para recibir información por correo.
Se entrega **solo la URL pública de Vercel**. La corrección se hace desde esa URL, en escritorio y móvil.

- Consignas: `Consignas/Actividad DAW2 · Diseña la landing de WARF.pdf`
- Rúbrica (4 criterios × 25 %): `Consignas/Rubricas.pdf`
- Guía de marca (7 págs.): `Consignas/Binder1-1.pdf`
- `Consignas/` no se sube a git.

## Enlaces

- Repo: https://github.com/jacobmelendezjm-tech/Warf-Landing (rama `main`)
- Vercel: proyecto `warf-landing` → https://warf-landing.vercel.app/ (conectado al repo; **cada push a `main` despliega**)
- Carpeta local enlazada con `vercel link` (`.vercel/`, ignorada por git).

## Flujo de trabajo (acordado con el usuario)

1. Todo se revisa primero en **http://localhost:3000** (`npm run dev`; el usuario suele tener ya uno abierto).
2. **No se hace push ni deploy** hasta que el usuario lo apruebe.
3. Actualizar este archivo después de cada avance.
4. Cada aprobación vale solo para ese cambio: hay que volver a preguntar en el siguiente.
5. Los cambios arriesgados (entrega de archivos, caché) se prueban antes en una vista previa de Vercel (rama aparte).
6. No se inventan datos oficiales de WARF (correo, domicilio, NIF).

## Stack

- Next.js 16 (App Router, Turbopack) + TypeScript + Tailwind v4.
- shadcn/ui, preset `b27GcrRo` (estilo `base-rhea`, Base UI, iconos lucide). `cn` viene del paquete `cn`.
- Movimiento: `gsap`, `lenis`, `three` (puntillismo de la portada), `remotion` (manifiesto y bienvenida), `boopface` 0.10.3 fijada (caras de animales).
- `@vercel/analytics` (solo se carga con consentimiento) y `server-only`.
- Skill de agente `shadcn` en `.agents/skills/` (enlazada en `.claude/skills/`).
- Comandos: `npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck` · `npm run format` · `npm run test:agents` (ver «Rendimiento»).

## Mapa del código

| Ruta | Qué es |
|---|---|
| `app/layout.tsx` | Inter 300/700/900 (letra provisional «Inter Espera» en `globals.css`), `lang="es"`, tema claro/oscuro, banner de cookies (primero en el DOM), cabecera, pie |
| `app/page.tsx` | Las 8 secciones y los 3 paseos de animales, en orden |
| `components/landing/*.tsx` | `hero` · `mission` · `principles` · `why-join` · `community` · `email-content` · `faq` · `signup` |
| `components/signup-form.tsx` | Formulario (cliente): validación en vivo, errores accesibles, foco, confirmación |
| `app/actions.ts` | Server actions `subscribe` y `unsubscribe` (validan también en servidor) |
| `lib/validation.ts` | Regex de correo y mensajes de error compartidos |
| `lib/subscribers.ts` | **Almacén PROVISIONAL en memoria** → conectar a Supabase (ver PENDIENTES.md) |
| `lib/consent.ts` + `components/cookie-consent.tsx` | Cookie técnica `warf_consent` (6 meses), banner y diálogo de preferencias |
| `components/legal-page.tsx` | Plantilla legal + `<Pending/>` + tabla del responsable |
| `app/{aviso-legal,privacidad,cookies,condiciones-de-uso,uso-responsable-ia,seguridad,contacto-legal}` | Las 7 páginas legales |
| `app/baja` | Página para darse de baja (respuesta neutra, no revela si el correo existía) |
| `app/sobre-warf` | «Sobre WARF»: explica que es un prototipo académico |
| `lib/site.ts` | Datos de la organización (pendientes), lista `pages`, texto del consentimiento, enlaces |
| `components/motion/motion-layer.tsx` | Animaciones por atributos `data-*` |
| `components/landing/hero-particles.tsx` + `hero-scene.worker.ts` | Puntillismo de la rata, en un Web Worker |
| `components/landing/{beast-walk,walk-scene,rendered-beast}.tsx`, `paw-trail.ts` | Paseos del tigre, la rata y el lobo; huellas |
| `lib/beasts.ts`, `lib/beast-frames.json`, `lib/beast-steps.json` | Datos de los animales y créditos de los modelos |
| `components/boop/` | Caras de animales (manada, zorro de las preguntas, gato del formulario) |
| `remotion/`, `components/video/`, `video/film/` | Manifiesto, bienvenida y película de 20 s |
| `lib/theme.ts`, `lib/boot.ts`, `components/theme-toggle.tsx` | Modo claro / oscuro |
| `pages/api/gzip.ts` + `next.config.ts` | Entrega de la portada en gzip, con estilos dentro y código diferido; cachés |
| `proxy.ts`, `lib/markdown.ts`, `lib/json-ld.ts`, `app/{llms.txt,sitemap.ts,robots.ts}` | Web preparada para asistentes de IA y buscadores |
| `tests/agents.test.mjs` | 9 pruebas de lo anterior |
| `scripts/blender/` | Cómo se pintan los animales y sus lugares (tiene su README) |
| `app/globals.css` | Tokens de marca, `.surface-light` (secciones claras), retícula `.grid-warf` 12 col |
| `public/brand/` | Logos blanco y negro (PNG transparentes, extraídos de la guía) |
| `public/photos/` | Fotos de la guía (rata, lobo, ciervo, comunidad, parche, pancarta) en WebP |

## Rendimiento: cómo no perder el 100

- **Portada en la carga inicial:** nada de archivos de código ni estilos externos antes del evento `load`. Pingdom tiene una regla oculta (`ycdn`) que resta 10 puntos por cada uno.
- Componente de cliente nuevo en la portada → añadirlo a `components/home-bundle.ts`. Lo pesado, con `lib/lazy.ts`.
- Página nueva → añadirla a `pages` en `lib/site.ts`.
- Imagen de animales cambiada → subir `ART` en `lib/beasts.ts` y el `?v=` de `globals.css` (se guardan un año en el navegador).
- Otra letra u otro grosor → ajustar «Inter Espera» en `globals.css`, o el titular se moverá al cargar.
- **Pruebas:** `npm run build`, `npx next start -p 3100` y `BASE_URL=http://localhost:3100 npm run test:agents`. Repetir con `BASE_URL=https://warf-landing.vercel.app` tras publicar. No usar el servidor de desarrollo: no refleja la entrega real.
- **Pingdom:** probar desde Londres; añadir `?v=N` a la dirección si enseña un resultado guardado.
- **PageSpeed:** limita las peticiones automáticas (429); la nota oficial la saca el usuario y varía un punto entre pasadas. Lighthouse local con `--disable-gpu` sirve para comparar, no para predecir: en móvil da 80-88 con la web a 100.

## Cumplimiento de la rúbrica (verificado en localhost)

**Diseño de marca**
- Obsidian `#171717` de fondo dominante; Cloud `#f5f5f5` en 2 secciones claras (Principios, Correo); Signal Red solo en CTA, barras y palabras clave.
- Inter 900 en titulares, 700 en subtítulos/CTA, 300 en texto.
- Logo blanco sobre oscuro (cabecera, pie) y negro sobre claro (ejemplo de correo); ≥120 px; proporción fija; espacio de seguridad.
- Fotos de estudio de la guía, sin violencia. Retícula de 12 columnas → 8 (tablet) → 4 (móvil).

**Contenido**: 8 secciones (Portada, Misión, Principios, Por qué unirse, Comunidad, Qué recibirás por correo, Preguntas frecuentes, Inscripción). Sin lorem ipsum, sin cifras, campañas ni testimonios inventados. CTA sin presión.

**Formulario** (probado con Playwright): vacío, correo inválido, sin casilla, casilla sin marcar por defecto, alta correcta (limpia el formulario y mueve el foco a la confirmación), duplicado, baja. Información de finalidad, responsable y derechos junto al campo, con enlace a privacidad. Campo trampa anti-bots.

**Cookies y legal**: «Aceptar» y «Rechazar» idénticos (mismo tamaño y color); «Configurar» abre un diálogo; la analítica está desactivada por defecto y solo se carga tras aceptar; se reabre desde «Configurar cookies» en el pie y en /cookies. Las 7 páginas legales devuelven 200.

**Accesibilidad**: axe-core (WCAG 2.2 AA + buenas prácticas) sin incidencias en /, /privacidad, /baja y /cookies. Enlace «Saltar al contenido», foco visible, menú móvil con `aria-expanded` y cierre con Escape, sin scroll horizontal a 390 px.

**Calidad**: `lint`, `typecheck` y `build` en verde (12 rutas estáticas).

## Estado

- [x] Proyecto Next.js + shadcn creado y movido a la raíz.
- [x] Remoto git y proyecto Vercel conectados (`vercel.json` fuerza el framework Next.js).
- [x] Logo y fotos extraídos de la guía → `public/`.
- [x] Tema de marca, 8 secciones, formulario, baja, 7 páginas legales, banner de cookies, 404.
- [x] Verificación en localhost (escritorio y móvil).
- [x] Revisión del usuario en localhost (aprobada).
- [x] Primer commit `02262df` + push a `main` → desplegado en https://warf-landing.vercel.app (todas las rutas 200, 404 correcto).
- [x] **Mejorar la estética de la página**: rediseño premium hecho en localhost el 2026-12-15 (opción A). Aprobado por el usuario y desplegado en Vercel el 2026-12-15.
- [x] Animales en 3D con media vuelta, huellas y lugares realistas; modo claro / oscuro.
- [x] Is Agentic 100, Pingdom 100 y PageSpeed 100 (2026-12-26, confirmado por el usuario).
- [ ] Base de datos de inscripciones: aplazada por el usuario hasta después de la estética. Ver `PENDIENTES.md`.
- [ ] Activar Analytics en el panel de Vercel (o quitar la categoría opcional del banner).
- [ ] Datos oficiales de WARF y alta en Google Search Console (`PENDIENTES.md` §3 y §4).
- [ ] Comprobar la URL publicada en una ventana privada, en escritorio y móvil.

## Decisiones

- 2026-12-14: **flujo de trabajo**: todo se revisa primero en `http://localhost:3000`. No se hace push ni deploy a Vercel hasta que el usuario lo apruebe.
- 2026-12-14: el almacenamiento de inscripciones (Supabase) se deja para el final, a petición del usuario. Ver `PENDIENTES.md`.
- 2026-12-14: el preset de Vercel estaba en «Other»; se fuerza Next.js con `vercel.json`.
- 2026-12-14: `Consignas/`, `.agents/` y `.claude/` no se suben al repo.
- 2026-12-14 (sustituida el 2026-12-26 por el modo claro / oscuro): modo oscuro fijo (dark-first de la guía); se eliminó el `ThemeProvider` y el atajo de teclado «d».
- 2026-12-14: texto blanco `#fff` sobre Signal Red en botones (4,8:1, AA); Cloud daría 4,4:1.
- 2026-12-14: errores en `#f87171` sobre oscuro (el rojo de marca no llega a 4,5:1 en texto pequeño).
- 2026-12-14: cookie opcional = medición de audiencia con Vercel Web Analytics, así el banner ofrece aceptar, rechazar y configurar de verdad.
- 2026-12-14: las fotos de la guía se declaran «ilustrativas» y en «Uso responsable de IA», posible origen IA.
- 2026-12-14: si localhost:3000 muestra «IRONLOG · Sin conexión», es el service worker de otro proyecto en el navegador: DevTools → Application → Clear site data.
- 2026-12-15: boopface no se empaqueta con Next (carga sus piezas con `import(new URL(..., import.meta.url))`). Se sirve tal cual desde `public/vendor/boopface/` (copiado por `scripts/vendor-boopface.mjs` en `predev`/`prebuild`, ignorado en git) y se usa el tag `<boop-face>` con atributos puestos en un efecto (React 19 asigna props como propiedades y `view` es de solo lectura).
- 2026-12-14: `border-transparent` va en cada variante del botón y no en la base (el paquete `cn` no fusiona clases cuando se usa `buttonVariants` sin `cn`).

## Registro de cambios

- 2026-12-14: init del proyecto, skill shadcn, remoto git, enlace a Vercel, `PENDIENTES.md` y este archivo.
- 2026-12-14: landing completa, legales, cookies, baja, verificación con Playwright + axe; pendiente de revisión del usuario.
- 2026-12-14: primer despliegue a producción (commit `02262df`), aprobado por el usuario tras revisar en localhost.
- 2026-12-14: el usuario aplaza la base de datos; la próxima sesión empieza por la estética de la página.
- 2026-12-15: rediseño premium (opción A elegida por el usuario: WebGL solo en la portada, CSS 3D + GSAP en el resto). Nuevas dependencias: `three`, `gsap`, `@gsap/react`, `lenis`. `components/motion/motion-layer.tsx` anima por atributos `data-*` (secciones siguen siendo de servidor); `components/landing/hero-particles.tsx` = rata en partículas con la foto como alternativa. Glass en oscuro, neomorfismo solo sobre Cloud. Verificado: axe sin fallos, reduced-motion muestra la foto, formulario OK, sin desbordamiento a 390 px, build OK. Aprobado y desplegado (push a `main`).
- 2026-12-15: segunda tanda pedida por el usuario: galería en carrusel 3D en Comunidad (`gallery-carousel.tsx`, con pausa y teclado), Principios como carrusel con scroll-snap en móvil (`snap-dots.tsx`), skeletons (`smart-image.tsx`, portada, correo de ejemplo con `inbox-reveal.tsx`), spinner en anillo (`ui/spinner.tsx`) y neomorfismo oscuro (`.neu-d*`, botones en relieve con pulsado hundido). Verificado: axe sin fallos, formulario OK, 390 px sin desbordamiento, build OK. En localhost, sin commit; pendiente de revisión.
- 2026-12-15: el usuario pide vídeos dinámicos y reactivos con HyperFrames/Remotion (las skills ya estaban instaladas). El usuario aprobó las tres piezas y están hechas en localhost: manifiesto Remotion guiado por scroll en Misión (`remotion/manifesto.tsx`, `components/video/manifesto*.tsx`), vídeo de bienvenida Remotion tras inscribirse (`remotion/welcome.tsx`, `welcome-player.tsx`) y película HyperFrames de 20 s en un diálogo «Ver la película» de la portada (`video/film/`, `public/video/warf-film.mp4`, `film-dialog.tsx`). Sin commit.
- 2026-12-15: boopface (pedido por el usuario, estilo animales): un gato blanco y negro (piel 2102) asomado a la tarjeta del formulario que reacciona (sacude la cabeza en error, sigue al escribir, asiente con la casilla, espera al enviar, «love» al inscribirse, guiño si ya estaba) y «la manada» en el pie (gato 2102, husky 2108, atigrado 2104, dálmata 2110) que sigue el puntero y saluda al pasar. Archivos: `components/boop/animal-face.tsx`, `animal-pack.tsx`. Verificado: tsc, eslint, axe sin fallos, 390 px sin desbordes, diálogo de la película, `npm run build`. Sin commit; pendiente de revisión del usuario.
- 2026-12-15: commit `b4f3f59` (segunda tanda + vídeos + boopface) desplegado en Vercel (`dpl_7VgG3yn6dG1LNfHEDxeofgx6gpMD`, READY), aprobado por el usuario.
- 2026-12-15: el usuario pide aplicar «tal cual» un pin de Pinterest (Glass Toggle de webvizion: píldora violeta «Sleep» / ámbar «Work» con burbuja de cristal que se desliza con rebote). Hecho como interruptor «Calma / Activo» en la cabecera (`components/motion/motion-toggle.tsx`, estilos `.motion-toggle` en `globals.css`) que apaga o enciende las animaciones de toda la web. Preferencia central en `lib/motion.ts` (+ `lib/motion-boot.ts`, script en `<head>` que fija `html[data-motion]` antes de pintar); todos los componentes que miraban `prefers-reduced-motion` usan ahora `useCalm()`/`isCalm()`. Única desviación del pin: texto «Activo» oscuro sobre ámbar por contraste. Arreglado de paso: `alt=""` en la imagen del manifiesto Remotion. Verificado: tsc, eslint, axe en ambos modos, 390 px, build. Sin commit.
- 2026-12-15: commit `a0c0e42` (interruptor «Calma / Activo») desplegado en Vercel (`dpl_AHvNxqUH5hh8vVbzXj89cbwfmrV2`, READY), aprobado por el usuario.
- 2026-12-16: el usuario aplaza otra vez la base de datos y pide seguir con la estética. Elige cuatro mejoras (todas hechas en localhost, sin commit):
  1. Interruptor «Calma / Activo» en colores de marca: Signal Red en activo, obsidiana en calma (mismo cristal y rebote).
  2. Banner de cookies como barra compacta de cristal (horizontal en escritorio); «Aceptar» y «Rechazar» siguen idénticos.
  3. FAQ: número por pregunta (rojo si está abierta), barra roja lateral en la abierta, brillo que sigue al cursor, respuesta que entra con fundido, y columna izquierda fija con tarjeta «¿Te queda otra duda?» y el husky de boopface que piensa al pasar (`components/boop/faq-pet.tsx`).
  4. Inscripción: fondo del ciervo con paralaje de ratón (`components/landing/signup-backdrop.tsx`, usa `translate` para no chocar con el paralaje de scroll de GSAP) y halo rojo `.signup-halo` que se enciende con el alta mediante `section:has([data-signup="done"])`.
  Verificado: tsc, eslint, axe sin fallos, 390 px sin desbordes, `npm run build`.
- 2026-12-16: commit `120f686` (las cuatro mejoras) desplegado en Vercel (`dpl_EFNqbpac79Htgva4yGojpBDjsLur`, READY), aprobado por el usuario.
- 2026-12-25: el usuario pide colores y aspecto de animal en los boopface, una rata como la del logo que camine con el scroll, y mejora general de UX/UI (autonomía total; la base de datos sigue siendo lo último). Aprobado y publicado en `main` (commit `fc01918`):
  1. **Rata andante** (`components/landing/rat-walk.tsx`, `lib/rat-rig.ts`, piezas en `public/rat/` generadas con `scripts/rat-sprites.mjs`): interludio entre «Por qué unirse» y «Comunidad» (no cuenta como sección). Patas con cinemática inversa ligadas a la distancia, se gira al subir, olfatea al parar, deja huellas rojas y acaba con el gesto del logo. En calma es una imagen fija.
  2. **Animales a color** (`components/boop/animal-parts.ts`): orejas, hocico, manchas y brillo dibujados dentro del SVG de boopface. Usa `view="2d"`, porque la vista 3D oculta ese SVG; versión de boopface fijada en `0.10.3`. La manada pasa del pie a «Comunidad», con 8 animales que «hablan» al tocarlos. FAQ = zorro; formulario = gato naranja.
  3. **Arreglos**: letras y tildes cortadas en titulares (`.split-line`), franja vacía y pixelado del manifiesto (fotos `*-xl.webp` con `scripts/enhance-photos.mjs`; formato vertical en móvil), restos de «Calma» en el interruptor, sección activa del menú, desbordes a 320 y 768 px (menú hamburguesa hasta 1024 px).
  4. **Recorrido**: CTA siempre en la cabecera móvil (interruptor dentro del menú), cookies más compactas, portada más corta, texto legal del formulario condensado junto al campo, sugerencia de erratas de correo (`suggestEmail`), menos mensajes repetidos.
  Verificado: tsc, eslint, alta/duplicado/errores, 320–1440 px sin desbordes, axe sin fallos en calma (en activo solo avisa de contraste en palabras aún atenuadas por el scroll), `npm run build`.
- 2026-12-25 (2): el usuario aprueba y pide **lo mismo con un lobo y un tigre de Bengala**, y que **todo sea responsive**. Aprobado por el usuario y **subido a `main`** (se publica en Vercel):
  1. **Escena común** `components/landing/walk-scene.tsx` (scroll, giro, huellas, palabras, calma); la usan `rat-walk.tsx` y `beast-walk.tsx` (`TigerWalk`, `WolfWalk`). Los dibujos se descargan solo al acercarse. Estilos `.walk*` en `globals.css`.
  2. **Tigre** entre Misión y Principios: sol rojo, hierba y rugido final. **Lobo** entre Preguntas e Inscripción: camina hacia la izquierda y aúlla a la luna. Esqueleto en `lib/beast-rig.ts`; piezas en `public/tigre/` y `public/lobo/` con `scripts/beast-sprites.mjs` (~380 KB en total). No cuentan como secciones.
  3. **Responsive**: tamaños según ancho y alto (`svh`), reglas para vertical y para móvil apaisado; el menú se desmarca en los paseos.
- 2026-12-25 (3): el usuario dice que el tigre dibujado «parece un ratón gigante» y lo quiere lo más real posible. Hecho en localhost, aprobado por el usuario y **subido a `main`**: el tigre es ahora una **foto real** de un Bengala (Pexels 5107270, licencia Pexels, gratis y sin atribución obligatoria) recortada y animada por WebGL con una malla que se dobla por las articulaciones. `lib/tiger-rig.ts` (esqueleto y malla), `components/landing/tiger-photo.tsx` (lienzo; sin WebGL o en calma queda la foto quieta), `scripts/tiger-cut.py` (recorte) → `public/tigre/foto.webp` y `piezas.webp` (~208 KB). Se borró el tigre dibujado.
- 2026-12-26: aprobado y subido el tigre de foto (`1039d11`). Después, aprobado por el usuario y **subido a `main`** (se publica en Vercel):
  1. **Animales en 3D con Blender** (pedido por el usuario, con un vídeo de VFX Grace como referencia de calidad; ese vídeo es ajeno y lleva marca de agua: no se publica, está excluido en `.git/info/exclude`). Tigre, lobo y rata con esqueleto, pelo hebra a hebra y luz de estudio, pintados a 32 fotogramas de paso + 12 de gesto (ruge, aúlla, olfatea). Se reproducen en un lienzo según el scroll: `components/landing/rendered-beast.tsx`, datos en `lib/beasts.ts` + `lib/beast-frames.json`, imágenes en `public/{tigre,lobo,rata}/{1440,800}/`. Proceso en `scripts/blender/README.md`. Sustituyen a las fotos animadas (`photo-*`, `*-rig.ts`).
  2. **Créditos**: los modelos de partida son CC BY 4.0 y se citan en el aviso legal (`MODEL_CREDITS`). Obligatorio mantenerlos.
  3. **Fotos en alta**: `public/photos/` rehechas con `scripts/enhance-photos.py` (Real-ESRGAN) desde `assets/guia/`; película de portada re-renderizada a 1080p.
  4. **Modo claro / oscuro**: sustituye al interruptor «Calma / Activo» (`components/theme-toggle.tsx`, `lib/theme.ts`, `lib/boot.ts`; se guarda en `warf-theme`, citado en Cookies). Oscuro por defecto. Las animaciones siguen solo la preferencia de movimiento reducido del sistema.
- 2026-12-26 (2): el usuario pide que las huellas coincidan con las pisadas, que los animales no floten y un entorno tan realista como ellos. Aprobado por el usuario y **subido a `main`** (se publica en Vercel):
  1. **Huellas** (`components/landing/paw-trail.ts`, `lib/beast-steps.json`): una por pisada, en el punto calculado con el esqueleto y la cámara del render (`scripts/blender/huellas.py`). Forma propia de tigre, lobo y rata (mano y pie). También al volver hacia atrás.
  2. **Suelo real**: la línea de horizonte a la altura de las patas era lo que los hacía flotar. Ahora hay un lugar pintado en Blender con la misma cámara, hierba por delante y sombra propia en cada fotograma (`public/<animal>/lugar/`, `sombra.webp`).
  3. **Lugares**: tigre en un claro de hierba alta con bruma (día / atardecer rojo), rata en suelo de bosque (día / noche), lobo en bosque nevado con luna de la NASA (siempre de noche). Material CC0 de Poly Haven. Se descarga solo la versión del tema puesto y al acercarse.
- 2026-12-26 (3): a petición del usuario, fuera el botón flotante «N» de Next.js en localhost (`devIndicators: false`) y el logo de la cabecera sube al principio de la página (`lib/scroll.ts`). Aprobado por el usuario y **subido a `main`**.
- 2026-12-26 (4): el usuario deja una grabación en `public/tigre/` (fuera de git): al regresar, el animal se giraba como un cartón (`scaleX`). Ahora la **media vuelta es 3D**, pintada en Blender para los tres: 28 fotogramas de giro de cara a la cámara con pasos reales y 32 de regreso con su otro costado; ya no se usa la imagen en espejo. `Giro` en `scripts/blender/bestias.py`; el animal termina el paso, gira y vuelve (`walk-scene.tsx`). Corregido de paso el talón y la cola del tigre (`separa_cola`). Aprobado por el usuario y **subido a `main`**.
- 2026-12-26 (5): a petición del usuario, al pasar el cursor por la rata de la portada desaparecen foto, fondo y halo y queda **solo el puntillismo**: blanco en modo oscuro, negro en claro (sin el rojo de antes). Más puntos y detalle para que se reconozca sin la foto (`hero-particles.tsx`). Aprobado por el usuario y **subido a `main`**.
- 2026-12-26 (6): el usuario pasa el informe de Is Agentic (68/100) para corregirlo. Aprobado por el usuario y **subido a `main`**: portada, «Sobre WARF» y 404 en Markdown con `Accept: text/markdown` (`proxy.ts`, `lib/markdown.ts`), `llms.txt`, `sitemap.xml`, `robots.txt`, JSON-LD (`lib/json-ld.ts`), dirección canónica por página, página nueva `/sobre-warf` y direcciones `/about`, `/contact`, `/privacy`. Título de la pestaña: «Comunidad por los derechos de los animales». Al crear una página hay que añadirla a `pages` en `lib/site.ts` (si no, daría 404 en Markdown; lo vigila `npm run test:agents`, también con `BASE_URL`). Correo y domicilio **no se inventan**: ver `PENDIENTES.md` §3.
- 2026-12-26 (7): nuevo análisis de Is Agentic: **98/100**. `llms.txt` pasa a inglés con «When to use this site» (el analizador no reconocía la sección en español). Aprobado por el usuario y **subido a `main`**. Lo que queda depende de datos oficiales (domicilio) y de que Google indexe la web (`PENDIENTES.md` §3 y §4).
- 2026-12-26 (8): Is Agentic da **100/100**. El usuario pide 100 en todo Pingdom (84 de partida: F en gzip, E en peticiones). Aprobado por el usuario y **subido a `main`**: de 14 archivos de código a 3 al cargar (`turbopackChunking` en `next.config.ts` + `components/home-bundle.ts`: añadir ahí los componentes de cliente nuevos de la portada), estilos dentro del HTML (`inlineCss`), y puntillismo, boopface y manifiesto se descargan después de cargar o al acercarse (`lib/lazy.ts`). La F de gzip es casi seguro un falso negativo: Vercel comprime con Brotli y Pingdom solo reconoce gzip (ver (9)).
- 2026-12-26 (9): Pingdom da **95** (todo 100 salvo gzip, 56 = -11 por cada archivo en Brotli). El usuario exige 100: portada, código y estilos se entregan en gzip a todos los navegadores mediante `pages/api/gzip.ts` y las reglas `beforeFiles` de `next.config.ts` (guardado en la CDN; si falla, redirige al original con `?plain=1`). Está en `pages/` porque las rutas de `app/` borran `Content-Encoding`. Se retira `inlineCss` (en gzip triplicaba el HTML). Lo vigila `npm run test:agents` contra la versión compilada. Aprobado por el usuario, probado en una vista previa de Vercel y **subido a `main`**.
- 2026-12-26 (10): Pingdom da **97** con los 7 puntos visibles a 100 (la lista no los enseña todos). Causa probable: icono e imágenes de los animales sin caché de navegador. Ahora se guardan (reglas `headers` de `next.config.ts`); **si se cambia una imagen de `public/{tigre,lobo,rata}`, hay que subir `ART` en `lib/beasts.ts` y el `?v=` de `globals.css`**. Aprobado por el usuario y **subido a `main`**.
- 2026-12-26 (11): el HAR de Pingdom y las tres notas apuntan a que lo que resta es «Put JavaScript at bottom», que no sale en su lista: `pages/api/gzip.ts` pasa los archivos de código de `<head>` al final de `<body>`. Aprobado por el usuario y **subido a `main`**.
- 2026-12-26 (12): Pingdom sigue en **97**; (10) y (11) no eran la causa. Medido con su propia API: resta la regla oculta `ycdn` («Use a CDN»), que no reconoce a Vercel (otras webs `*.vercel.app` sacan 0) y quita 10 puntos por cada archivo de código o estilos de la carga inicial (había 5; con uno solo ya sería 99). `pages/api/gzip.ts` mete los estilos dentro de la portada y pide el código tras el evento `load`, o antes si hay interacción. Coste medido en móvil lento simulado: responde aprox. 1 s más tarde. Pingdom da **100** en una vista previa. Aprobado por el usuario y **subido a `main`**.
- 2026-12-26 (13): PageSpeed (informe del usuario de las 11:56: escritorio 94/97/100/100, móvil 99/100/100/100). Cambios: el puntillismo de la portada corre en un Web Worker (`components/landing/hero-scene.worker.ts`) y sin tarjeta gráfica se queda la foto; la entrada de la portada es CSS (`data-enter`); `MotionLayer` prepara las animaciones por tandas; las palabras de la misión parten de 0,6 de opacidad (contraste); los vídeos de Remotion van con `initiallyMuted` (sin AudioContext). Corrige dos fallos de (12): un archivo de código y los estilos se descargaban dos veces (`pages/api/gzip.ts` ahora marca los scripts `async` y deja enlaces de estilos desactivados como señal para React). Lighthouse local sin gráfica: escritorio 100 en todo; móvil 83-86 en rendimiento (la web publicada, 76 en las mismas condiciones) y 100 en el resto. Aprobado por el usuario y **subido a `main`** (vista previa: Pingdom 100, 8 pruebas bien).
- 2026-12-26 (14): PageSpeed del usuario: todo 100 salvo rendimiento de escritorio (99). Causa probable: al llegar tarde Inter, el titular cambiaba 86 px de alto (CLS 0,04-0,05 intermitente). Ahora «Inter Espera» (`globals.css`) ajusta Arial por grosor (300/700/900) y `layout.tsx` usa `adjustFontFallback: false`. Aprobado por el usuario y **subido a `main`**. Confirmado por el usuario: PageSpeed 100 en todo (móvil y escritorio).
- 2026-12-26 (15): cierre de la sesión. Puestos al día `MEMORY.md`, `PENDIENTES.md` y `README.md` a petición del usuario.
