"use client"

import { useEffect } from "react"
import {
  ThemedCard,
  CardBody,
  CardTitle,
  CardSubtitle,
  CardActions,
} from "#/components/library-demos/base-ui/with-tailwind/card.tsx"
import { ThemedButton } from "#/components/library-demos/base-ui/with-tailwind/button.tsx"
import { resolveChunkUrls } from "#/lib/turbopack-chunks.ts"

const CHUNK_SRC =
  typeof document !== "undefined" && document.currentScript instanceof HTMLScriptElement
    ? document.currentScript.src
    : null

export interface SectionProps {
  onChunkUrls?: (urls: string[]) => void
}

export default function CardSection({ onChunkUrls }: SectionProps) {
  useEffect(() => {
    let cancelled = false
    resolveChunkUrls(CHUNK_SRC).then((urls) => {
      if (!cancelled && urls.length) onChunkUrls?.(urls)
    })
    return () => {
      cancelled = true
    }
  }, [onChunkUrls])

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {(["elevated", "filled", "outlined"] as const).map((variant) => (
        <ThemedCard key={variant} variant={variant}>
          <CardBody>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
              {variant}
            </p>
            <CardTitle>Material You</CardTitle>
            <CardSubtitle>Dynamic color, expressive shapes.</CardSubtitle>
          </CardBody>
          <CardActions>
            <ThemedButton variant="text"   label="Learn more" />
            <ThemedButton variant="filled" label="Get started" />
          </CardActions>
        </ThemedCard>
      ))}
    </div>
  )
}
