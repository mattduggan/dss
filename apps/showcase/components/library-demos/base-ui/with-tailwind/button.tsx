"use client"

import { Button } from "@base-ui/react/button"
import type { ComponentPropsWithoutRef, JSX } from "react"
import { cx } from "#/lib/cx.ts"

// ─── Types ────────────────────────────────────────────────────────────────────

export type ButtonVariant = "filled" | "tonal" | "outlined" | "text" | "elevated"

export type ThemedButtonProps = ComponentPropsWithoutRef<typeof Button> & {
  readonly variant?: ButtonVariant
  /** DSS canonical prop — maps to children */
  readonly label?: string
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const BUTTON_BASE =
  "inline-flex items-center justify-center gap-2 min-h-[40px] min-w-[48px] px-6 rounded-full text-sm font-medium tracking-wide select-none transition-all duration-200 disabled:opacity-38 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  filled:
    "bg-primary text-on-primary hover:shadow-md hover:brightness-95 active:brightness-90 focus-visible:outline-primary",
  tonal:
    "bg-secondary-container text-on-secondary-container hover:brightness-95 active:brightness-90 focus-visible:outline-secondary-container",
  outlined:
    "border border-outline text-primary bg-transparent hover:bg-primary/8 active:bg-primary/12 focus-visible:outline-primary",
  text:
    "text-primary bg-transparent px-3 hover:bg-primary/8 active:bg-primary/12 focus-visible:outline-primary",
  elevated:
    "bg-surface-container-low text-primary shadow-sm hover:shadow-md hover:bg-surface-container active:bg-surface-container focus-visible:outline-primary",
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * M3 Button — five variants following the Material 3 button spec.
 *
 * Rules (from material-3.dss.json):
 *  - MUST: use at most one `filled` button per view as the primary CTA
 *  - MUST: minimum touch target 48dp
 *  - SHOULD: use `tonal` for secondary actions within the same surface
 */
export function ThemedButton({
  variant = "filled",
  label,
  children,
  className,
  ...props
}: ThemedButtonProps): JSX.Element {
  return (
    <Button
      className={cx(BUTTON_BASE, BUTTON_VARIANTS[variant], className as string | undefined)}
      {...props}
    >
      {label ?? children}
    </Button>
  )
}

export default ThemedButton
