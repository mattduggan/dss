# Design Systems Comparison Platform (dss)

## What This Project Is

A Next.js 16 monorepo that compares 8 React component libraries × 6 styling solutions × 9 design systems × 3 rendering modes. The **Design System Schema (DSS)** is the source of truth — it drives CSS theme generation (Style Dictionary), json-render component registries, Claude MCP tool definitions, and documentation from a single `.dss.json` file per design system.

---

## Monorepo Structure

```
apps/
  lab/           Existing Vite benchmark app (Base UI + Tailwind, MUI-inspired theme)
  showcase/      NEW: Next.js 16 App Router showcase (Sprint S1+)
packages/
  theme/         Existing design tokens (Material-inspired CSS vars) — used by apps/lab
  components/    Existing Base UI + Tailwind wrappers — reused in showcase
  schema/        NEW: DSS TypeScript types, Zod validator, generators (Sprint S2+)
  registries/    NEW: json-render registries (adapters/ hand-written, generated/ auto-generated)
  comparison-data/ NEW: library metadata, perf benchmarks, DSS source files
tools/
  figma-plugin/  NEW (optional): Figma Plugin for DSS → Figma component sets
```

---

## Key Conventions

### Path Alias: `#`

All imports within `apps/showcase` and each package use `#` as the self-referencing alias:

```typescript
import { ThemedButton } from "#/components/library-demos/base-ui/with-tailwind"
```

Configured in each package's `package.json` (`imports` field) and `tsconfig.json` (`paths`). Do NOT use `@/` or relative `../../../` chains.

### Next.js 16

Rendering modes (`cacheComponents`/PPR), Turbopack constraints, and the docs-first rule are in the `nextjs-16` skill. Showcase route structure and import discipline are in `apps/showcase/CLAUDE.md`, which loads when you touch that app.

### DSS Source of Truth

- Design system tokens and component definitions live in `packages/comparison-data/src/design-systems/*.dss.json`
- Generators run at build time: `packages/schema/generators/{registry,mcp-tools,docs}.ts`
- `packages/registries/adapters/*.adapter.ts` files are the ONLY hand-written registry code; everything in `packages/registries/generated/` is auto-generated — do not edit those files directly

---

## Common Commands

```bash
# Development (run from repo root)
pnpm dev --filter=lab          # existing Vite lab app
pnpm dev --filter=showcase      # Next.js showcase (Sprint S1+)

# Build
pnpm build                      # all packages in dependency order
pnpm build --filter=showcase    # showcase only

# Type check
pnpm typecheck

# Lint
pnpm lint

# Tests (Sprint S2+)
pnpm test                       # all Vitest unit tests
pnpm --filter=showcase exec playwright test   # E2E tests

# Bundle analysis (Sprint S5+)
node apps/showcase/scripts/measure-bundles.ts
```

---

## Toolchain Versions

| Tool | Version |
|---|---|
| Node.js | 26.15.0 (from `.nvmrc`) |
| pnpm | 12.29.0 |
| TypeScript | 6.0.2 |
| React | 19.2.5 |
| Tailwind CSS | 4.2.2 |
| Base UI | 1.4.0 |
| Turbo | 2.9.6 |
| Next.js | 16 (showcase only, Sprint S1+) |

---

## CI/CD

- `.github/workflows/ci.yml` — fast (typecheck + build) on every push; full (+ tests + Playwright E2E) on PRs to main
- `vercel.json` — configures Vercel to build `apps/showcase` via Turbo filter
- Branch strategy: `sprint/S0-tooling`, `sprint/S1-foundation`, etc. — PR to `main` when sprint complete
