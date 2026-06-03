# apps/showcase — Next.js 16 App Router

## Rendering Model (`cacheComponents: true`)

This app uses Next.js 16 Cache Components (PPR by default). The old `export const dynamic` is NOT used.

| Mode | Directive | Route segment |
|---|---|---|
| **Cached** | `'use cache'` on component/page | `/matrix/[lib]/[styling]/cached` |
| **Streaming** | `<Suspense>` without `use cache` | `/matrix/[lib]/[styling]/streaming` |
| **Client** | `"use client"` at file top | `/matrix/[lib]/[styling]/client` |

Do NOT write `export const dynamic = "force-static"` or `"force-dynamic"` — removed in this model.

## Path Alias

Use `#/` for all internal imports (configured in `package.json` → `imports` and `tsconfig.json` → `paths`):

```typescript
import { Nav } from "#/components/nav/nav.tsx"
import { LIBRARIES } from "@mattduggan/comparison-data"
```

Do NOT use `@/` or `../../..` chains.

## Route Structure

```
app/
  layout.tsx              Root layout — Nav + globals.css only. NO library imports here.
  page.tsx                Landing page (RSC, auto-cached)
  matrix/
    page.tsx              Pairing grid (8×6 matrix)
    _baseline/page.tsx    Shell-only baseline route (no library, no styling)
    [library]/[styling]/
      page.tsx            Redirects → /cached
      cached/page.tsx     'use cache' on demo component
      streaming/page.tsx  <Suspense> wrapper, no cache
      client/page.tsx     "use client" demo component
  patterns/
    [pattern]/[library]/[styling]/
      cached/page.tsx
      streaming/page.tsx
      client/page.tsx
  compare/
    performance/page.tsx
    rendering/page.tsx
    design-systems/page.tsx
    components/page.tsx
  design-systems/
    page.tsx
    [slug]/
      page.tsx
      guidelines/page.tsx
  playground/page.tsx
  schema/[library]/[styling]/page.tsx
  claude/page.tsx
  api/chat/route.ts
```

## Library Demo Convention

Each library implementation lives at:
```
components/library-demos/[library]/with-[styling].tsx
```

All 10 components must be exported from one file per pairing:
- `ThemedButton`, `ThemedInput`, `ThemedCheckbox`, `ThemedRadio`, `ThemedSwitch`
- `ThemedSelect`, `ThemedDialog`, `ThemedPopover`, `ThemedTabs`, `ThemedCard`

Import via `next/dynamic` in combination pages for chunk isolation:
```typescript
const Demo = dynamic(() => import("#/components/library-demos/base-ui/with-tailwind.tsx"))
```

## Import Discipline (critical for accurate metrics)

- `app/layout.tsx` must import ZERO component library code
- Each `/matrix/.../page.tsx` imports ONLY its own `with-[styling].tsx`
- Never import from another library's demo file

## Adding a New Library+Styling Pairing

1. Create `components/library-demos/[library]/with-[styling].tsx`
2. Write `packages/registries/adapters/[library]-[styling].adapter.ts`
3. Run registry generator: `pnpm --filter=@mattduggan/schema run generate`
4. Add combination pages under `app/matrix/[library]/[styling]/`
5. Update `packages/comparison-data/src/pairings.ts` with the new pairing entry
6. Run `scripts/measure-bundles.ts` after build to populate perf data

## Design Token Conventions

CSS custom properties from `dist/themes/[slug]/vars.css` are the bridge between design systems and component implementations. All components use `var(--color-primary)`, `var(--color-surface)`, etc. — never hardcoded colors.

The `?theme=` URL param switches the active design system at runtime (client-side CSS var swap on `:root`).
