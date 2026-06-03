import type { PerfBenchmark } from "./types"

/**
 * Pre-measured bundle + Core Web Vitals benchmarks.
 * Populated by `apps/showcase/scripts/measure-bundles.ts` after each build.
 * All "library" delta fields are route chunks MINUS shared baseline chunks.
 */
export const PERF_BENCHMARKS: readonly PerfBenchmark[] = [
  // Base UI + Tailwind — first measured values (placeholder; updated by measure-bundles.ts)
  {
    library: "base-ui",
    styling: "tailwind",
    renderingMode: "cached",
    jsLibraryGzip: 0,
    jsLibraryChunks: 0,
    jsTotalGzip: 0,
    jsTotalChunks: 0,
    cssLibraryGzip: 0,
    cssTotalGzip: 0,
    htmlGzip: 0,
    totalInitialPayload: 0,
    resourceCount: 0,
    baselineLCP: 0,
    baselineCLS: 0,
    baselineFCP: 0,
    baselineTTFB: 0,
    rscCompatible: true,
    ssrCompatible: true,
  },
] as const
