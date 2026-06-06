/**
 * DesignSystemGallery — Server component that renders a grid of Base UI
 * components styled with the active design system's tokens.
 *
 * All colours, radii, and shadows come from CSS custom properties (--palette-*)
 * injected by <DssThemeStyle> in the root layout. No hard-coded values here.
 */

"use client"

import {
  ThemedButton,
  ThemedCard,
  CardBody,
  CardTitle,
  CardSubtitle,
  CardActions,
  ThemedChip,
  ThemedTextField,
  ThemedFab,
} from "#/components/library-demos/base-ui/with-tailwind.tsx"

export function DesignSystemGallery() {
  return (
    <div className="space-y-12">

      {/* ── Buttons ─────────────────────────────────────────────────────── */}
      <section>
        <h3 className="mb-1 text-sm font-semibold uppercase tracking-wide text-on-surface-variant">
          Button
        </h3>
        <p className="mb-4 text-xs text-on-surface-variant">
          Five M3 variants — filled for primary CTA, tonal for secondary, outlined/text for low emphasis, elevated for surfaces.
        </p>
        <div className="flex flex-wrap gap-3 items-center">
          <ThemedButton variant="filled" label="Filled" />
          <ThemedButton variant="tonal" label="Tonal" />
          <ThemedButton variant="outlined" label="Outlined" />
          <ThemedButton variant="text" label="Text" />
          <ThemedButton variant="elevated" label="Elevated" />
          <ThemedButton variant="filled" label="Disabled" disabled />
        </div>
      </section>

      {/* ── Cards ───────────────────────────────────────────────────────── */}
      <section>
        <h3 className="mb-1 text-sm font-semibold uppercase tracking-wide text-on-surface-variant">
          Card
        </h3>
        <p className="mb-4 text-xs text-on-surface-variant">
          Elevated uses level-2 shadow, filled uses the highest surface container, outlined uses a border.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          {(["elevated", "filled", "outlined"] as const).map((variant) => (
            <ThemedCard key={variant} variant={variant}>
              <CardBody>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                  {variant}
                </p>
                <CardTitle>Material You</CardTitle>
                <CardSubtitle>Dynamic color, expressive shapes.</CardSubtitle>
              </CardBody>
              <CardActions>
                <ThemedButton variant="text" label="Learn more" />
                <ThemedButton variant="filled" label="Get started" />
              </CardActions>
            </ThemedCard>
          ))}
        </div>
      </section>

      {/* ── Chips ───────────────────────────────────────────────────────── */}
      <section>
        <h3 className="mb-1 text-sm font-semibold uppercase tracking-wide text-on-surface-variant">
          Chip
        </h3>
        <p className="mb-4 text-xs text-on-surface-variant">
          Assist for related actions, filter for multi-select (selected state shown), input for tags.
        </p>
        <div className="flex flex-wrap gap-2">
          <ThemedChip variant="assist" label="Add to calendar" />
          <ThemedChip variant="filter" label="Design" selected />
          <ThemedChip variant="filter" label="Engineering" />
          <ThemedChip variant="filter" label="Product" />
          <ThemedChip variant="input" label="material-3" />
        </div>
      </section>

      {/* ── Text Fields ─────────────────────────────────────────────────── */}
      <section>
        <h3 className="mb-1 text-sm font-semibold uppercase tracking-wide text-on-surface-variant">
          Text Field
        </h3>
        <p className="mb-4 text-xs text-on-surface-variant">
          Outlined variant. Required label, optional supporting text, and error state.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          <ThemedTextField
            label="Email address"
            placeholder="you@example.com"
            supportingText="We'll never share your email."
          />
          <ThemedTextField
            label="Password"
            placeholder="Min 8 characters"
            error
            errorText="Password must be at least 8 characters."
          />
          <ThemedTextField
            label="Disabled field"
            placeholder="Cannot edit"
            disabled
            supportingText="This field is read-only."
          />
        </div>
      </section>

      {/* ── FAB ─────────────────────────────────────────────────────────── */}
      <section>
        <h3 className="mb-1 text-sm font-semibold uppercase tracking-wide text-on-surface-variant">
          FAB
        </h3>
        <p className="mb-4 text-xs text-on-surface-variant">
          Floating Action Button — one per screen max. Primary, secondary, tertiary, surface container variants.
        </p>
        <div className="flex flex-wrap gap-4 items-end">
          <ThemedFab
            size="small"
            variant="primary"
            icon="✎"
            aria-label="Edit"
          />
          <ThemedFab
            size="regular"
            variant="primary"
            icon="✎"
            aria-label="Edit"
          />
          <ThemedFab
            size="regular"
            variant="secondary"
            icon="+"
            aria-label="Add"
          />
          <ThemedFab
            size="regular"
            variant="tertiary"
            icon="↑"
            aria-label="Share"
          />
          <ThemedFab
            variant="primary"
            icon="✎"
            label="Compose"
          />
        </div>
      </section>

      {/* ── Color palette swatch ────────────────────────────────────────── */}
      <section>
        <h3 className="mb-1 text-sm font-semibold uppercase tracking-wide text-on-surface-variant">
          Active palette
        </h3>
        <p className="mb-4 text-xs text-on-surface-variant">
          Semantic roles from the active design system. Each pair shows background + on-color.
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {[
            { bg: "bg-primary", text: "text-on-primary", label: "primary" },
            { bg: "bg-primary-container", text: "text-on-primary-container", label: "primary-container" },
            { bg: "bg-secondary", text: "text-on-secondary", label: "secondary" },
            { bg: "bg-secondary-container", text: "text-on-secondary-container", label: "secondary-container" },
            { bg: "bg-tertiary", text: "text-on-tertiary", label: "tertiary" },
            { bg: "bg-tertiary-container", text: "text-on-tertiary-container", label: "tertiary-container" },
            { bg: "bg-error", text: "text-on-error", label: "error" },
            { bg: "bg-surface", text: "text-on-surface", label: "surface" },
            { bg: "bg-surface-container", text: "text-on-surface", label: "surface-container" },
            { bg: "bg-surface-container-highest", text: "text-on-surface", label: "surface-container-highest" },
            { bg: "bg-inverse-surface", text: "text-inverse-on-surface", label: "inverse-surface" },
            { bg: "bg-outline", text: "text-surface", label: "outline" },
          ].map(({ bg, text, label }) => (
            <div
              key={label}
              className={`rounded-lg p-3 ${bg} ${text} text-xs font-medium`}
            >
              {label}
            </div>
          ))}
        </div>
      </section>

    </div>
  )
}
