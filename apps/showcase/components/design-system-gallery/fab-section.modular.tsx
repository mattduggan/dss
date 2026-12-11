"use client"

/** Modular-Tailwind variant of the FAB section (CSS Module styling). */

import { useEffect } from "react"
import { ThemedFab } from "#/components/library-demos/base-ui/with-tailwind-modules/fab.tsx"
import { resolveChunkUrls } from "#/lib/turbopack-chunks.ts"

const CHUNK_SRC =
  typeof document !== "undefined" && document.currentScript instanceof HTMLScriptElement
    ? document.currentScript.src
    : null

export interface SectionProps {
  onChunkUrls?: (urls: string[]) => void
}

export default function FabSectionModular({ onChunkUrls }: SectionProps) {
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
    <div className="flex flex-wrap gap-4 items-end">
      <ThemedFab size="small"   variant="primary"   icon="✎" aria-label="Edit (small)" />
      <ThemedFab size="regular" variant="primary"   icon="✎" aria-label="Edit" />
      <ThemedFab size="regular" variant="secondary" icon="+" aria-label="Add" />
      <ThemedFab size="regular" variant="tertiary"  icon="↑" aria-label="Share" />
      <ThemedFab variant="primary" icon="✎" label="Compose" />
    </div>
  )
}
