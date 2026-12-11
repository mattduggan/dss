# apps/showcase — Next.js 16 App Router

## Rendering Model (`cacheComponents: true`)

Next.js 16 Cache Components (PPR by default). Do NOT write `export const dynamic = "force-static" | "force-dynamic"`.

| Mode | How |
|---|---|
| Cached | `'use cache'` on the component/page |
| Streaming | `<Suspense>` around an async component, no `use cache` |
| Client | `"use client"` at file top |

## Routes (as built)

```
app/
  layout.tsx                          Nav + globals.css + <DssThemeStyle slug="material-3">. NO component-library imports.
  page.tsx                            Landing page
  design-systems/page.tsx             Design system index
  design-systems/[slug]/page.tsx      Tokens + component gallery (utility ↔ modular toggle, metrics)
  design-systems/[slug]/guidelines/   Patterns, anti-patterns, decision rules
  matrix/baseline/page.tsx            Measurement reference — must import zero library code
  matrix/base-ui/tailwind/cached/     Isolated Base UI Button, cached mode
```

## Components

```
components/
  library-demos/base-ui/with-tailwind/          Base UI + Tailwind utilities, one file per component
  library-demos/base-ui/with-tailwind-modules/  Same components via CSS Modules + Tailwind @apply/@reference
  library-demos/base-ui/with-tailwind.tsx       Re-export barrel (prefer per-component imports)
  design-system-gallery/                        Lazy per-section chunks (*-section.tsx / *-section.modular.tsx)
  component-metrics.tsx                         Profiler + resource timing + build-time delta panel
  dss-theme-style.tsx                           Injects DSS CSS variables via <style precedence>
lib/
  turbopack-chunks.ts                           Resolves real chunk URLs vs. Turbopack chunk-list bootstraps
  bundle-metrics.generated.json                 Output of scripts/measure-bundles.ts
```

## Import Discipline (required for accurate metrics)

- `app/layout.tsx` imports zero component-library code.
- `matrix/baseline` imports zero component-library code.
- Each measured route/section imports only the component file it measures (per-component paths, not the barrel).

## Path Alias

Use `#/` for internal imports; packages by name:

```typescript
import { ThemedButton } from "#/components/library-demos/base-ui/with-tailwind/button.tsx"
import { LIBRARIES } from "@mattduggan/comparison-data"
```

## Design Tokens

`DssThemeStyle` emits `--palette-*`, `--shape-*`, `--layout-*` etc. from the DSS; the `@theme` bridge in `app/globals.css` maps them to Tailwind utilities (`bg-primary` → `--color-primary` → `--palette-primary`). Components use tokens only — never hardcoded colors. Dark mode: `data-theme="dark"` on `<html>`.

## Metrics

Build-time deltas come from `pnpm build` then `pnpm measure:bundles` (writes `lib/bundle-metrics.generated.json`). Values shown in pages are still hand-copied from that output — automating this is Lab-milestone work.
