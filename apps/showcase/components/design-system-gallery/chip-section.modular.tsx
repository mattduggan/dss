"use client"

/** Modular-Tailwind variant of the Chip section (CSS Module styling). */

import { useEffect } from "react"
import { ThemedChip } from "#/components/library-demos/base-ui/with-tailwind-modules/chip.tsx"
import { resolveChunkUrls } from "#/lib/turbopack-chunks.ts"

const CHUNK_SRC =
  typeof document !== "undefined" && document.currentScript instanceof HTMLScriptElement
    ? document.currentScript.src
    : null

export interface SectionProps {
  onChunkUrls?: (urls: string[]) => void
}

export default function ChipSectionModular({ onChunkUrls }: SectionProps) {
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
    <div className="flex flex-wrap gap-2">
      <ThemedChip variant="assist" label="Add to calendar" />
      <ThemedChip variant="filter" label="Design"      selected />
      <ThemedChip variant="filter" label="Engineering" />
      <ThemedChip variant="filter" label="Product" />
      <ThemedChip variant="input"  label="material-3" />
    </div>
  )
}
