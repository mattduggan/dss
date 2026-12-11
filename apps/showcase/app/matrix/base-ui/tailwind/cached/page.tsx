/**
 * /matrix/base-ui/tailwind/cached
 *
 * Isolated button demo page — Base UI + Tailwind, RSC shell with 'use cache'.
 *
 * Bundle isolation in App Router RSC:
 *   - next/dynamic is NOT used here. In App Router, each route's
 *     page_client-reference-manifest.js naturally lists only the client modules
 *     this route imports. A separate route → a separate manifest → separate delta.
 *   - next/dynamic is needed only inside "use client" components for lazy-loading.
 *   - The measure-bundles.ts script reads these per-route manifests to compute delta.
 *
 * To populate buildMetrics below:
 *   pnpm build --filter=showcase
 *   pnpm --filter=@mattduggan/showcase measure:bundles
 *   Copy the printed BuildTimeMetrics for this route into BUILD_METRICS.
 */

import { ComponentMetrics, type BuildTimeMetrics } from "#/components/component-metrics.tsx"
import BaseUiButtonDemo from "#/components/matrix-demos/base-ui-button.tsx"

/**
 * Pre-computed build-time delta for /matrix/base-ui/tailwind/cached.
 * undefined until measure-bundles.ts has run after a production build.
 */
// Populated by: pnpm build --filter=showcase && pnpm --filter=@mattduggan/showcase measure:bundles
// Source: /matrix/base-ui/tailwind/cached/page manifest, baseline: /matrix/baseline/page
const BUILD_METRICS: BuildTimeMetrics = {
  jsDeltaBytes: 6_788,     // @base-ui/react + ThemedButton chunk above baseline (gzip)
  cssDeltaBytes: 0,        // Tailwind CSS is shared across all routes — delta is 0
  deltaChunkCount: 1,      // one chunk unique to this route vs /matrix/baseline
  jsTotalBytes: 17_353,    // total JS for this route (gzip, includes Next.js runtime)
  measuredAt: "2026-06-25T20:12:45.445Z",
}

export default async function MatrixBaseUiTailwindCachedPage() {
  "use cache"

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <nav className="mb-6 text-sm text-gray-400">
        <span>Matrix</span>
        <span className="mx-2">/</span>
        <span>Base UI</span>
        <span className="mx-2">/</span>
        <span>Tailwind</span>
        <span className="mx-2">/</span>
        <span className="text-gray-700">Cached</span>
      </nav>

      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-2xl font-bold text-gray-900">
            Base UI · Tailwind · Cached
          </h1>
          <span className="inline-flex items-center rounded bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800">
            RSC ✓
          </span>
        </div>
        <p className="text-gray-500 text-sm">
          The page shell uses{" "}
          <code className="font-mono text-xs bg-gray-100 px-1 rounded">&apos;use cache&apos;</code>{" "}
          (prerendered at build time). The Button is a client island that hydrates from the
          cached HTML shell.
        </p>
      </div>

      {/* ── Rendering mode tabs ─────────────────────────────────────────────── */}
      <div className="flex gap-1 mb-8 text-sm border-b border-gray-200">
        {[
          { label: "Cached", href: "/matrix/base-ui/tailwind/cached", active: true },
          { label: "Streaming", href: "/matrix/base-ui/tailwind/streaming", active: false },
          { label: "Client", href: "/matrix/base-ui/tailwind/client", active: false },
        ].map(({ label, href, active }) => (
          <a
            key={label}
            href={href}
            className={`px-4 py-2 -mb-px border-b-2 transition-colors ${
              active
                ? "border-indigo-600 text-indigo-600 font-medium"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            {label}
          </a>
        ))}
      </div>

      {/* ── Button demo with ComponentMetrics ───────────────────────────────── */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400 mb-1">
            Button · M3 variants
          </h2>
          <p className="text-xs text-gray-400 leading-relaxed">
            <code className="font-mono">@base-ui/react/button</code> wrapped with Tailwind
            utilities backed by M3 CSS custom properties. Colours, radius, and shadow are
            all live <code className="font-mono">--palette-*</code> vars — no hardcoded values.
          </p>
        </div>

        {/*
         * ComponentMetrics provides three measurement planes:
         *   1. React.Profiler actualDuration (render time, ms)
         *   2. PerformanceResourceTiming (page JS/CSS bytes, script count)
         *   3. build-time delta from BUILD_METRICS prop
         */}
        <ComponentMetrics
          id="matrix-base-ui-button"
          label="Base UI Button · Tailwind · Material 3"
          buildMetrics={BUILD_METRICS}
        >
          <BaseUiButtonDemo />
        </ComponentMetrics>
      </section>

      {/* ── How the measurement works ────────────────────────────────────────── */}
      <div className="mt-8 rounded-lg border border-gray-100 bg-gray-50 p-5 text-sm text-gray-600 space-y-3">
        <p className="font-semibold text-gray-700">How bundle isolation works here</p>
        <p className="text-xs leading-relaxed">
          In Next.js App Router, each route gets its own{" "}
          <code className="font-mono text-xs">page_client-reference-manifest.js</code> listing
          the client modules it needs. This page only imports{" "}
          <code className="font-mono text-xs">BaseUiButtonDemo</code> → the manifest only
          includes <code className="font-mono text-xs">@base-ui/react/button</code> + Tailwind
          utilities. The <code className="font-mono text-xs">measure-bundles.ts</code> script
          subtracts the <code className="font-mono text-xs">/matrix/_baseline</code> manifest
          (shell only) to isolate the exact library contribution.
        </p>
        <ul className="list-disc list-inside space-y-1 text-xs pl-2">
          <li>
            <strong>Cached RSC shell</strong>: the HTML is prerendered at build time and served
            from the cache. TTFB is minimal.
          </li>
          <li>
            <strong>Client island</strong>: <code className="font-mono">BaseUiButtonDemo</code>{" "}
            is <code className="font-mono">"use client"</code>; React hydrates it on the
            prerendered HTML without a network round trip.
          </li>
          <li>
            <strong>JS delta</strong>: only what this route adds above{" "}
            <code className="font-mono">/matrix/_baseline</code> — the Next.js runtime is never
            counted.
          </li>
        </ul>
      </div>
    </div>
  )
}
