"use client"

import * as React from "react"
import { AlertCircleIcon, CheckCircle2Icon } from "lucide-react"

import { unsubscribe, type UnsubscribeState } from "@/app/actions"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { messages, validateEmail } from "@/lib/validation"

const initialState: UnsubscribeState = { status: "idle" }

export function UnsubscribeForm() {
  const [state, formAction, pending] = React.useActionState(
    unsubscribe,
    initialState
  )
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const statusRef = React.useRef<HTMLDivElement>(null)

  const [seenState, setSeenState] = React.useState(state)
  if (state !== seenState) {
    setSeenState(state)
    if (state.status === "error") setError(state.message ?? null)
    if (state.status === "success") {
      setEmail("")
      setError(null)
    }
  }

  React.useEffect(() => {
    if (state.status === "error") inputRef.current?.focus()
    if (state.status === "success") statusRef.current?.focus()
  }, [state])

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    const err = validateEmail(email, messages.emailEmptyUnsubscribe)
    setError(err)
    if (err) {
      e.preventDefault()
      inputRef.current?.focus()
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div
        ref={statusRef}
        tabIndex={-1}
        aria-live="polite"
        className="outline-none"
      >
        {state.status === "success" ? (
          <Alert className="border-cloud/30 bg-cloud/5">
            <CheckCircle2Icon aria-hidden="true" className="text-cloud" />
            <AlertTitle className="text-base font-bold text-cloud">
              Baja procesada
            </AlertTitle>
            <AlertDescription className="text-cloud/85">
              {state.message}
            </AlertDescription>
          </Alert>
        ) : null}
      </div>
      <form action={formAction} onSubmit={onSubmit} noValidate>
        <FieldGroup>
          <Field data-invalid={Boolean(error)}>
            <FieldLabel
              htmlFor="baja-email"
              className="text-base font-bold text-cloud"
            >
              Correo electrónico
            </FieldLabel>
            <Input
              ref={inputRef}
              id="baja-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              spellCheck={false}
              placeholder="nombre@dominio.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "baja-error" : undefined}
              className="h-13 rounded-lg border-input bg-white/5 px-4 text-base md:text-base"
            />
            <FieldError
              id="baja-error"
              className="flex items-start gap-2 text-sm"
            >
              {error ? (
                <>
                  <AlertCircleIcon
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  {error}
                </>
              ) : null}
            </FieldError>
          </Field>
          <Button
            type="submit"
            size="xl"
            variant="cloud"
            disabled={pending}
            className="w-full"
          >
            {pending ? (
              <>
                <Spinner data-icon="inline-start" />
                Procesando…
              </>
            ) : (
              "Darme de baja"
            )}
          </Button>
        </FieldGroup>
      </form>
    </div>
  )
}
