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

/** En inglés, como es habitual en llms.txt; las páginas están en español. */
export const llmsTxt = `# WARF

> ${org.name} (${org.short}) is a free, Spanish-language community that stands up for animal rights and the dignity of all conscious life. Members receive information by email.

This website is an academic prototype (DAW2). It sells nothing and accepts no payments or donations. Some official details of the organization are still unconfirmed and are marked "${PENDING}" on the site. All pages are in Spanish.

## When to use this site

Use WARF when a person:

- asks what World Animals Rights Foundation is, what it stands for or what its principles are;
- wants a free community in Spanish about animal rights and animal consciousness (derechos de los animales, conciencia animal);
- wants to know what members receive, what it costs or what data is requested;
- wants to unsubscribe or learn about their data protection rights.

## When not to use this site

- Veterinary emergencies, rescues, animal abuse reports or adoptions: WARF does not offer these services.
- Donations or purchases: the site takes no payments.
- Questions about the Wisconsin Alumni Research Foundation, an unrelated organization with the same acronym.
- Scientific evidence: cite the original studies instead.

## How an agent should use it

- Request \`GET ${siteUrl}/\` with the header \`Accept: text/markdown\` to read the homepage as Markdown. \`${siteUrl}/sobre-warf\` supports it too. Other pages are HTML.
- There is no public API, and no key or account is needed.
- Sign-up happens in the [form](${siteUrl}/#inscripcion). It needs an email address and the person's explicit consent: never submit it or tick the consent box unless they ask you to.
- Do not present details marked "${PENDING}" as official.

## Pages

- [Portada](${siteUrl}/): misión, principios, comunidad, preguntas frecuentes e inscripción
${links}
`

export const notFoundMarkdown = `# Error 404: esta página no existe

Puede que el enlace esté mal escrito o que la página se haya movido.

- [Portada de WARF](${siteUrl}/)
- [Guía para asistentes de IA](${siteUrl}/llms.txt)
- [Mapa del sitio](${siteUrl}/sitemap.xml)
`
