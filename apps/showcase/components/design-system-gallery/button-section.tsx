"use client"

/**
 * Lazy chunk contents (after extraction):
 *   @base-ui/react/button + ~19 internal modules
 *   with-tailwind/button.tsx (ThemedButton wrapper)
 *   lib/cx.ts
 *   @floating-ui/utils/dom (transitive dep of base-ui)
 *
 * ComponentMetrics is intentionally NOT imported here — it lives in the
 * gallery orchestrator's chunk so it is shared across all sections and
 * not duplicated per lazy section bundle.
 */

import { useEffect } from "react"
import { ThemedButton } from "#/components/library-demos/base-ui/with-tailwind/button.tsx"
import { resolveChunkUrls } from "#/lib/turbopack-chunks.ts"

// Captured synchronously when this chunk executes. document.currentScript.src is the
// Turbopack "chunk list" bootstrap for this dynamic import — resolveChunkUrls parses it
// to recover the URL(s) of the real code chunk this section actually loaded.
const CHUNK_SRC =
  typeof document !== "undefined" && document.currentScript instanceof HTMLScriptElement
    ? document.currentScript.src
    : null

export interface SectionProps {
  /** Called once resolved with this section's real chunk URL(s) for PerformanceResourceTiming lookup. */
  onChunkUrls?: (urls: string[]) => void
}

export default function ButtonSection({ onChunkUrls }: SectionProps) {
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
