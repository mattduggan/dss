"use client"

/** Modular Tailwind variant of ThemedChip. Identical result to with-tailwind/chip.tsx. */

import type { JSX } from "react"
import { cx } from "#/lib/cx.ts"
import styles from "./chip.module.css"

export type ChipVariant = "assist" | "filter" | "input"

export interface ThemedChipProps {
  readonly variant?: ChipVariant
  readonly label: string
  readonly selected?: boolean
  readonly onToggle?: () => void
  readonly className?: string
}

export function ThemedChip({
  variant = "assist",
  label,
  selected = false,
  onToggle,
  className,
}: ThemedChipProps): JSX.Element {
  const variantClass =
    variant === "filter"
      ? selected
        ? styles.filterSelected
        : styles.filter
      : styles[variant]

  return (
    <button
      type="button"
      role={variant === "filter" ? "checkbox" : "button"}
      aria-checked={variant === "filter" ? selected : undefined}
      onClick={onToggle}
      className={cx(styles.base, variantClass, className)}
    >
      {variant === "filter" && selected && (
        <span aria-hidden="true" className={styles.check}>✓</span>
      )}
      {label}
    </button>
  )
}

export default ThemedChip
