"use client"

/** Modular Tailwind variant of ThemedCard + sub-components. Identical result to with-tailwind/card.tsx. */

import type { JSX } from "react"
import { cx } from "#/lib/cx.ts"
import styles from "./card.module.css"

export type CardVariant = "elevated" | "filled" | "outlined"

export interface ThemedCardProps {
  readonly variant?: CardVariant
  readonly className?: string
  readonly children?: React.ReactNode
}

export function ThemedCard({
  variant = "elevated",
  className,
  children,
}: ThemedCardProps): JSX.Element {
  return (
    <article className={cx(styles.base, styles[variant], className)}>{children}</article>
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
    <img src={src} alt={alt} className={cx(styles.media, className)} />
  )
}

export function CardBody({
  className,
  children,
}: {
  className?: string
  children?: React.ReactNode
}): JSX.Element {
  return <div className={cx(styles.body, className)}>{children}</div>
}

export function CardTitle({ children }: { children?: React.ReactNode }): JSX.Element {
  return <h3 className={styles.title}>{children}</h3>
}

export function CardSubtitle({ children }: { children?: React.ReactNode }): JSX.Element {
  return <p className={styles.subtitle}>{children}</p>
}

export function CardActions({
  children,
  className,
}: {
  children?: React.ReactNode
  className?: string
}): JSX.Element {
  return <div className={cx(styles.actions, className)}>{children}</div>
}

export default ThemedCard
