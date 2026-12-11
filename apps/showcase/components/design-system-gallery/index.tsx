"use client"

/**
 * DesignSystemGallery — orchestrator.
 *
 * Chunk architecture:
 *   orchestrator chunk (this file, eager):
 *     ComponentMetrics, section labels/descriptions, build metrics, chunkUrl state
 *
 *   lazy section chunks (one each, loaded on demand):
 *     button-section          → inline-utility ThemedButton (+ @base-ui/react/button)
 *     button-section.modular  → CSS-Module ThemedButton (+ @base-ui/react/button)
 *     card-section            → ThemedCard sub-components (pure HTML) + ThemedButton
 *     chip-section            → ThemedChip (native <button>)
 *     text-field-sec          → ThemedTextField (native <input>)
 *     fab-section             → @base-ui/react/button + ThemedFab + cx
 *     color-section           → palette swatches only
 *
 * Sections with a modular variant get a "utility ↔ modular" toggle (see
 * ComparedSection): switching swaps the lazy chunk live so the runtime chunk
 * badge (JS) and build-time CSS Δ both change, and a CSS-strategy note shows
 * both framings — per-component attributability vs atomic-vs-duplicated total.
 *
 * ComponentMetrics is an eager import — it is NOT bundled into any lazy section
 * chunk, so section sizes reflect only the component code being measured.
 */

import { useState, type ComponentType } from "react"
import dynamic from "next/dynamic"
import { ComponentMetrics, type BuildTimeMetrics } from "#/components/component-metrics.tsx"

// ─── Lazy section imports ─────────────────────────────────────────────────────
// One chunk per section. ssr: false so document.currentScript.src is available
// at module evaluation time inside each section file.

interface SectionProps {
  onChunkUrls?: (urls: string[]) => void
}
type SectionComponent = ComponentType<SectionProps>

const ButtonSection           = dynamic(() => import("./button-section.tsx"),             { ssr: false, loading: () => <SectionSkeleton rows={1} /> })
const ButtonSectionModular    = dynamic(() => import("./button-section.modular.tsx"),     { ssr: false, loading: () => <SectionSkeleton rows={1} /> })
const CardSection             = dynamic(() => import("./card-section.tsx"),               { ssr: false, loading: () => <SectionSkeleton rows={3} /> })
const CardSectionModular      = dynamic(() => import("./card-section.modular.tsx"),       { ssr: false, loading: () => <SectionSkeleton rows={3} /> })
const ChipSection             = dynamic(() => import("./chip-section.tsx"),               { ssr: false, loading: () => <SectionSkeleton rows={1} /> })
const ChipSectionModular      = dynamic(() => import("./chip-section.modular.tsx"),       { ssr: false, loading: () => <SectionSkeleton rows={1} /> })
const TextFieldSection        = dynamic(() => import("./text-field-section.tsx"),         { ssr: false, loading: () => <SectionSkeleton rows={3} /> })
const TextFieldSectionModular = dynamic(() => import("./text-field-section.modular.tsx"), { ssr: false, loading: () => <SectionSkeleton rows={3} /> })
const FabSection              = dynamic(() => import("./fab-section.tsx"),                { ssr: false, loading: () => <SectionSkeleton rows={1} /> })
const FabSectionModular       = dynamic(() => import("./fab-section.modular.tsx"),        { ssr: false, loading: () => <SectionSkeleton rows={1} /> })
const ColorSection            = dynamic(() => import("./color-section.tsx"),              { ssr: false, loading: () => <div className="h-32 animate-pulse rounded-lg bg-surface-container" /> })

// ─── Build-time metrics ───────────────────────────────────────────────────────
// JS Δ source: pnpm build && pnpm --filter=@mattduggan/showcase measure:bundles.
// Modular CSS Δ = gzip of each component's compiled CSS-Module chunk from the
// production build (.next/static/chunks/*.css). Each module gets its OWN isolated
// chunk — the card section uses the utility button so button/card CSS don't get
// co-located — so every number is cleanly attributable per component (unlike
// utility classes, which dedupe into the shared global sheet → 0 B Δ).

const BUTTON_METRICS_UTILITY: BuildTimeMetrics = {
  jsDeltaBytes: 5_898,
  cssDeltaBytes: 0, // styles live in the shared global utility sheet (counted in baseline)
  deltaChunkCount: 1,
  jsTotalBytes: 5_898,
  measuredAt: "2026-06-25T20:41:00.000Z",
}
const BUTTON_METRICS_MODULAR: BuildTimeMetrics = {
  jsDeltaBytes: 5_898, // same JS primitive; CSS is extracted to its own file
  cssDeltaBytes: 1_284, // prod button.module.css chunk, gzip
  deltaChunkCount: 1,
  jsTotalBytes: 5_898,
  measuredAt: "2026-06-25T20:41:00.000Z",
}
const CARD_METRICS: BuildTimeMetrics = {
  jsDeltaBytes: 6_144,
  cssDeltaBytes: 0,
  deltaChunkCount: 1,
  jsTotalBytes: 6_144,
  measuredAt: "2026-06-25T20:41:00.000Z",
}
const CARD_METRICS_MODULAR: BuildTimeMetrics = {
  jsDeltaBytes: 6_144,
  cssDeltaBytes: 724, // prod card.module.css chunk, gzip
  deltaChunkCount: 1,
  jsTotalBytes: 6_144,
  measuredAt: "2026-06-25T20:41:00.000Z",
}
const CHIP_METRICS: BuildTimeMetrics = {
  jsDeltaBytes: 3_174,
  cssDeltaBytes: 0,
  deltaChunkCount: 1,
  jsTotalBytes: 3_174,
  measuredAt: "2026-06-25T20:41:00.000Z",
}
const CHIP_METRICS_MODULAR: BuildTimeMetrics = {
  jsDeltaBytes: 3_174,
  cssDeltaBytes: 971, // prod chip.module.css chunk, gzip
  deltaChunkCount: 1,
  jsTotalBytes: 3_174,
  measuredAt: "2026-06-25T20:41:00.000Z",
}
const FIELD_METRICS: BuildTimeMetrics = {
  jsDeltaBytes: 3_277,
  cssDeltaBytes: 0,
  deltaChunkCount: 1,
  jsTotalBytes: 3_277,
  measuredAt: "2026-06-25T20:41:00.000Z",
}
const FIELD_METRICS_MODULAR: BuildTimeMetrics = {
  jsDeltaBytes: 3_277,
  cssDeltaBytes: 980, // prod text-field.module.css chunk, gzip
  deltaChunkCount: 1,
  jsTotalBytes: 3_277,
  measuredAt: "2026-06-25T20:41:00.000Z",
}
const FAB_METRICS: BuildTimeMetrics = {
  jsDeltaBytes: 5_939,
  cssDeltaBytes: 0,
  deltaChunkCount: 1,
  jsTotalBytes: 5_939,
  measuredAt: "2026-06-25T20:41:00.000Z",
}
const FAB_METRICS_MODULAR: BuildTimeMetrics = {
  jsDeltaBytes: 5_939,
  cssDeltaBytes: 1_074, // prod fab.module.css chunk, gzip
  deltaChunkCount: 1,
  jsTotalBytes: 5_939,
  measuredAt: "2026-06-25T20:41:00.000Z",
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SectionSkeleton({ rows = 1 }: { rows?: number }) {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="flex gap-3 mt-4">
        {Array.from({ length: rows > 1 ? rows : 5 }).map((_, i) => (
          <div
            key={i}
            className={
              rows > 1
                ? "h-40 flex-1 rounded-xl bg-surface-container"
                : "h-10 w-24 rounded-full bg-surface-container"
            }
          />
        ))}
      </div>
    </div>
  )
}

// ─── Gallery ──────────────────────────────────────────────────────────────────

export function DesignSystemGallery() {
  return (
    <div className="space-y-12">

      {/* ── Button — utility ↔ modular ────────────────────────────────────── */}
      <ComparedSection
        id="base-ui-button"
        title="Button"
        description={
          "Five M3 variants — filled for primary CTA, tonal for secondary, outlined/text for low " +
          "emphasis, elevated for surfaces. Uses @base-ui/react/button as the interactive primitive."
        }
        utility={{
          label: "Button · @base-ui/react/button · inline utilities",
          Component: ButtonSection,
          metrics: BUTTON_METRICS_UTILITY,
        }}
        modular={{
          label: "Button · @base-ui/react/button · CSS Module (@apply)",
          Component: ButtonSectionModular,
          metrics: BUTTON_METRICS_MODULAR,
        }}
      />

      {/* ── Card ──────────────────────────────────────────────────────────── */}
      <ComparedSection
        id="base-ui-card"
        title="Card"
        description={
          "Elevated uses level-2 shadow, filled uses the highest surface container, outlined uses a " +
          "border. Pure HTML <article> — no @base-ui/react dependency."
        }
        utility={{ label: "Card · pure HTML · inline utilities", Component: CardSection, metrics: CARD_METRICS }}
        modular={{ label: "Card · pure HTML · CSS Module (@apply)", Component: CardSectionModular, metrics: CARD_METRICS_MODULAR }}
      />

      {/* ── Chip ──────────────────────────────────────────────────────────── */}
      <ComparedSection
        id="base-ui-chip"
        title="Chip"
        description={
          "Assist for related actions, filter for multi-select (selected state shown), input for tags. " +
          "Pure HTML native <button> — no @base-ui/react dependency."
        }
        utility={{ label: "Chip · native <button> · inline utilities", Component: ChipSection, metrics: CHIP_METRICS }}
        modular={{ label: "Chip · native <button> · CSS Module (@apply)", Component: ChipSectionModular, metrics: CHIP_METRICS_MODULAR }}
      />

      {/* ── Text Field ────────────────────────────────────────────────────── */}
      <ComparedSection
        id="base-ui-text-field"
        title="Text Field"
        description={
          "Outlined variant. Required label, optional supporting text, and error state. " +
          "Pure HTML native <input> — no @base-ui/react dependency."
        }
        utility={{ label: "Text Field · native <input> · inline utilities", Component: TextFieldSection, metrics: FIELD_METRICS }}
        modular={{ label: "Text Field · native <input> · CSS Module (@apply)", Component: TextFieldSectionModular, metrics: FIELD_METRICS_MODULAR }}
      />

      {/* ── FAB ───────────────────────────────────────────────────────────── */}
      <ComparedSection
        id="base-ui-fab"
        title="FAB"
        description={
          "Floating Action Button — one per screen max. Uses @base-ui/react/button (same primitive " +
          "as Button). Primary, secondary, tertiary, surface container variants."
        }
        utility={{ label: "FAB · @base-ui/react/button · inline utilities", Component: FabSection, metrics: FAB_METRICS }}
        modular={{ label: "FAB · @base-ui/react/button · CSS Module (@apply)", Component: FabSectionModular, metrics: FAB_METRICS_MODULAR }}
      />

      {/* ── Color palette ─────────────────────────────────────────────────── */}
      <section>
        <h3 className="mb-1 text-sm font-semibold uppercase tracking-wide text-on-surface-variant">
          Active palette
        </h3>
        <p className="mb-4 text-xs text-on-surface-variant">
          Semantic roles from the active design system. Each swatch resolves through the CSS
          cascade: <code className="font-mono">bg-primary</code> →{" "}
          <code className="font-mono">var(--color-primary)</code> →{" "}
          <code className="font-mono">var(--palette-primary)</code> → hex.
        </p>
        <ColorSection />
      </section>

    </div>
  )
}

// ─── Section wrapper with optional utility ↔ modular toggle ───────────────────

type StylingVariant = "utility" | "modular"

interface VariantImpl {
  /** Human-readable label shown in ComponentMetrics */
  readonly label: string
  /** Lazy section component for this styling strategy */
  readonly Component: SectionComponent
  /** Build-time metrics for this strategy */
  readonly metrics: BuildTimeMetrics
}

function ComparedSection({
  id,
  title,
  description,
  utility,
  modular,
}: {
  id: string
  title: string
  description: string
  utility: VariantImpl
  modular?: VariantImpl
}) {
  const [variant, setVariant] = useState<StylingVariant>("utility")
  const [chunkUrls, setChunkUrls] = useState<string[]>([])

  const active = variant === "modular" && modular ? modular : utility
  const ActiveComponent = active.Component

  function select(next: StylingVariant) {
    if (next === variant) return
    setChunkUrls([]) // clear stale chunk timing; the new chunk reports fresh URLs
    setVariant(next)
  }

  return (
    <section>
      <div className="mb-1 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-on-surface-variant">
          {title}
        </h3>
        {modular && <VariantToggle variant={variant} onSelect={select} />}
      </div>
      <p className="mb-4 text-xs text-on-surface-variant">{description}</p>

      <ComponentMetrics id={id} label={active.label} buildMetrics={active.metrics} chunkUrls={chunkUrls}>
        {/* key forces a remount on toggle so the new chunk loads + re-reports */}
        <ActiveComponent key={variant} onChunkUrls={setChunkUrls} />
      </ComponentMetrics>

      {modular && (
        <CssStrategyNote
          active={variant}
          utility={utility.metrics}
          modular={modular.metrics}
        />
      )}
    </section>
  )
}

// ─── Variant toggle (segmented control) ───────────────────────────────────────

function VariantToggle({
  variant,
  onSelect,
}: {
  variant: StylingVariant
  onSelect: (v: StylingVariant) => void
}) {
  return (
    <div
      role="group"
      aria-label="Tailwind styling strategy"
      className="inline-flex rounded-full border border-outline-variant bg-surface-container-low p-0.5 text-[11px] font-medium"
    >
      {(["utility", "modular"] as const).map((v) => {
        const selected = v === variant
        return (
          <button
            key={v}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(v)}
            className={
              "rounded-full px-2.5 py-1 transition-colors " +
              (selected
                ? "bg-primary text-on-primary"
                : "text-on-surface-variant hover:text-on-surface")
            }
          >
            {v === "utility" ? "Utility" : "Modular"}
          </button>
        )
      })}
    </div>
  )
}

// ─── CSS-strategy comparison note (both framings, side by side) ────────────────

function fmtBytes(bytes: number): string {
  if (bytes === 0) return "0 B"
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(1)} KB`
}

function CssStrategyNote({
  active,
  utility,
  modular,
}: {
  active: StylingVariant
  utility: BuildTimeMetrics
  modular: BuildTimeMetrics
}) {
  const col = (v: StylingVariant) =>
    active === v ? "text-on-surface font-semibold" : "text-on-surface-variant"

  return (
    <div className="mt-2 rounded-md border border-outline-variant bg-surface-container-lowest p-3 text-xs">
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-on-surface-variant/60">
        Tailwind CSS strategy · same pixels, different cost model
      </p>

      <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-x-4 gap-y-1">
        <span className="text-on-surface-variant/60" />
        <span className={`text-right ${col("utility")}`}>Utility (atomic)</span>
        <span className={`text-right ${col("modular")}`}>Modular (@apply)</span>

        <span className="text-on-surface-variant">CSS Δ above baseline</span>
        <span className={`text-right font-mono ${col("utility")}`}>
          {utility.cssDeltaBytes > 0 ? fmtBytes(utility.cssDeltaBytes) : "0 B · shared"}
        </span>
        <span className={`text-right font-mono ${col("modular")}`}>
          {modular.cssDeltaBytes > 0 ? `${fmtBytes(modular.cssDeltaBytes)} · own file` : "0 B"}
        </span>

        <span className="text-on-surface-variant">Rule output</span>
        <span className={`text-right ${col("utility")}`}>deduped globally</span>
        <span className={`text-right ${col("modular")}`}>duplicated per component</span>

        <span className="text-on-surface-variant">Total CSS at scale</span>
        <span className={`text-right ${col("utility")}`}>smaller (reuse)</span>
        <span className={`text-right ${col("modular")}`}>larger (repetition)</span>
      </div>

      <p className="mt-2 text-[10px] leading-snug text-on-surface-variant/60">
        <strong className="text-on-surface-variant/80">Two ways to read this.</strong>{" "}
        <em>Attributability</em> — modular splits each component&apos;s CSS into its own
        route-code-split file, so its bytes are measurable; utility hides them in the shared
        global sheet (counted in the baseline, hence 0 B Δ).{" "}
        <em>Total size</em> — utility stays smaller as components multiply because atomic classes
        are reused, whereas <code className="font-mono not-italic">@apply</code> repeats the full
        property set in every rule. Neither is &quot;better&quot; — they move the same cost to
        different places.
      </p>
    </div>
  )
}
