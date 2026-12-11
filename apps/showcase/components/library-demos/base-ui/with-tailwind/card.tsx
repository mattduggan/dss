"use client"

import type { JSX } from "react"
import { cx } from "#/lib/cx.ts"

// ─── Types ────────────────────────────────────────────────────────────────────

export type CardVariant = "elevated" | "filled" | "outlined"

export interface ThemedCardProps {
  readonly variant?: CardVariant
  readonly className?: string
  readonly children?: React.ReactNode
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const CARD_VARIANTS: Record<CardVariant, string> = {
  elevated: "bg-surface-container-low shadow-md rounded-xl",
  filled:   "bg-surface-container-highest rounded-xl",
  outlined: "bg-surface border border-outline-variant rounded-xl",
}

// ─── Components ───────────────────────────────────────────────────────────────

/**
 * M3 Card — three surface variants.
 * Pure HTML — no @base-ui/react dependency.
 *
 * Rules (from material-3.dss.json):
 *  - MUST: use elevated cards only when the content needs to stand out from the surface
 *  - SHOULD: keep card content scannable — avoid more than 3 lines of body text without truncation
 */
export function ThemedCard({
  variant = "elevated",
  className,
  children,
}: ThemedCardProps): JSX.Element {
  return (
    <article className={cx("overflow-hidden", CARD_VARIANTS[variant], className)}>
      {children}
    </article>
  )
}

export function CardMedia({
  src,
  alt,
  className,
}: {
  src: string
  alt: string
  className?: string
}): JSX.Element {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={cx("w-full object-cover", className)} />
  )
}

export function CardBody({
  className,
  children,
}: {
  className?: string
  children?: React.ReactNode
}): JSX.Element {
  return <div className={cx("p-4", className)}>{children}</div>
}

export function CardTitle({
  children,
}: {
  children?: React.ReactNode
}): JSX.Element {
  return <h3 className="text-base font-semibold text-on-surface mb-1">{children}</h3>
}

export function CardSubtitle({
  children,
}: {
  children?: React.ReactNode
}): JSX.Element {
  return <p className="text-sm text-on-surface-variant">{children}</p>
}

export function CardActions({
  children,
  className,
}: {
  children?: React.ReactNode
  className?: string
}): JSX.Element {
  return (
    <div className={cx("flex items-center gap-2 px-4 pb-4", className)}>{children}</div>
  )
}

export default ThemedCard
