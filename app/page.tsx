import type { Metadata } from "next"

import { RatWalk, TigerWalk, WolfWalk } from "@/components/landing/beast-walk"
import { Community } from "@/components/landing/community"
import { EmailContent } from "@/components/landing/email-content"
import { Faq } from "@/components/landing/faq"
import { Hero } from "@/components/landing/hero"
import { Mission } from "@/components/landing/mission"
import { Principles } from "@/components/landing/principles"
import { Signup } from "@/components/landing/signup"
import { WhyJoin } from "@/components/landing/why-join"
import { homeJsonLd } from "@/lib/json-ld"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

/**
 * Landing de WARF: 8 secciones en una única página.
 * 1 Portada · 2 Misión · 3 Principios · 4 Por qué unirse · 5 Comunidad
 * 6 Qué recibirás por correo · 7 Preguntas frecuentes · 8 Inscripción
 */
export default function Page() {
  return (
    <>
      {homeJsonLd.map((data) => (
        <script
          key={data["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(data).replace(/</g, "\\u003c"),
          }}
        />
      ))}
      <Hero />
      <Mission />
      {/* TigerWalk, RatWalk y WolfWalk son interludios visuales, fuera del
          recuento de secciones. */}
      <TigerWalk />
      <Principles />
      <WhyJoin />
      <RatWalk />
      <Community />
      <EmailContent />
      <Faq />
      <WolfWalk />
      <Signup />
    </>
  )
}
