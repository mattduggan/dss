"use client"

/**
 * Modular-Tailwind variant of the Card section (CSS Module styling).
 *
 * Deliberately uses the UTILITY ThemedButton (not the modular one): the demo
 * buttons are incidental content, and holding them constant isolates this
 * section's CSS Δ to the card's own styling. It also keeps card.module.css in
 * its own prod CSS chunk — if both this section and the Button section imported
 * the modular button, Turbopack would co-locate button + card CSS into one
 * chunk along the import graph, entangling their per-component numbers.
 */

import { useEffect } from "react"
import {
  ThemedCard,
  CardBody,
  CardTitle,
  CardSubtitle,
  CardActions,
} from "#/components/library-demos/base-ui/with-tailwind-modules/card.tsx"
import { ThemedButton } from "#/components/library-demos/base-ui/with-tailwind/button.tsx"
import { resolveChunkUrls } from "#/lib/turbopack-chunks.ts"

const CHUNK_SRC =
  typeof document !== "undefined" && document.currentScript instanceof HTMLScriptElement
    ? document.currentScript.src
    : null

export interface SectionProps {
  onChunkUrls?: (urls: string[]) => void
}

export default function CardSectionModular({ onChunkUrls }: SectionProps) {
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
