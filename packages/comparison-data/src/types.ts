// ─── Library ────────────────────────────────────────────────────────────────

export type WcagLevel = "A" | "AA" | "AAA"
export type LibraryCategory = "headless" | "copy-paste" | "styled"
export type SupportLevel = "full" | "partial" | "none"

export interface Library {
  readonly slug: string
  readonly name: string
  readonly description: string
  readonly category: LibraryCategory
  /** npm package name(s) — array for scoped packages like @radix-ui/* */
  readonly npm: readonly string[]
  readonly url: string
  readonly githubRepo: string
  readonly weeklyDownloads: number
  readonly githubStars: number
  readonly license: string
  readonly wcag: WcagLevel
  /** Supports React Server Components (cached/streaming modes) */
  readonly rscCompatible: boolean
  readonly componentCount: number
  readonly maintainedBy: string
  readonly stylingApproach: string
}

// ─── Styling ─────────────────────────────────────────────────────────────────

export type StylingCategory =
  | "utility-first"
  | "css-modules"
  | "zero-runtime-css-in-js"
  | "runtime-css-in-js"
  | "atomic-css"

export interface Styling {
  readonly slug: string
  readonly name: string
  readonly description: string
  readonly category: StylingCategory
  readonly npm: readonly string[]
  readonly url: string
  /** Works with React Server Components */
  readonly rscCompatible: boolean
  readonly hasRuntime: boolean
}

// ─── Pairing ──────────────────────────────────────────────────────────────────

export type RenderingMode = "cached" | "streaming" | "client"

export interface Pairing {
  readonly library: string        // library slug
  readonly styling: string        // styling slug
  readonly support: SupportLevel
  /** Which rendering modes this pairing supports */
  readonly supportedModes: readonly RenderingMode[]
  /** Reason if support is partial or none */
  readonly note?: string
}

// ─── PerfBenchmark ────────────────────────────────────────────────────────────

export interface PerfBenchmark {
  readonly library: string
  readonly styling: string
  readonly renderingMode: RenderingMode
  // Bundle composition (from measure-bundles.ts — library-specific delta above baseline)
  readonly jsLibraryGzip: number       // bytes: library-only JS delta (gzip)
  readonly jsLibraryChunks: number     // count: library-specific chunk files (delta)
  readonly jsTotalGzip: number         // bytes: total JS for route (gzip)
  readonly jsTotalChunks: number       // count: total chunk files for route
  readonly cssLibraryGzip: number      // bytes: CSS delta for this pairing (gzip)
  readonly cssTotalGzip: number        // bytes: total CSS for route (gzip)
  readonly htmlGzip: number            // bytes: HTML document (gzip)
  readonly totalInitialPayload: number // bytes: HTML + jsTotalGzip + cssTotalGzip
  readonly resourceCount: number       // count: total network resources on initial load
  // Baseline Core Web Vitals (measured via Playwright post-build)
  readonly baselineLCP: number         // seconds
  readonly baselineCLS: number
  readonly baselineFCP: number         // seconds
  readonly baselineTTFB: number        // milliseconds
  readonly rscCompatible: boolean
  readonly ssrCompatible: boolean
}

// ─── DesignSystem ─────────────────────────────────────────────────────────────

export interface DesignSystem {
  readonly slug: string
  readonly name: string
  readonly creator: string
  readonly description: string
  readonly wcag: WcagLevel
  readonly tokenCount: number
  readonly url: string
  /** Whether this design system can be fully expressed via CSS variable overrides */
  readonly cssVarCompatible: boolean
}
