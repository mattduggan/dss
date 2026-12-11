# Design System Schema (working name)

One schema defines your design system — tokens, components, and the rules for using them — and every consumer (code, docs, AI agents, eventually Figma) is compiled from it and validated against it.

> Early development. The schema, a Material Design 3 example, a theme generator, and a Next.js showcase exist today; the CLI, validator, and MCP server are planned.

## What's here

- `packages/schema` — DSS TypeScript types, Zod validator, docs generator
- `packages/comparison-data` — DSS source files (`material-3.dss.json`), theme generator (DSS → CSS variables / Tailwind v4 / tokens JSON), library and styling metadata
- `apps/showcase` — Next.js 16 app: design-system pages and guidelines, Base UI reference components themed from the DSS, per-component bundle metrics

## Quick start

```bash
nvm use
corepack enable
pnpm install
pnpm dev --filter=@mattduggan/showcase
```

```bash
pnpm typecheck && pnpm test && pnpm build
```

## Toolchain

Node 26.15.0 · pnpm 12.29.0 · TypeScript 6.0.2 · React 19.2.5 · Next.js 16 · Tailwind CSS 4.2.2 · Base UI 1.4.0
