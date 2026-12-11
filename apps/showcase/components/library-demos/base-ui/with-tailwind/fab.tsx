"use client"

import { Button } from "@base-ui/react/button"
import type { JSX } from "react"
import { cx } from "#/lib/cx.ts"

// ─── Types ────────────────────────────────────────────────────────────────────

export type FabSize = "regular" | "small" | "large"
export type FabVariant = "primary" | "secondary" | "tertiary" | "surface"

export interface ThemedFabProps {
  readonly size?: FabSize
  readonly variant?: FabVariant
  readonly icon: React.ReactNode
  readonly label?: string
  readonly "aria-label"?: string
  readonly onClick?: () => void
  readonly className?: string
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const FAB_SIZE: Record<FabSize, string> = {
  small:   "w-10 h-10 rounded-md",
  regular: "w-14 h-14 rounded-lg",
  large:   "w-24 h-24 rounded-xl",
}

const FAB_VARIANT: Record<FabVariant, string> = {
  primary:   "bg-primary-container text-on-primary-container",
  secondary: "bg-secondary-container text-on-secondary-container",
  tertiary:  "bg-tertiary-container text-on-tertiary-container",
  surface:   "bg-surface-container-high text-primary",
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * M3 FAB — Floating Action Button. Uses @base-ui/react/button as the primitive.
 *
 * Rules (from material-3.dss.json):
 *  - MUST: use FAB for the single most common or important action on a screen
 *  - MUST: place exactly one FAB per screen (or none)
 *  - SHOULD: use an icon; add aria-label when icon-only
 */
export function ThemedFab({
  size = "regular",
  variant = "primary",
  icon,
  label,
  className,
  ...props
}: ThemedFabProps): JSX.Element {
  const isExtended = !!label
  return (
    <Button
      aria-label={props["aria-label"]}
      onClick={props.onClick}
      className={cx(
        "inline-flex items-center justify-center gap-3 shadow-md hover:shadow-lg active:shadow-sm transition-shadow hover:brightness-95 active:brightness-90",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        FAB_VARIANT[variant],
        isExtended ? "h-14 px-6 rounded-lg" : FAB_SIZE[size],
        className
      )}
    >
      <span className="text-xl">{icon}</span>
      {label && <span className="text-sm font-medium">{label}</span>}
    </Button>
  )
}

export default ThemedFab
