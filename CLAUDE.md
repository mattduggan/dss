# Design System Schema (DSS) — working name

## What This Project Is

An open-core toolchain where one **Design System Schema** (`.dss.json`, a superset of the DTCG 2025.10 tokens format) defines a design system's tokens, components, and rules. Everything else — CSS/Tailwind themes, docs, AI skills, an MCP server, validators — is compiled from it or checked against it.

**Start of session:** if `ROADMAP.md` exists at the repo root (local-only, untracked), read it first. It holds the vision, milestones (M0–M5), decisions, and current status.

## Current State (what actually exists)

```
apps/
  showcase/          Next.js 16 App Router app (cacheComponents) — design-system pages,
                     Base UI reference components, per-component bundle metrics
packages/
  schema/            @mattduggan/schema — DSS TypeScript types, Zod validator, docs generator
  comparison-data/   @mattduggan/comparison-data — DSS source files, theme generator
                     (DSS → CSS vars / Tailwind / tokens.json), library/styling/pairing metadata
```

Not yet built (planned, see ROADMAP.md): `packages/spec` (JSON Schema, M1), `packages/cli` (M2), `packages/validator` (M3), `packages/mcp` (M4). There is no registries package and no MCP generator yet.

The pre-DSS Vite lab app and `theme`/`components` packages were removed; they are archived at git tag `archive/lab-v0`.

## Key Conventions

### Path alias `#`

Inside `apps/showcase`, internal imports use `#/` (configured in `package.json` `imports` and `tsconfig.json` `paths`):

```typescript
import { ThemedButton } from "#/components/library-demos/base-ui/with-tailwind/button.tsx"
```

Do NOT use `@/` or `../../..` chains. Packages are consumed by name (`@mattduggan/schema`, `@mattduggan/comparison-data`).

### DSS source of truth

- Design system files live in `packages/comparison-data/src/design-systems/*.dss.json` (currently only `material-3`).
- Themes flow: `.dss.json` → `assertValidDss` (schema) → `generateVarsCss` (comparison-data) → injected at runtime by `apps/showcase/components/dss-theme-style.tsx`. `pnpm --filter=@mattduggan/comparison-data build:themes` writes static outputs to `dist/themes/[slug]/`.

### Next.js 16

Rendering modes (`cacheComponents`/PPR), Turbopack constraints, and the docs-first rule are in the `nextjs-16` skill. Showcase routes and import discipline are in `apps/showcase/CLAUDE.md`.

## Common Commands

```bash
pnpm dev --filter=@mattduggan/showcase     # Next.js showcase
pnpm build                                 # all packages
pnpm typecheck
pnpm lint                                  # currently tsc --noEmit
pnpm test                                  # Vitest (schema, comparison-data)
pnpm --filter=@mattduggan/showcase measure:bundles   # after a production build
```

## Toolchain

| Tool | Version |
|---|---|
| Node.js | 26.15.0 (`.nvmrc`) |
| pnpm | 12.29.0 |
| TypeScript | 6.0.2 |
| React | 19.2.5 |
| Next.js | 16 |
| Tailwind CSS | 4.2.2 |
| Base UI | 1.4.0 |
| Turbo | 2.9.6 |

## Workflow

- Branches: `sprint/M<n>-<slug>` per milestone; PR to `main` when the milestone's exit criteria are met.
- CI (`.github/workflows/ci.yml`): typecheck + build on every push; unit tests (+ placeholder Playwright step) on PRs to `main`.
- Code navigation: TypeScript LSP plugin (`typescript-lsp`).
