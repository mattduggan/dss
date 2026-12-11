"use client"

/** Modular-Tailwind variant of the Text Field section (CSS Module styling). */

import { useEffect } from "react"
import { ThemedTextField } from "#/components/library-demos/base-ui/with-tailwind-modules/text-field.tsx"
import { resolveChunkUrls } from "#/lib/turbopack-chunks.ts"

const CHUNK_SRC =
  typeof document !== "undefined" && document.currentScript instanceof HTMLScriptElement
    ? document.currentScript.src
    : null

export interface SectionProps {
  onChunkUrls?: (urls: string[]) => void
}

export default function TextFieldSectionModular({ onChunkUrls }: SectionProps) {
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
      <ThemedTextField
        label="Email address"
        placeholder="you@example.com"
        supportingText="We'll never share your email."
      />
      <ThemedTextField
        label="Password"
        placeholder="Min 8 characters"
        error
        errorText="Password must be at least 8 characters."
      />
      <ThemedTextField
        label="Disabled field"
        placeholder="Cannot edit"
        disabled
        supportingText="This field is read-only."
      />
    </div>
  )
}
