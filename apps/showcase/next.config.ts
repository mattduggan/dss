import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // As of Next.js 16, Turbopack is the default bundler for both dev and build.
  // To opt back to Webpack: next dev --webpack / next build --webpack
  // No SplitChunksPlugin: every next/dynamic() call is a guaranteed chunk boundary.
  //
  // Enable the Next.js 16 Cache Components model (Partial Prerendering by default).
  // This replaces export const dynamic = "force-static" | "force-dynamic" with:
  //   - 'use cache' directive  →  prerendered / cached (replaces force-static)
  //   - <Suspense> (no cache)  →  streamed per request (replaces force-dynamic)
  //   - "use client"           →  client hydration (unchanged)
  // See: node_modules/next/dist/docs/01-app/getting-started/08-caching.md
  cacheComponents: true,
}

export default nextConfig
