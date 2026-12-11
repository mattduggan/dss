"use client"

/**
 * Modular-Tailwind variant of the Button section. Same demo as button-section.tsx
 * but imports the CSS-Module-styled ThemedButton, so its lazy chunk carries the
 * scoped .module.css (a non-zero CSS Δ at build time) rather than relying on the
 * shared global utility sheet.
 */

import { useEffect } from "react"
import { ThemedButton } from "#/components/library-demos/base-ui/with-tailwind-modules/button.tsx"
import { resolveChunkUrls } from "#/lib/turbopack-chunks.ts"

const CHUNK_SRC =
  typeof document !== "undefined" && document.currentScript instanceof HTMLScriptElement
    ? document.currentScript.src
    : null

export interface SectionProps {
  onChunkUrls?: (urls: string[]) => void
}

export default function ButtonSectionModular({ onChunkUrls }: SectionProps) {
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
    <div className="flex flex-wrap gap-3 items-center">
      <ThemedButton variant="filled"   label="Filled" />
      <ThemedButton variant="tonal"    label="Tonal" />
      <ThemedButton variant="outlined" label="Outlined" />
      <ThemedButton variant="text"     label="Text" />
      <ThemedButton variant="elevated" label="Elevated" />
      <ThemedButton variant="filled"   label="Disabled" disabled />
    </div>
  )
}
