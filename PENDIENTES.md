# Pendientes — WARF Landing

> **Estado (2026-12-26):** la estética y las pruebas de rendimiento están terminadas y publicadas (Is Agentic, Pingdom y PageSpeed a 100). **Lo siguiente es la base de datos (§1)**: la web ya está en https://warf-landing.vercel.app, pero el formulario aún no guarda los correos de forma permanente.
>
> Orden: 1) base de datos · 2) analítica · 3) datos oficiales, si los facilitan · 4) Google · 5) repaso antes de entregar.

## 1. Guardar las inscripciones en una base de datos (siguiente paso)

El formulario ya valida el correo y la casilla de consentimiento, y muestra errores y la confirmación de alta.
Lo que falta es elegir **dónde se guardan los correos**:

- Tabla `warf_subscribers` en el proyecto Supabase **Control-Financiero** (recomendado: sin coste, separada del resto).
- Tabla en el proyecto Supabase **IronLog**.
- Proyecto Supabase nuevo `warf` (el plan gratuito suele permitir solo 2 proyectos activos y ya hay 2).

Cuando se decida:

1. Crear la tabla (`email` único, `consent_text`, `consented_at`, `unsubscribe_token`) con RLS activado.
2. Añadir `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` en Vercel (Production).
3. Conectar `lib/subscribers.ts` a Supabase (es el único archivo que cambia).
4. Revisar la Política de privacidad y la de Seguridad: nombrar a Supabase como encargado del tratamiento y su región.
5. Comprobar que la baja (`/baja`) también borra en la base de datos.
6. Probar el alta en la URL publicada con direcciones de prueba (p. ej. `prueba+1@example.com`).

> Mientras tanto, `lib/subscribers.ts` guarda las altas **en memoria**: funciona en localhost, pero en Vercel se pierden entre instancias. Hay que resolverlo antes de entregar.

## 2. Activar Vercel Web Analytics

El banner ofrece «medición de audiencia» y el script solo se carga con consentimiento. Para que registre datos, hay que activar **Analytics** en el panel del proyecto `warf-landing` en Vercel. Si se decide no usarla, hay que quitarla de `components/cookie-consent.tsx` y de la Política de cookies, y el banner pasaría a ser solo informativo.

## 3. Datos oficiales de WARF

En las páginas legales hay datos marcados como **«Pendiente de confirmar»** (razón social, NIF, domicilio, correo de contacto). Sustituirlos si el profesorado facilita datos oficiales.

Se rellenan una sola vez, en `org` de `lib/site.ts` (correo y domicilio), y aparecen solos en las páginas legales y en los datos estructurados. No se inventan. Is Agentic ya da 100, aunque la dirección siga sin aparecer en los datos estructurados.

## 4. Aparecer en Google al buscar «WARF»

No depende del código. Dar de alta la web en Google Search Console, enviar `/sitemap.xml` y conseguir enlaces desde otras webs. «WARF» a secas compite con la Wisconsin Alumni Research Foundation; un dominio propio ayudaría.

Pasos: el usuario entra en Search Console, añade la propiedad `https://warf-landing.vercel.app/` y, si recibe un código de verificación, se pone en la web. Google puede tardar días o semanas.

## 5. Repaso antes de entregar

- Abrir la URL publicada en una ventana privada, en escritorio y en móvil.
- Recorrer los tres animales en modo claro y oscuro, el vídeo, el formulario y las páginas legales.
- Pasar `npm run test:agents` con `BASE_URL=https://warf-landing.vercel.app` y repetir PageSpeed y Pingdom si se ha tocado la portada (ver «Rendimiento» en `MEMORY.md`).
- Confirmar que siguen los créditos de los modelos 3D en el aviso legal (licencia CC BY 4.0, obligatorios).
