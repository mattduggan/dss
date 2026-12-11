---
name: nextjs-16
description: Next.js 16 rendering and bundler rules for apps/showcase — cacheComponents/PPR modes, Turbopack constraints, and the docs-first requirement. Use before writing or editing any Next.js config, route, page, layout, or API call, and before measuring bundle sizes.
---

# Next.js 16 in this repo

## Read the local docs first

**Before writing any Next.js config, route, or API call**, read `node_modules/next/dist/docs/` in `apps/showcase`. Training data for Next.js 16 is unreliable; the installed docs are the source of truth. This is not optional for API surface you have not verified this session.

## `cacheComponents: true` is enabled

This activates the Next.js 16 PPR model. Rendering mode is **per component, not per route**.

| Mode | How | Notes |
|---|---|---|
| Cached (prerendered) | `'use cache'` directive on the async component or page | |
| Streaming (per-request) | `<Suspense>` around an async component with no `use cache` | |
| Client (hydrated) | `"use client"` at top of file | Only for browser APIs or interactivity |

Route segments default to RSC.

**Do NOT use `export const dynamic = "force-static" | "force-dynamic"`** — the route-segment config is removed when `cacheComponents: true`.

`next/dynamic` here is for **import isolation** — lazy-loading library-demo imports so they land in separate chunks for clean delta measurement. It is not a way to change rendering mode.

## Turbopack is the default bundler

Turbopack runs for both `next dev` and `next build` as of Next.js 16. Opt back to webpack with `next dev --webpack` / `next build --webpack`.

Two consequences:

- **`@next/bundle-analyzer` is webpack-only — do not use it.** Bundle metrics come from the per-route `page_client-reference-manifest.js` files under `.next/server/app/` plus `zlib.gzip()` file sizes. See `apps/showcase/scripts/measure-bundles.ts`.
- **No SplitChunksPlugin.** Every `next/dynamic()` call is a guaranteed chunk boundary; chunk-merging heuristics do not apply.

## Measuring bundles

```bash
pnpm build --filter=showcase
node apps/showcase/scripts/measure-bundles.ts
```

Accurate deltas depend on the import discipline documented in `apps/showcase/CLAUDE.md` — the root layout must import zero component-library code, and each combination page must import only its own demo file.
