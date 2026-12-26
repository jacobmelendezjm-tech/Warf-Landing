import { org, PENDING, siteUrl, topics } from "./site"

const id = `${siteUrl}/#organization`

/**
 * Datos estructurados de la portada. El correo y el domicilio solo se publican
 * cuando existen de verdad en `lib/site.ts`: nunca se inventan.
 */
export const homeJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": id,
    name: org.name,
    alternateName: org.short,
    description: org.description,
    url: `${siteUrl}/`,
    logo: `${siteUrl}/brand/warf-logo-black.png`,
    image: `${siteUrl}/photos/rata.webp`,
    knowsAbout: topics,
    ...(org.contactEmail !== PENDING && { email: org.contactEmail }),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      url: `${siteUrl}/contacto-legal`,
      availableLanguage: "es",
      ...(org.contactEmail !== PENDING && { email: org.contactEmail }),
    },
    ...(org.address && {
      address: {
        "@type": "PostalAddress",
        streetAddress: org.address.street,
        postalCode: org.address.postalCode,
        addressLocality: org.address.city,
        addressRegion: org.address.region,
        addressCountry: org.address.country,
      },
    }),
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: org.short,
    alternateName: org.name,
    url: `${siteUrl}/`,
    inLanguage: "es",
    publisher: { "@id": id },
  },
]
