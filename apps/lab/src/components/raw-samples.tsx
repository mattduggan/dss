import { Button } from "@base-ui/react/button";
import { Checkbox } from "@base-ui/react/checkbox";
import { Switch } from "@base-ui/react/switch";

export function RawSamples() {
  return (
    <div className="grid gap-4 rounded-[var(--radius-md)] border border-dashed border-surface-border bg-white/70 p-5">
      <p className="text-sm leading-6 text-ink-700">
        Raw Base UI primitives for a baseline comparison. These remain intentionally plain.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <Button className="rounded border border-slate-400 px-4 py-2">
          Raw Button
        </Button>
        <label className="inline-flex items-center gap-2">
          <Checkbox.Root className="size-4 rounded border border-slate-500">
            <Checkbox.Indicator>✓</Checkbox.Indicator>
          </Checkbox.Root>
          Raw checkbox
        </label>
        <label className="inline-flex items-center gap-2">
          <Switch.Root className="inline-flex h-6 w-10 rounded-full border border-slate-400 p-0.5">
            <Switch.Thumb className="size-4 rounded-full bg-slate-500 transition data-[checked]:translate-x-4" />
          </Switch.Root>
          Raw switch
        </label>
      </div>
    </div>
  );
}

