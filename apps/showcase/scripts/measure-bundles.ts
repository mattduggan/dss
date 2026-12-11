#!/usr/bin/env node
/**
 * measure-bundles.ts
 *
 * Post-build bundle analysis for Next.js App Router.
 *
 * Strategy:
 *   Next.js App Router emits one `page_client-reference-manifest.js` per route
 *   under `.next/server/app/`. Each manifest lists:
 *     - entryJSFiles   — JS chunks required by every segment in this route
 *     - clientModules  — all client-component modules + their chunk paths
 *
 *   This script:
 *     1. Parses every manifest in `.next/server/app/`
 *     2. Builds a per-route set of required client chunks
 *     3. Computes the delta: route chunks − baseline route chunks
 *        (baseline = /matrix/_baseline, the shell-only page)
 *     4. gzip-compresses each delta file to get real transfer size
 *     5. Writes results to `lib/bundle-metrics.generated.json`
 *
 * Run after:
 *   pnpm build --filter=showcase
 *
 * Run with:
 *   node --experimental-strip-types scripts/measure-bundles.ts
 *   # or: npx tsx scripts/measure-bundles.ts
 *
 * Output:
 *   apps/showcase/lib/bundle-metrics.generated.json
 */

import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs"
import { join, resolve, dirname } from "node:path"
import { gzipSync } from "node:zlib"
import { fileURLToPath } from "node:url"

// ─── Paths ────────────────────────────────────────────────────────────────────

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const SHOWCASE_ROOT = resolve(__dirname, "..")
const NEXT_DIR = join(SHOWCASE_ROOT, ".next")
const SERVER_APP_DIR = join(NEXT_DIR, "server", "app")
const STATIC_DIR = join(NEXT_DIR, "static")
const OUTPUT_PATH = join(SHOWCASE_ROOT, "lib", "bundle-metrics.generated.json")

// ─── Types ───────────────────────────────────────────────────────────────────

export interface RouteBundle {
  /** App route path, e.g. "/matrix/base-ui/tailwind/cached" */
  route: string
  /** All client chunk paths for this route (from manifest) */
  allChunks: string[]
  /** Chunks in this route but not in the baseline (library-specific) */
  deltaChunks: string[]
  /** gzip bytes for all route chunks */
  jsTotalGzip: number
  /** gzip bytes for delta chunks only */
  jsDeltaGzip: number
  /** gzip bytes for CSS files associated with this route */
  cssGzip: number
  /** ISO timestamp */
  measuredAt: string
}

interface RscManifest {
  moduleLoading?: unknown
  clientModules?: Record<string, { chunks?: string[]; id?: number; name?: string }>
  entryJSFiles?: Record<string, string[]>
  entryCSSFiles?: Record<string, Array<{ path: string; inlined: boolean }>>
}

// ─── Manifest parsing ─────────────────────────────────────────────────────────

/**
 * Parse a `page_client-reference-manifest.js` file.
 * The file format is:
 *   globalThis.__RSC_MANIFEST = globalThis.__RSC_MANIFEST || {};
 *   globalThis.__RSC_MANIFEST["/route/path"] = { ... JSON ... };
 */
function parseManifest(filePath: string): { route: string; data: RscManifest } | null {
  const content = readFileSync(filePath, "utf8")
  // Extract the JSON object assigned to __RSC_MANIFEST[...] = {...}
  const match = content.match(/globalThis\.__RSC_MANIFEST\["([^"]+)"\]\s*=\s*(\{.+\});?\s*$/)
  if (!match) return null
  try {
    return { route: match[1], data: JSON.parse(match[2]) as RscManifest }
  } catch {
    return null
  }
}

/** Recursively find all *_client-reference-manifest.js files */
function findManifests(dir: string): string[] {
  if (!existsSync(dir)) return []
  const results: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      results.push(...findManifests(full))
    } else if (entry.endsWith("_client-reference-manifest.js")) {
      results.push(full)
    }
  }
  return results
}

// ─── Chunk collection ─────────────────────────────────────────────────────────

/** Extract all unique chunk paths from a manifest (entryJSFiles + clientModules) */
function collectChunks(data: RscManifest): Set<string> {
  const chunks = new Set<string>()

  // entryJSFiles: { "[project]/apps/showcase/app/layout": ["static/chunks/x.js", ...] }
  for (const fileChunks of Object.values(data.entryJSFiles ?? {})) {
    for (const c of fileChunks) chunks.add(c)
  }

  // clientModules: { "[project]/...": { chunks: ["/_next/static/chunks/x.js", ...] } }
  for (const mod of Object.values(data.clientModules ?? {})) {
    for (const c of mod.chunks ?? []) {
      // Strip leading /_next/ to normalise to static/chunks/... form
      const normalised = c.replace(/^\/_next\//, "")
      chunks.add(normalised)
    }
  }

  return chunks
}

/** Collect CSS chunks from entryCSSFiles */
function collectCssChunks(data: RscManifest): Set<string> {
  const chunks = new Set<string>()
  for (const files of Object.values(data.entryCSSFiles ?? {})) {
    for (const f of files) {
      if (!f.inlined) chunks.add(f.path)
    }
  }
  return chunks
}

// ─── Size measurement ─────────────────────────────────────────────────────────

function gzipFile(relativePath: string): number {
  // Paths look like "static/chunks/foo.js" — resolve under .next/
  const abs = join(NEXT_DIR, relativePath)
  if (!existsSync(abs)) return 0
  return gzipSync(readFileSync(abs)).length
}

function sumGzip(paths: Iterable<string>): number {
  let total = 0
  for (const p of paths) total += gzipFile(p)
  return total
}

// ─── Main ─────────────────────────────────────────────────────────────────────

// Note: App Router excludes _-prefixed folders from routing.
// Baseline lives at app/matrix/baseline/ → route key "/matrix/baseline/page" in the manifest.
const BASELINE_ROUTE = "/matrix/baseline/page"

function main() {
  if (!existsSync(SERVER_APP_DIR)) {
    console.error(`❌  No .next/server/app/ found. Run pnpm build --filter=showcase first.`)
    process.exit(1)
  }

  console.log("📦  Reading client-reference manifests…")
  const manifestFiles = findManifests(SERVER_APP_DIR)
  console.log(`   Found ${manifestFiles.length} manifest file(s)`)

  // Parse all manifests
  const routeChunks = new Map<string, Set<string>>()
  const routeCssChunks = new Map<string, Set<string>>()

  for (const file of manifestFiles) {
    const parsed = parseManifest(file)
    if (!parsed) {
      console.warn(`   ⚠️  Could not parse ${file}`)
      continue
    }
    routeChunks.set(parsed.route, collectChunks(parsed.data))
    routeCssChunks.set(parsed.route, collectCssChunks(parsed.data))
    console.log(`   ${parsed.route}: ${routeChunks.get(parsed.route)!.size} JS chunks`)
  }

  // Compute shared chunks (intersection of all routes = Next.js runtime)
  const allSets = [...routeChunks.values()]
  const sharedChunks: Set<string> =
    allSets.length === 0
      ? new Set()
      : allSets.reduce((acc, s) => new Set([...acc].filter((c) => s.has(c))))

  console.log(`\n📊  Shared (Next.js runtime): ${sharedChunks.size} chunks`)

  // Resolve baseline
  const baselineChunks = routeChunks.get(BASELINE_ROUTE) ?? sharedChunks
  if (!routeChunks.has(BASELINE_ROUTE)) {
    console.warn(
      `\n⚠️  Baseline route "${BASELINE_ROUTE}" not in manifest. ` +
        `Create apps/showcase/app/matrix/baseline/page.tsx and rebuild.\n` +
        `   Falling back to shared-chunk baseline (Next.js runtime only).`
    )
  }

  // Baseline CSS chunks (for CSS delta computation)
  const baselineCssChunks = routeCssChunks.get(BASELINE_ROUTE) ?? new Set<string>()

  const now = new Date().toISOString()
  const results: RouteBundle[] = []

  for (const [route, chunks] of routeChunks.entries()) {
    const deltaChunks = [...chunks].filter((c) => !baselineChunks.has(c))
    const cssChunks = routeCssChunks.get(route) ?? new Set<string>()
    // CSS delta: only chunks this route loads that the baseline doesn't.
    // Tailwind's shared stylesheet appears on every route (including baseline),
    // so its gzip size cancels out and the delta is typically 0.
    const cssDeltaChunks = [...cssChunks].filter((c) => !baselineCssChunks.has(c))

    const bundle: RouteBundle = {
      route,
      allChunks: [...chunks].sort(),
      deltaChunks: deltaChunks.sort(),
      jsTotalGzip: sumGzip(chunks),
      jsDeltaGzip: sumGzip(deltaChunks),
      cssGzip: sumGzip(cssDeltaChunks), // delta only, not total CSS
      measuredAt: now,
    }
    results.push(bundle)

    if (bundle.jsDeltaGzip > 0 || route === BASELINE_ROUTE) {
      const totalKb = (bundle.jsTotalGzip / 1024).toFixed(1)
      const deltaKb = (bundle.jsDeltaGzip / 1024).toFixed(1)
      console.log(
        `\n  ${route}\n` +
          `   JS total: ${totalKb} KB gzip (${chunks.size} chunks)\n` +
          `   JS delta: ${deltaKb} KB gzip (${deltaChunks.length} library chunks)\n` +
          `   CSS:      ${(bundle.cssGzip / 1024).toFixed(1)} KB gzip`
      )
    }
  }

  // Write output
  writeFileSync(OUTPUT_PATH, JSON.stringify(results, null, 2))
  console.log(`\n✅  Written to ${OUTPUT_PATH}`)

  // Print ComponentMetrics-ready BuildTimeMetrics for key routes
  const keyRoutes = [
    "/matrix/base-ui/tailwind/cached/page",
    "/matrix/base-ui/tailwind/client/page",
    "/design-systems/[slug]/page",
  ]
  for (const kRoute of keyRoutes) {
    const b = results.find((r) => r.route === kRoute)
    if (!b) continue
    console.log(`\n  BuildTimeMetrics for ComponentMetrics (${kRoute}):`)
    console.log(
      JSON.stringify(
        {
          jsDeltaBytes: b.jsDeltaGzip,
          cssDeltaBytes: b.cssGzip,
          deltaChunkCount: b.deltaChunks.length,
          jsTotalBytes: b.jsTotalGzip,
          measuredAt: b.measuredAt,
        },
        null,
        4
      )
    )
  }
}

main()
