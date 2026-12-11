"use client"

import type { JSX } from "react"
import { cx } from "#/lib/cx.ts"

// ─── Types ────────────────────────────────────────────────────────────────────

export type ChipVariant = "assist" | "filter" | "input"

export interface ThemedChipProps {
  readonly variant?: ChipVariant
  readonly label: string
  readonly selected?: boolean
  readonly onToggle?: () => void
  readonly className?: string
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * M3 Chip — assist, filter, and input variants.
 * Pure HTML — no @base-ui/react dependency.
 *
 * Rules (from material-3.dss.json):
 *  - MUST: chips must have a visible label (icon-only chips require aria-label)
 *  - SHOULD: use filter chips for multi-select filtering; assist chips for related actions
 */
export function ThemedChip({
  variant = "assist",
  label,
  selected = false,
  onToggle,
  className,
}: ThemedChipProps): JSX.Element {
  const base =
    "inline-flex items-center gap-1.5 h-8 px-4 rounded-lg text-sm font-medium transition-colors cursor-pointer select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1"

  const styles = {
    assist:
      "border border-outline text-on-surface bg-surface hover:bg-on-surface/8 active:bg-on-surface/12",
    filter: selected
      ? "bg-secondary-container text-on-secondary-container hover:brightness-95"
      : "border border-outline text-on-surface-variant bg-surface hover:bg-on-surface/8",
    input:
      "border border-outline text-on-surface-variant bg-surface hover:bg-on-surface/8",
  }

  return (
    <button
      type="button"
      role={variant === "filter" ? "checkbox" : "button"}
      aria-checked={variant === "filter" ? selected : undefined}
      onClick={onToggle}
      className={cx(base, styles[variant], className)}
    >
      {variant === "filter" && selected && (
        <span aria-hidden="true" className="text-xs">✓</span>
      )}
      {label}
    </button>
  )
}

export default ThemedChip
