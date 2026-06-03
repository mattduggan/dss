import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Turbopack is used in dev via --turbopack flag on the dev script.
  // Standard webpack build is used for production (next build).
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
