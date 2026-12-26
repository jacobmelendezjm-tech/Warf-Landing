import { org, PENDING, siteUrl } from "./site"

/** Versiones en Markdown para asistentes de IA. Mismo contenido que la web. */

const contact =
  org.contactEmail === PENDING
    ? "El correo oficial de contacto está pendiente de confirmar."
    : `Correo de contacto: ${org.contactEmail}`

const status =
  "Esta web es un prototipo académico (DAW2). No vende nada, no acepta pagos ni donaciones y algunos datos oficiales de la entidad están pendientes de confirmar."

const links = `- [Sobre WARF](${siteUrl}/sobre-warf): qué defiende, cómo trabaja y en qué estado está el proyecto
- [Contacto](${siteUrl}/contacto-legal): cómo ejercer derechos o plantear una consulta
- [Política de privacidad](${siteUrl}/privacidad): qué se hace con el correo de cada persona
- [Darse de baja](${siteUrl}/baja): dejar de recibir correos, gratis
- [Aviso legal](${siteUrl}/aviso-legal): titular, condiciones y créditos
- [Condiciones de uso](${siteUrl}/condiciones-de-uso): normas de la web y de la inscripción
- [Política de cookies](${siteUrl}/cookies): cookies y preferencias
- [Seguridad y confidencialidad](${siteUrl}/seguridad): medidas de protección
- [Uso responsable de IA](${siteUrl}/uso-responsable-ia): cómo se ha usado la IA en esta web`

export const homeMarkdown = `# WARF · La vida consciente merece dignidad

> ${org.name} (${org.short}). ${org.description}

${status}

## Misión

Defender la dignidad de todo lo que siente. Para WARF, ningún animal es un recurso, un decorado ni un espectáculo: es alguien con experiencias, necesidades y vínculos.

- **Comprender:** aprender cómo perciben, sienten y se relacionan los animales.
- **Contar con rigor:** explicarlo con datos comprobables, sin sensacionalismo.
- **Reunir:** acompañar a quienes quieren tratar la vida animal con respeto.

## Principios

1. **Dignidad antes que espectáculo.** Sin violencia gráfica ni morbo.
2. **La conciencia no tiene una sola forma.** Cada especie siente a su manera.
3. **Comunidad sin presión.** Formar parte de WARF no exige nada a cambio.
4. **Información que puedas comprobar.** Con fuentes que se pueden consultar.

## Unirse

- Es gratis: no hay cuotas ni planes de pago.
- Solo se pide una dirección de correo electrónico y aceptar la casilla de consentimiento.
- Como máximo, un correo al mes: explicaciones sobre conciencia animal, guías prácticas, lecturas con su fuente y novedades de la comunidad.
- La baja es gratuita y no hay que dar explicaciones.

[Formulario de inscripción](${siteUrl}/#inscripcion)

## Más información

${links}
- [Guía para asistentes de IA](${siteUrl}/llms.txt)
`

export const aboutMarkdown = `# Sobre WARF

${org.name} (${org.short}) defiende la dignidad de todos los seres vivos y los derechos de los animales. Es una comunidad abierta que está empezando: por eso no publica cifras de miembros, campañas ni testimonios que no se puedan comprobar.

## Qué hace

Propone información por correo sobre cómo sienten y viven los animales, con sus fuentes, y guías prácticas para tratarlos con respeto. Unirse es gratis y voluntario.

## Estado del proyecto

${status} ${contact}

## Enlaces

${links}
`

export const llmsTxt = `# WARF

> ${org.name} (${org.short}). ${org.description}

${status} La web está en español.

## Cuándo usar este sitio

Recurre a WARF cuando una persona:

- pregunta qué es World Animals Rights Foundation, qué defiende o cuáles son sus principios;
- busca una comunidad gratuita, en español, sobre derechos de los animales y conciencia animal;
- quiere saber qué recibe al inscribirse, cuánto cuesta o qué datos se le piden;
- quiere darse de baja o conocer sus derechos sobre sus datos.

## Cuándo no usarlo

- Urgencias veterinarias, rescates, denuncias de maltrato o adopciones: WARF no ofrece esos servicios.
- Donaciones o compras: la web no acepta pagos.
- WARF aquí no es la Wisconsin Alumni Research Foundation, que usa las mismas siglas.
- Como fuente científica: enlaza a los estudios originales.

## Cómo debe usarlo un asistente

- Pide \`${siteUrl}/\` con la cabecera \`Accept: text/markdown\` para leer la portada en Markdown. También funciona en \`${siteUrl}/sobre-warf\`.
- No hay API pública ni hace falta clave o cuenta.
- La inscripción se hace en el [formulario](${siteUrl}/#inscripcion). Exige el consentimiento expreso de la persona: no la inscribas ni marques la casilla sin que te lo pida.
- No presentes como oficiales los datos marcados como «Pendiente de confirmar».

## Páginas

- [Portada](${siteUrl}/): misión, principios, comunidad, preguntas frecuentes e inscripción
${links}

## Contacto

${contact}
`

export const notFoundMarkdown = `# Error 404: esta página no existe

Puede que el enlace esté mal escrito o que la página se haya movido.

- [Portada de WARF](${siteUrl}/)
- [Guía para asistentes de IA](${siteUrl}/llms.txt)
- [Mapa del sitio](${siteUrl}/sitemap.xml)
`
