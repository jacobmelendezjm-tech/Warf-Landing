# WARF Landing

Landing de **WARF (World Animals Rights Foundation)**, hecha como práctica de DAW2. Explica qué defiende la organización e invita a unirse gratis a su comunidad. Es un prototipo académico.

**Web publicada:** https://warf-landing.vercel.app

## Ponerla en marcha

```bash
npm install
npm run dev
```

Se abre en http://localhost:3000.

| Comando | Para qué |
|---|---|
| `npm run build` | Compilar la versión de producción |
| `npm run lint` · `npm run typecheck` | Revisar el código |
| `npm run format` | Dar formato |
| `npm run test:agents` | Probar la entrega de la web; con `BASE_URL=…` se elige cuál |

Las pruebas de carga y caché solo son fiables con la versión de producción (`npm run build` y `npx next start -p 3100`) o con la web publicada.

## Tecnología

Next.js 16, React 19, TypeScript, Tailwind v4 y shadcn/ui. Animación con GSAP, Lenis, Three.js y Remotion; animales pintados en Blender.

## Documentación

- [MEMORY.md](MEMORY.md): estado, decisiones, mapa del código e historial. **Leer primero.**
- [PENDIENTES.md](PENDIENTES.md): lo que falta por hacer.
- [scripts/blender/README.md](scripts/blender/README.md): cómo se hacen los animales.

Cada `push` a `main` publica en Vercel, así que antes se revisa en localhost.

## Créditos

Los modelos 3D de partida tienen licencia CC BY 4.0 y se citan en el aviso legal de la web. Vegetación y suelos de Poly Haven (CC0); la luna es un mapa de la NASA.
