import { Switch } from "@base-ui/react/switch";
import type { ComponentPropsWithoutRef, JSX, ReactNode } from "react";

import { cx } from "./utils";

export type ThemedSwitchProps = ComponentPropsWithoutRef<typeof Switch.Root> & {
  readonly label: ReactNode;
};

export function ThemedSwitch({
  className,
  label,
  ...props
}: ThemedSwitchProps): JSX.Element {
  const resolvedClassName = typeof className === "string" ? className : undefined;

  return (
    <label className="inline-flex items-center gap-3 text-sm text-ink-950">
      <Switch.Root
        className={cx(
          "relative inline-flex h-7 w-12 rounded-full border border-surface-border bg-slate-300/60 p-0.5 transition",
          "data-[checked]:border-brand-600 data-[checked]:bg-brand-500",
          "focus-visible:mui-focus-ring",
          resolvedClassName
        )}
        {...props}
      >
        <Switch.Thumb
          className={cx(
            "block size-5 rounded-full bg-white shadow-sm transition duration-150",
            "data-[checked]:translate-x-5"
          )}
        />
      </Switch.Root>
      <span>{label}</span>
    </label>
  );
}
