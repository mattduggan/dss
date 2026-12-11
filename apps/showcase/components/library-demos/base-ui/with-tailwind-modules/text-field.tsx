"use client"

/** Modular Tailwind variant of ThemedTextField. Identical result to with-tailwind/text-field.tsx. */

import type { ComponentPropsWithoutRef, JSX } from "react"
import { cx } from "#/lib/cx.ts"
import styles from "./text-field.module.css"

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
    <div className={cx(styles.field, className)}>
      <label
        htmlFor={fieldId}
        className={cx(error ? styles.labelError : styles.label, disabled && styles.labelDisabled)}
      >
        {label}
      </label>
      <input
        id={fieldId}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={error}
        aria-describedby={supportingText || errorText ? `${fieldId}-hint` : undefined}
        className={cx(error ? styles.inputError : styles.input, disabled && styles.inputDisabled)}
        {...inputProps}
      />
      {(supportingText || (error && errorText)) && (
        <p id={`${fieldId}-hint`} className={error ? styles.hintError : styles.hint}>
          {error && errorText ? errorText : supportingText}
        </p>
      )}
    </div>
  )
}

export default ThemedTextField
