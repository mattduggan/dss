import { Button } from "@base-ui/react/button";
import type { ComponentPropsWithoutRef, JSX } from "react";

import { cx } from "./utils";

export type ThemedButtonProps = ComponentPropsWithoutRef<typeof Button> & {
  readonly tone?: "primary" | "secondary" | "neutral";
};

export function ThemedButton({
  className,
  tone = "primary",
  ...props
}: ThemedButtonProps): JSX.Element {
  const resolvedClassName = typeof className === "string" ? className : undefined;

  return (
    <Button
      className={cx(
        "inline-flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] border px-4 py-2 text-[0.95rem] font-semibold tracking-[0.01em] transition duration-150",
        tone === "primary" &&
          "border-brand-600 bg-brand-500 text-white shadow-[var(--shadow-soft)] hover:bg-brand-600",
        tone === "secondary" &&
          "border-violet-600 bg-violet-500 text-white shadow-[var(--shadow-soft)] hover:bg-violet-600",
        tone === "neutral" &&
          "border-surface-border bg-white text-ink-950 hover:bg-surface-subtle",
        "disabled:cursor-not-allowed disabled:opacity-50 focus-visible:mui-focus-ring",
        resolvedClassName
      )}
      {...props}
    />
  );
}
