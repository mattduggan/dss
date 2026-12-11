/**
 * Shell baseline — imports zero component library code.
 *
 * This page exists solely as a measurement reference. The measure-bundles.ts
 * script subtracts this route's client chunks from every other route's chunks
 * to compute the "library delta" — what each component library actually adds.
 *
 * Note: App Router excludes folders prefixed with _ from routing.
 * This file lives at app/matrix/baseline/ (no underscore) → /matrix/baseline.
 * The measure script targets "/matrix/baseline/page" in the manifest.
 *
 * Keep this file free of:
 *   - @base-ui/react imports
 *   - @mui/material, @mantine/core, antd, etc.
 *   - Any component from packages/components
 *
 * Only plain HTML + Tailwind utilities + the shared Next.js shell are allowed.
 */
export default function BaselinePage() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <nav className="mb-6 text-sm text-gray-400">
        <span>Matrix</span>
        <span className="mx-2">/</span>
        <span className="text-gray-700">Baseline</span>
      </nav>

      <h1 className="text-2xl font-bold text-gray-900">Shell baseline</h1>
      <p className="mt-3 text-gray-500 leading-relaxed">
        This page loads only the Next.js app shell — no component library, no UI framework
        dependencies. It is the baseline for computing library bundle deltas.
      </p>

      <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-5 text-sm text-gray-600 space-y-2">
        <p className="font-semibold text-gray-700">What's included on this page:</p>
        <ul className="list-disc list-inside space-y-1 pl-2">
          <li>Next.js App Router runtime</li>
          <li>React 19 client runtime</li>
          <li>Tailwind CSS (shared stylesheet)</li>
          <li>Root layout shell (navigation)</li>
        </ul>
        <p className="font-semibold text-gray-700 pt-2">What's excluded:</p>
        <ul className="list-disc list-inside space-y-1 pl-2">
          <li>@base-ui/react — 0 KB delta</li>
          <li>Any headless or styled component library — 0 KB delta</li>
        </ul>
      </div>

      <p className="mt-6 text-xs text-gray-400 font-mono">
        /matrix/baseline · shell-only · no client components
      </p>
    </div>
  )
}
