import { Checkbox } from "@base-ui/react/checkbox";
import type { ComponentPropsWithoutRef, JSX, ReactNode } from "react";

import { cx } from "./utils";

export type ThemedCheckboxProps = ComponentPropsWithoutRef<typeof Checkbox.Root> & {
  readonly label: ReactNode;
};

export function ThemedCheckbox({
  className,
  label,
  ...props
}: ThemedCheckboxProps): JSX.Element {
  const resolvedClassName = typeof className === "string" ? className : undefined;

  return (
    <label className="inline-flex items-center gap-3 text-sm text-ink-950">
      <Checkbox.Root
        className={cx(
          "flex size-5 items-center justify-center rounded-[0.4rem] border border-surface-border bg-white text-white transition",
          "data-[checked]:border-brand-600 data-[checked]:bg-brand-500",
          "focus-visible:mui-focus-ring",
          resolvedClassName
        )}
        {...props}
      >
        <Checkbox.Indicator className="text-xs font-black">✓</Checkbox.Indicator>
      </Checkbox.Root>
      <span className="text-sm text-ink-950">{label}</span>
    </label>
  );
}
