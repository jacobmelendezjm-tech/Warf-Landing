"use client"

import * as React from "react"
import { Player } from "@remotion/player"

import { WELCOME, Welcome, type WelcomeProps } from "@/remotion/welcome"
import { isCalm } from "@/lib/motion"

/**
 * Vídeo de bienvenida tras el alta (Remotion Player). Se reproduce una vez,
 * sin audio ni controles (dura 4 s). Es decorativo: el mensaje real está en
 * el aviso de texto. Con «reducir movimiento» se muestra el último fotograma.
 */
export default function WelcomePlayer({ variant }: WelcomeProps) {
  const [reduced] = React.useState(() => isCalm())
  const inputProps = React.useMemo(() => ({ variant }), [variant])

  return (
    <div
      aria-hidden="true"
      className="neu-d-inset overflow-hidden rounded-xl p-1.5"
    >
      <Player
        component={Welcome}
        inputProps={inputProps}
        durationInFrames={WELCOME.durationInFrames}
        fps={WELCOME.fps}
        compositionWidth={WELCOME.width}
        compositionHeight={WELCOME.height}
        autoPlay={!reduced}
        initialFrame={reduced ? WELCOME.durationInFrames - 1 : 0}
        loop={false}
        initiallyMuted // no tiene audio
        controls={false}
        clickToPlay={false}
        doubleClickToFullscreen={false}
        spaceKeyToPlayOrPause={false}
        moveToBeginningWhenEnded={false}
        style={{ width: "100%", aspectRatio: "16 / 9", borderRadius: 10 }}
      />
    </div>
  )
}
