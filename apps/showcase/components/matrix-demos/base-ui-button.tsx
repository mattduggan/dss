/**
 * Base UI Button demo — import-isolated client component.
 * Imports only from with-tailwind/button.tsx (no Card/Chip/FAB in this chunk).
 */
"use client"

import { ThemedButton } from "#/components/library-demos/base-ui/with-tailwind/button.tsx"

export default function BaseUiButtonDemo() {
  return (
    <div className="space-y-6">
      <div>
        <p className="mb-3 text-xs font-medium text-on-surface-variant uppercase tracking-wide">
          5 variants
        </p>
        <div className="flex flex-wrap gap-3 items-center">
          <ThemedButton variant="filled"   label="Filled" />
          <ThemedButton variant="tonal"    label="Tonal" />
          <ThemedButton variant="outlined" label="Outlined" />
          <ThemedButton variant="text"     label="Text" />
          <ThemedButton variant="elevated" label="Elevated" />
        </div>
      </div>

      <div>
        <p className="mb-3 text-xs font-medium text-on-surface-variant uppercase tracking-wide">
          Disabled state
        </p>
        <div className="flex flex-wrap gap-3 items-center">
          <ThemedButton variant="filled"   label="Filled"   disabled />
          <ThemedButton variant="tonal"    label="Tonal"    disabled />
          <ThemedButton variant="outlined" label="Outlined" disabled />
        </div>
      </div>

      <div>
        <p className="mb-3 text-xs font-medium text-on-surface-variant uppercase tracking-wide">
          With leading icon
        </p>
        <div className="flex flex-wrap gap-3 items-center">
          <ThemedButton variant="filled">✎ Edit</ThemedButton>
          <ThemedButton variant="tonal">+ Add item</ThemedButton>
          <ThemedButton variant="outlined">↑ Share</ThemedButton>
          <ThemedButton variant="text">🗑 Delete</ThemedButton>
        </div>
      </div>
    </div>
  )
}
