import { useMemo, useState } from "react";

import { componentRegistrySeed, muiInspiredTheme } from "@mattduggan/base-ui-theme";
import {
  SurfaceCard,
  ThemedButton,
  ThemedCheckbox,
  ThemedPopover,
  ThemedSwitch
} from "@mattduggan/base-ui-components";

import { BenchmarkPanel } from "./components/benchmark";
import { RawSamples } from "./components/raw-samples";
import { sampleSpec } from "./data/sample-spec";
import { catalogSummary } from "./registry/catalog";
import { RegistryPreview } from "./registry/registry";

const navItems = [
  { id: "overview", label: "Overview" },
  { id: "components", label: "Glossary" },
  { id: "performance", label: "Performance" },
  { id: "registry", label: "json-render" }
] as const;

export function App() {
  const [denseMode, setDenseMode] = useState(false);
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [favoriteChecked, setFavoriteChecked] = useState(true);

  const catalogJson = useMemo(
    () => JSON.stringify(catalogSummary, null, 2),
    []
  );

  return (
    <div className="mui-shell">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="mui-surface relative overflow-hidden rounded-[2rem] px-6 py-8 sm:px-10">
          <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-brand-200/40 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-32 w-32 rounded-full bg-violet-300/30 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[1.4fr_0.8fr] lg:items-end">
            <div className="space-y-5">
              <p className="mui-kicker">Base UI x Tailwind x MUI v9</p>
              <div className="space-y-3">
                <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-ink-950 sm:text-5xl">
                  Material-inspired theming on top of Base UI primitives, with a path to
                  registry-driven composition.
                </h1>
                <p className="max-w-2xl text-base leading-7 text-ink-700">
                  This lab uses Tailwind CSS v4 as the styling engine, translates a subset of the
                  latest MUI theme ideas into CSS variables and tokens, and keeps Base UI as the
                  accessibility-focused primitive layer.
                </p>
              </div>
              <nav className="flex flex-wrap gap-3">
                {navItems.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="mui-pill border border-surface-border bg-white px-4 py-2 text-sm font-medium text-ink-950 shadow-[var(--shadow-soft)]"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="grid gap-4 rounded-[var(--radius-lg)] border border-white/70 bg-white/75 p-5 backdrop-blur">
              <div>
                <p className="text-sm font-semibold text-ink-950">Theme snapshot</p>
                <p className="mt-1 text-sm leading-6 text-ink-700">
                  Primary {muiInspiredTheme.palette.primary.main}, radius{" "}
                  {muiInspiredTheme.shape.radius.md}, font {muiInspiredTheme.typography.fontFamily}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <span className="mui-pill bg-brand-500 px-4 py-2 text-sm font-semibold text-white">
                  Primary
                </span>
                <span className="mui-pill bg-violet-500 px-4 py-2 text-sm font-semibold text-white">
                  Secondary
                </span>
                <span className="mui-pill border border-surface-border bg-white px-4 py-2 text-sm font-semibold text-ink-950">
                  Surface
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="mt-8 space-y-8">
          <SurfaceCard
            eyebrow="overview"
            title="Exploration goals"
            description="The workspace is set up to let us iterate on the Tailwind theme, compare baseline rendering, and test a small registry for catalog-driven UI generation."
            aside={<ThemedButton>Open lab notes</ThemedButton>}
          >
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-[var(--radius-md)] bg-surface-subtle p-4">
                <p className="text-sm font-semibold text-ink-950">Theme package</p>
                <p className="mt-2 text-sm leading-6 text-ink-700">
                  Tokens, CSS variables, and Material-like shape, color, and elevation decisions.
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] bg-surface-subtle p-4">
                <p className="text-sm font-semibold text-ink-950">Component wrappers</p>
                <p className="mt-2 text-sm leading-6 text-ink-700">
                  Tailwind-based wrappers over Base UI primitives, preserving accessibility and
                  state semantics.
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] bg-surface-subtle p-4">
                <p className="text-sm font-semibold text-ink-950">Registry prototype</p>
                <p className="mt-2 text-sm leading-6 text-ink-700">
                  A typed `json-render` catalog for testing component vocabularies and generated UI
                  specs.
                </p>
              </div>
            </div>
          </SurfaceCard>

          <section id="components" className="grid gap-8">
            <SurfaceCard
              eyebrow="glossary"
              title="Themed component gallery"
              description="A small but visible set of themed components to anchor the design language before expanding into larger patterns."
            >
              <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="grid gap-6">
                  <div className="flex flex-wrap gap-3">
                    <ThemedButton>Primary action</ThemedButton>
                    <ThemedButton tone="secondary">Secondary action</ThemedButton>
                    <ThemedButton tone="neutral">Neutral action</ThemedButton>
                  </div>
                  <div className="flex flex-wrap gap-6">
                    <ThemedCheckbox
                      checked={favoriteChecked}
                      onCheckedChange={(checked: boolean) => setFavoriteChecked(checked)}
                      label="Favorite this exploration"
                    />
                    <ThemedSwitch
                      checked={alertsEnabled}
                      onCheckedChange={setAlertsEnabled}
                      label="Enable benchmark alerts"
                    />
                    <ThemedSwitch
                      checked={denseMode}
                      onCheckedChange={setDenseMode}
                      label="Dense spacing mode"
                    />
                  </div>
                  <ThemedPopover
                    title="Popover pattern"
                    description="Base UI handles the interaction model while Tailwind classes apply the material-inspired surface and spacing."
                    triggerLabel="Inspect popover"
                  >
                    Registry seed: {componentRegistrySeed.join(", ")}
                  </ThemedPopover>
                </div>
                <RawSamples />
              </div>
            </SurfaceCard>
          </section>

          <section id="performance">
            <SurfaceCard
              eyebrow="performance"
              title="Render comparison"
              description="A small benchmark that helps compare the added styling layer against plain Base UI primitives while the visual system evolves."
            >
              <BenchmarkPanel />
            </SurfaceCard>
          </section>

          <section id="registry" className="grid gap-8 lg:grid-cols-[1fr_0.9fr]">
            <SurfaceCard
              eyebrow="registry"
              title="json-render preview"
              description="The sample spec below renders a themed card through a typed catalog and registry so we can explore registry-first distribution or AI-generated composition later."
            >
              <RegistryPreview tree={sampleSpec} />
            </SurfaceCard>

            <SurfaceCard
              eyebrow="catalog"
              title="Catalog definition"
              description="This is the current component vocabulary exposed to `json-render`. Keeping the vocabulary tight makes later expansion safer."
            >
              <pre className="overflow-auto rounded-[var(--radius-md)] bg-slate-950 p-4 text-xs leading-6 text-slate-100">
                <code>{catalogJson}</code>
              </pre>
            </SurfaceCard>
          </section>
        </main>
      </div>
    </div>
  );
}
