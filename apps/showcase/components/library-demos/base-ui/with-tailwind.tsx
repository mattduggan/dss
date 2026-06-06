/**
 * Base UI + Tailwind CSS — Material 3 styled component demos.
 *
 * All colors, radii, and shadows are driven by CSS custom properties injected
 * by <DssThemeStyle>. Switching the active design system (via ?theme= or
 * data-theme attribute) re-skins every component without any code change.
 *
 * Interactive states follow M3's state layer model:
 *   hover   → primary/8% opacity overlay
 *   pressed → primary/12% opacity overlay
 *   focused → 2px outline in the primary/on-primary color
 *
 * All components are RSC-safe (no "use client") except where noted.
 */

"use client"

import { Button } from "@base-ui/react/button"
import type { ComponentPropsWithoutRef, JSX } from "react"

// ─── Shared helpers ───────────────────────────────────────────────────────────

function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ")
}

// ─── Button ───────────────────────────────────────────────────────────────────

/**
 * M3 Button — five variants following the Material 3 button spec.
 *
 * Rules:
 *  - MUST: use at most one `filled` button per view as the primary CTA
 *  - MUST: minimum touch target 48dp
 *  - SHOULD: use `tonal` for secondary actions within the same surface
 */
export type ButtonVariant = "filled" | "tonal" | "outlined" | "text" | "elevated"

export type ThemedButtonProps = ComponentPropsWithoutRef<typeof Button> & {
  readonly variant?: ButtonVariant
  /** DSS canonical prop — maps to children */
  readonly label?: string
}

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

// ─── Card ─────────────────────────────────────────────────────────────────────

/**
 * M3 Card — three surface variants.
 * Not a Base UI primitive (no built-in card); uses a semantic <article> element.
 *
 * Rules:
 *  - MUST: use elevated cards only when the content needs to stand out from the surface
 *  - SHOULD: keep card content scannable — avoid more than 3 lines of body text without truncation
 */
export type CardVariant = "elevated" | "filled" | "outlined"

export interface ThemedCardProps {
  readonly variant?: CardVariant
  readonly className?: string
  readonly children?: React.ReactNode
}

const CARD_VARIANTS: Record<CardVariant, string> = {
  elevated:
    "bg-surface-container-low shadow-md rounded-xl",
  filled:
    "bg-surface-container-highest rounded-xl",
  outlined:
    "bg-surface border border-outline-variant rounded-xl",
}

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

// ─── Card sub-components ──────────────────────────────────────────────────────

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

export function CardBody({ className, children }: { className?: string; children?: React.ReactNode }): JSX.Element {
  return <div className={cx("p-4", className)}>{children}</div>
}

export function CardTitle({ children }: { children?: React.ReactNode }): JSX.Element {
  return <h3 className="text-base font-semibold text-on-surface mb-1">{children}</h3>
}

export function CardSubtitle({ children }: { children?: React.ReactNode }): JSX.Element {
  return <p className="text-sm text-on-surface-variant">{children}</p>
}

export function CardActions({ children, className }: { children?: React.ReactNode; className?: string }): JSX.Element {
  return <div className={cx("flex items-center gap-2 px-4 pb-4", className)}>{children}</div>
}

// ─── Chip ─────────────────────────────────────────────────────────────────────

/**
 * M3 Chip — assist, filter, and input variants.
 *
 * Rules:
 *  - MUST: chips must have a visible label (icon-only chips require aria-label)
 *  - SHOULD: use filter chips for multi-select filtering; assist chips for related actions
 */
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

// ─── TextField ───────────────────────────────────────────────────────────────

/**
 * M3 Text Field — outlined variant.
 *
 * Rules:
 *  - MUST: always include a visible label (not just placeholder text)
 *  - MUST: show error state with error color and supporting text
 *  - SHOULD: use supporting text for hints, not as the primary label
 */
export interface ThemedTextFieldProps {
  readonly label: string
  readonly id?: string
  readonly placeholder?: string
  readonly supportingText?: string
  readonly error?: boolean
  readonly errorText?: string
  readonly disabled?: boolean
  readonly className?: string
  readonly inputProps?: ComponentPropsWithoutRef<"input">
}

export function ThemedTextField({
  label,
  id,
  placeholder,
  supportingText,
  error = false,
  errorText,
  disabled = false,
  className,
  inputProps,
}: ThemedTextFieldProps): JSX.Element {
  const fieldId = id ?? `field-${label.toLowerCase().replace(/\s+/g, "-")}`

  return (
    <div className={cx("flex flex-col gap-1", className)}>
      <label
        htmlFor={fieldId}
        className={cx(
          "text-sm font-medium",
          error ? "text-error" : "text-on-surface-variant",
          disabled && "opacity-38"
        )}
      >
        {label}
      </label>
      <input
        id={fieldId}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={error}
        aria-describedby={supportingText || errorText ? `${fieldId}-hint` : undefined}
        className={cx(
          "h-[56px] px-4 rounded-xs border bg-transparent text-on-surface text-base outline-none transition-colors",
          "placeholder:text-on-surface-variant/60",
          error
            ? "border-error focus:border-error focus:ring-1 focus:ring-error"
            : "border-outline focus:border-primary focus:ring-1 focus:ring-primary",
          disabled && "opacity-38 cursor-not-allowed"
        )}
        {...inputProps}
      />
      {(supportingText || (error && errorText)) && (
        <p
          id={`${fieldId}-hint`}
          className={cx(
            "text-xs px-1",
            error ? "text-error" : "text-on-surface-variant"
          )}
        >
          {error && errorText ? errorText : supportingText}
        </p>
      )}
    </div>
  )
}

// ─── FAB (Floating Action Button) ────────────────────────────────────────────

/**
 * M3 FAB — primary and small variants.
 *
 * Rules:
 *  - MUST: use FAB for the single most common or important action on a screen
 *  - MUST: place exactly one FAB per screen (or none)
 *  - SHOULD: use an icon; add aria-label when icon-only
 */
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

const FAB_SIZE: Record<FabSize, string> = {
  small: "w-10 h-10 rounded-md",
  regular: "w-14 h-14 rounded-lg",
  large: "w-24 h-24 rounded-xl",
}

const FAB_VARIANT: Record<FabVariant, string> = {
  primary: "bg-primary-container text-on-primary-container",
  secondary: "bg-secondary-container text-on-secondary-container",
  tertiary: "bg-tertiary-container text-on-tertiary-container",
  surface: "bg-surface-container-high text-primary",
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
