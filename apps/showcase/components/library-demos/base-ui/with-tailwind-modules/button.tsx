"use client"

/**
 * Modular Tailwind variant of ThemedButton — identical markup and visual result
 * to with-tailwind/button.tsx, but styled via a scoped CSS Module (button.module.css)
 * using @apply instead of inline utility classes. Used by the gallery's
 * "utility ↔ modular" toggle to contrast the two CSS strategies and their metrics.
 */

import { Button } from "@base-ui/react/button"
import type { ComponentPropsWithoutRef, JSX } from "react"
import { cx } from "#/lib/cx.ts"
import styles from "./button.module.css"

export type ButtonVariant = "filled" | "tonal" | "outlined" | "text" | "elevated"

export type ThemedButtonProps = ComponentPropsWithoutRef<typeof Button> & {
  readonly variant?: ButtonVariant
  /** DSS canonical prop — maps to children */
  readonly label?: string
}

export function ThemedButton({
  variant = "filled",
  label,
  children,
  className,
  ...props
}: ThemedButtonProps): JSX.Element {
  return (
    <Button
      className={cx(styles.base, styles[variant], className as string | undefined)}
      {...props}
    >
      {label ?? children}
    </Button>
  )
}

export default ThemedButton
