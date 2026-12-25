"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  InfoIcon,
} from "lucide-react"

import { subscribe, type SignupState } from "@/app/actions"
import { AnimalFace, type AnimalHandle } from "@/components/boop/animal-face"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { consentText } from "@/lib/site"
import { suggestEmail, validateConsent, validateEmail } from "@/lib/validation"

const initialState: SignupState = { status: "idle" }

// Vídeo de bienvenida (Remotion): solo en el cliente y solo tras el alta.
const WelcomePlayer = dynamic(
  () => import("@/components/video/welcome-player"),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="skeleton aspect-video w-full rounded-xl"
      />
    ),
  }
)

export function SignupForm() {
  const [state, formAction, pending] = React.useActionState(
    subscribe,
    initialState
  )
  const [email, setEmail] = React.useState("")
  const [consent, setConsent] = React.useState(false)
  const [errors, setErrors] = React.useState<{
    email?: string
    consent?: string
  }>({})
  const [touched, setTouched] = React.useState(false)
  const statusRef = React.useRef<HTMLDivElement>(null)
  const emailRef = React.useRef<HTMLInputElement>(null)
  const consentRef = React.useRef<HTMLButtonElement>(null)
  // Gato acompañante (boopface): reacciona a lo que pasa en el formulario.
  const petRef = React.useRef<AnimalHandle>(null)
  const pet = React.useCallback((fn: (el: AnimalHandle) => unknown) => {
    const el = petRef.current
    if (el && typeof el.play === "function") void fn(el)
  }, [])

  // Al llegar una respuesta nueva del servidor, sincroniza el formulario
  // (patrón de React para ajustar estado durante el render, sin efectos).
  const [seenState, setSeenState] = React.useState(state)
  if (state !== seenState) {
    setSeenState(state)
    if (state.status === "error") setErrors(state.fieldErrors ?? {})
    if (state.status === "success" || state.status === "exists") {
      setEmail("")
      setConsent(false)
      setErrors({})
      setTouched(false)
    }
  }

  // Espera mientras se envía; celebra o lamenta la respuesta.
  React.useEffect(() => {
    if (pending) pet((el) => el.startWaiting())
    else pet((el) => el.stopWaiting())
  }, [pending, pet])
  React.useEffect(() => {
    if (state.status === "success") pet((el) => el.play("love"))
    else if (state.status === "exists") pet((el) => el.play("wink"))
    else if (state.status === "error") pet((el) => el.play("failure"))
  }, [state, pet])

  // Mueve el foco al mensaje relevante (solo DOM, sin estado).
  React.useEffect(() => {
    if (state.status === "error" && state.fieldErrors?.email)
      emailRef.current?.focus()
    if (state.status === "success" || state.status === "exists")
      statusRef.current?.focus()
  }, [state])

  function validateAll() {
    const next = {
      email: validateEmail(email) ?? undefined,
      consent: validateConsent(consent) ?? undefined,
    }
    setErrors(next)
    return next
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    setTouched(true)
    const next = validateAll()
    if (next.email || next.consent) {
      e.preventDefault()
      pet((el) => el.play("shake"))
      if (next.email) emailRef.current?.focus()
      else consentRef.current?.focus()
    }
  }

  const suggestion = suggestEmail(email)
  const done = state.status === "success" || state.status === "exists"

  return (
    <div data-signup={done ? "done" : "idle"} className="flex flex-col gap-6">
      {/* Se asoma por el borde superior de la tarjeta (que es relative). */}
      <div className="pointer-events-auto absolute -top-11 right-6 sm:right-10">
        <div className="neu-d-sm grid size-[5.5rem] place-items-center rounded-full bg-obsidian">
          <AnimalFace ref={petRef} kind="gato" size={64} />
        </div>
      </div>
      {/* Mensajes de estado anunciados a lectores de pantalla. */}
      <div
        ref={statusRef}
        tabIndex={-1}
        aria-live="polite"
        className="outline-none empty:-mb-6"
      >
        {done ? (
          <div className="flex flex-col gap-4">
            <WelcomePlayer
              variant={state.status === "success" ? "success" : "exists"}
            />
            <Alert className="animate-in border-cloud/30 bg-cloud/5 duration-700 zoom-in-95 fade-in slide-in-from-bottom-2">
              <CheckCircle2Icon aria-hidden="true" className="text-cloud" />
              <AlertTitle className="text-base font-bold text-cloud">
                {state.status === "success"
                  ? "Inscripción completada"
                  : "Este correo ya está inscrito"}
              </AlertTitle>
              <AlertDescription className="text-cloud/85">
                <p>{state.message}</p>
                <p>
                  Puedes darte de baja en cualquier momento desde{" "}
                  <Link href="/baja">esta página</Link> o con el enlace de cada
                  correo.
                </p>
              </AlertDescription>
            </Alert>
          </div>
        ) : null}
        {state.status === "error" && !state.fieldErrors ? (
          <Alert variant="destructive">
            <AlertCircleIcon aria-hidden="true" />
            <AlertTitle className="font-bold">
              No se ha podido completar
            </AlertTitle>
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        ) : null}
      </div>

      <form
        action={formAction}
        onSubmit={onSubmit}
        noValidate
        aria-describedby="form-ayuda"
      >
        <FieldGroup className="gap-6">
          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel
              htmlFor="email"
              className="text-base font-bold text-cloud"
            >
              Correo electrónico
            </FieldLabel>
            <Input
              ref={emailRef}
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              spellCheck={false}
              placeholder="nombre@dominio.com"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (touched)
                  setErrors((p) => ({
                    ...p,
                    email: validateEmail(e.target.value) ?? undefined,
                  }))
              }}
              onFocus={() => pet((el) => el.input(true))}
              onBlur={() => {
                pet((el) => el.input(false))
                if (email)
                  setErrors((p) => ({
                    ...p,
                    email: validateEmail(email) ?? undefined,
                  }))
              }}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={
                errors.email ? "email-error email-info" : "email-info"
              }
              className="neu-dark-inset h-14 rounded-xl border-input bg-black/25 px-5 text-base transition-[border-color,box-shadow] md:text-base"
            />
            <FieldError
              id="email-error"
              className="flex items-start gap-2 text-sm"
            >
              {errors.email ? (
                <>
                  <AlertCircleIcon
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  {errors.email}
                </>
              ) : null}
            </FieldError>

            {/* ¿Errata en el dominio? Se propone, no se cambia solo. */}
            {suggestion ? (
              <p className="text-sm text-cloud/85">
                ¿Querías escribir{" "}
                <button
                  type="button"
                  onClick={() => {
                    setEmail(suggestion)
                    setErrors((p) => ({ ...p, email: undefined }))
                    emailRef.current?.focus()
                  }}
                  className="py-1 font-bold text-cloud underline underline-offset-4"
                >
                  {suggestion}
                </button>
                ?
              </p>
            ) : null}

            {/* Información básica de protección de datos, junto al campo. */}
            <div
              id="email-info"
              className="flex gap-3 text-sm leading-relaxed text-muted-foreground"
            >
              <InfoIcon
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-cloud"
              />
              <p>
                <strong className="font-bold text-cloud">Responsable:</strong>{" "}
                World Animals Rights Foundation (WARF). Solo usaremos tu correo
                para enviarte su información y no lo cederemos. Consulta tus
                derechos en la{" "}
                <Link
                  href="/privacidad"
                  className="font-bold text-cloud underline underline-offset-4"
                >
                  Política de privacidad
                </Link>{" "}
                o retira tu permiso en la{" "}
                <Link
                  href="/baja"
                  className="font-bold text-cloud underline underline-offset-4"
                >
                  página de baja
                </Link>
                .
              </p>
            </div>
          </Field>

          <Field
            orientation="horizontal"
            data-invalid={Boolean(errors.consent)}
            className="items-start"
          >
            <Checkbox
              ref={consentRef}
              id="consent"
              name="consent"
              value="yes"
              checked={consent}
              onCheckedChange={(v) => {
                setConsent(Boolean(v))
                if (v) pet((el) => el.play("affirm"))
                if (touched)
                  setErrors((p) => ({
                    ...p,
                    consent: validateConsent(Boolean(v)) ?? undefined,
                  }))
              }}
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={errors.consent ? "consent-error" : undefined}
              className="neu-d-inset mt-0.5 size-6 rounded-lg border-input"
            />
            <FieldContent>
              <FieldLabel
                htmlFor="consent"
                className="text-base leading-snug font-light text-cloud"
              >
                {consentText}
              </FieldLabel>
              <FieldDescription className="text-muted-foreground">
                Es voluntario. Sin marcar esta casilla no podemos enviarte nada.
              </FieldDescription>
              <FieldError
                id="consent-error"
                className="flex items-start gap-2 text-sm"
              >
                {errors.consent ? (
                  <>
                    <AlertCircleIcon
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0"
                    />
                    {errors.consent}
                  </>
                ) : null}
              </FieldError>
            </FieldContent>
          </Field>

          {/* Campo trampa anti-bots, invisible para las personas. */}
          <div
            aria-hidden="true"
            className="absolute -left-[9999px] h-px w-px overflow-hidden"
          >
            <label htmlFor="website">No rellenes este campo</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="flex flex-col gap-3">
            <Button
              type="submit"
              size="xl"
              disabled={pending}
              className="h-14 w-full"
            >
              {pending ? (
                <>
                  <Spinner
                    data-icon="inline-start"
                    label="Enviando"
                    className="size-5"
                  />
                  Enviando…
                </>
              ) : (
                <>
                  Unirme gratis a WARF
                  <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
                </>
              )}
            </Button>
            <p id="form-ayuda" className="text-sm text-muted-foreground">
              Un correo al mes, como máximo.
            </p>
          </div>
        </FieldGroup>
      </form>
    </div>
  )
}
