import { Popover } from "@base-ui/react/popover";
import type { JSX, ReactNode } from "react";

import { ThemedButton } from "./button";

export type ThemedPopoverProps = {
  readonly title: string;
  readonly description: string;
  readonly triggerLabel: string;
  readonly children?: ReactNode;
};

export function ThemedPopover({
  title,
  description,
  triggerLabel,
  children
}: ThemedPopoverProps): JSX.Element {
  return (
    <Popover.Root>
      <Popover.Trigger render={<ThemedButton tone="neutral" />}>
        {triggerLabel}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={12}>
          <Popover.Popup className="w-72 rounded-[var(--radius-md)] border border-surface-border bg-white p-4 shadow-[var(--shadow-float)]">
            <div className="space-y-3">
              <div>
                <p className="text-base font-semibold text-ink-950">{title}</p>
                <p className="mt-1 text-sm leading-6 text-ink-700">{description}</p>
              </div>
              {children ? (
                <div className="rounded-[var(--radius-sm)] bg-surface-subtle p-3 text-sm text-ink-700">
                  {children}
                </div>
              ) : null}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
