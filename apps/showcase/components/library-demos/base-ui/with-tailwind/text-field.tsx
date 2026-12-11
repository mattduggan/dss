"use client"

import type { ComponentPropsWithoutRef, JSX } from "react"
import { cx } from "#/lib/cx.ts"

// ─── Types ────────────────────────────────────────────────────────────────────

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

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * M3 Text Field — outlined variant.
 * Pure HTML — no @base-ui/react dependency.
 *
 * Rules (from material-3.dss.json):
 *  - MUST: always include a visible label (not just placeholder text)
 *  - MUST: show error state with error color and supporting text
 *  - SHOULD: use supporting text for hints, not as the primary label
 */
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

export default ThemedTextField
