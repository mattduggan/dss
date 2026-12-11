"use client"

/** Modular Tailwind variant of ThemedFab. Identical result to with-tailwind/fab.tsx. */

import { Button } from "@base-ui/react/button"
import type { JSX } from "react"
import { cx } from "#/lib/cx.ts"
import styles from "./fab.module.css"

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
        styles.base,
        styles[variant],
        isExtended ? styles.extended : styles[size],
        className
      )}
    >
      <span className={styles.icon}>{icon}</span>
      {label && <span className={styles.label}>{label}</span>}
    </Button>
  )
}

export default ThemedFab
