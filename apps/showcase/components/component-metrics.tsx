/**
 * ComponentMetrics — wraps any component tree and displays three kinds of
 * performance data side-by-side with the component:
 *
 *  1. Render time      — React.Profiler actualDuration on mount (ms)
 *  2. Page resources   — PerformanceResourceTiming after load (script bytes, CSS bytes, chunk count)
 *  3. Build-time delta — pre-computed by scripts/measure-bundles.ts (library chunks above baseline)
 *
 * The panel is compact by default (three inline badges); click "details" to expand
 * a full breakdown with methodology notes.
 *
 * All three planes answer different questions:
 *  - "How long did React take to paint this component?" → Profiler
 *  - "What actually came over the wire?" → PerformanceResourceTiming
 *  - "What does @base-ui/react specifically add, above the shell?" → build delta
 */

"use client"

import {
  Profiler,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
  type ProfilerOnRenderCallback,
} from "react"

// ─── Build-time delta types (populated by scripts/measure-bundles.ts) ─────────

export interface BuildTimeMetrics {
  /** Library-specific JS above shell baseline (gzip bytes, post-build) */
  jsDeltaBytes: number
  /** Library-specific CSS above shell baseline (gzip bytes, post-build) */
  cssDeltaBytes: number
  /** Number of JS chunk files unique to this route vs the baseline route */
  deltaChunkCount: number
  /** Total JS transferred for this route (gzip bytes, includes runtime) */
  jsTotalBytes: number
  /**
   * Reference only — the content-hashed filename from the last production build.
   * Runtime lookup now uses chunkUrl (import.meta.url from the section file),
   * which resolves correctly in both dev and production automatically.
   */
  chunkFilename?: string
  /** ISO timestamp when this was measured */
  measuredAt?: string
}

// ─── Runtime chunk measurement ─────────────────────────────────────────────────

interface ChunkTiming {
  /** Compressed body bytes (encodedBodySize), summed across this section's chunk(s) */
  transferBytes: number
  /** Slowest chunk's network fetch duration in ms (0 = cache hit) */
  durationMs: number
  /** True if every chunk was served from disk/memory cache rather than the network */
  cached: boolean
  /** How many of the requested chunk URLs were found in resource timing */
  matched: number
}

/**
 * Look up this section's real code chunk(s) in PerformanceResourceTiming and
 * aggregate their wire cost. The URLs come from lib/turbopack-chunks.ts so they
 * point at the actual code chunk and match PerformanceResourceTiming.name in
 * both dev and production.
 *
 * Two subtleties:
 *  - A chunk URL can have MULTIPLE resource entries: the original <script> load
 *    plus the resolver's own fetch() (and StrictMode duplicates). We prefer the
 *    `initiatorType === "script"` entry — the real load.
 *  - We size by `encodedBodySize` (compressed body), which is constant whether
 *    the resource came over the network or from cache, unlike `transferSize`
 *    (which is ~0 on a memory-cache hit or just header bytes on a disk-cache hit).
 */
function findChunkTiming(chunkUrls: string[]): ChunkTiming | null {
  const all = performance.getEntriesByType("resource") as PerformanceResourceTiming[]

  let transferBytes = 0
  let durationMs = 0
  let matched = 0
  let cached = true
  for (const url of chunkUrls) {
    const entries = all.filter((r) => r.name === url)
    if (entries.length === 0) continue
    matched += 1
    const entry = entries.find((r) => r.initiatorType === "script") ?? entries[0]
    transferBytes += entry.encodedBodySize || entry.transferSize
    // Chunks load in parallel — slowest fetch dominates the wait, so take the max.
    durationMs = Math.max(durationMs, Math.round(entry.duration))
    // Network load transfers the full body (+headers); a cache hit transfers
    // nothing (0) or only headers (< body size).
    if (entry.transferSize >= entry.encodedBodySize && entry.transferSize > 0) {
      cached = false
    }
  }
  if (matched === 0) return null
  return { transferBytes, durationMs, cached, matched }
}

// ─── Formatting ───────────────────────────────────────────────────────────────

function fmt(bytes: number): string {
  if (bytes === 0) return "0 B"
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 100 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${Math.round(bytes / 1024)} KB`
}

// ─── ComponentMetrics ─────────────────────────────────────────────────────────

interface ComponentMetricsProps {
  children: ReactNode
  /** Used as the React.Profiler id */
  id: string
  /** Human-readable label shown in the expanded panel */
  label: string
  /**
   * Pre-computed build-time metrics from scripts/measure-bundles.ts.
   * Omit to show a "run pnpm build" hint instead.
   */
  buildMetrics?: BuildTimeMetrics
  /**
   * The real code chunk URL(s) for this section, resolved from the Turbopack
   * chunk list in the section file (see lib/turbopack-chunks.ts). Used for an
   * exact PerformanceResourceTiming lookup — these are the URLs the browser
   * actually fetched for the section's code, in both dev and production.
   *
   * Pattern in each section file:
   *   const CHUNK_SCRIPT = document.currentScript
   *   onChunkUrls(resolveChunkUrls(CHUNK_SCRIPT))
   */
  chunkUrls?: string[]
}

export function ComponentMetrics({
  children,
  id,
  label,
  buildMetrics,
  chunkUrls,
}: ComponentMetricsProps) {
  const [renderMs, setRenderMs] = useState<number | null>(null)
  const [chunkTiming, setChunkTiming] = useState<ChunkTiming | null>(null)
  const [chunkState, setChunkState] = useState<"pending" | "not-found" | "found">("pending")
  const [open, setOpen] = useState(false)

  // ── Profiler callback ─────────────────────────────────────────────────────
  // Report the PEAK commit duration, not the latest. A lazily-loaded section
  // commits several times: mount (the ~0ms skeleton), then the meaningful
  // "update" when the real component replaces the skeleton (the number we want),
  // then trailing nested-update bail-outs (~0ms) when parent state changes but
  // this subtree doesn't. Keeping the latest would show one of those trailing 0s;
  // keeping the max captures the real render. Reset on "mount" so a variant
  // toggle (which remounts the children) re-measures the new variant cleanly.
  const peakMsRef = useRef(0)
  const onRender: ProfilerOnRenderCallback = useCallback(
    (_id, phase, actualDuration) => {
      peakMsRef.current = phase === "mount" ? actualDuration : Math.max(peakMsRef.current, actualDuration)
      setRenderMs(Math.round(peakMsRef.current * 10) / 10)
    },
    []
  )

  // ── Isolated chunk timing ─────────────────────────────────────────────────
  // Uses the section's real code chunk URL(s) — resolved from the Turbopack
  // chunk list — to find the exact PerformanceResourceTiming entries for this
  // section's lazy chunk(s) and sum their transfer cost. Isolated to this
  // section only, never page totals. Works identically in dev and production.
  const chunkKey = chunkUrls?.join("|") ?? ""
  useEffect(() => {
    if (!chunkUrls || chunkUrls.length === 0) return

    const lookup = () => {
      const result = findChunkTiming(chunkUrls)
      if (result) {
        setChunkTiming(result)
        setChunkState("found")
        return true
      }
      return false
    }

    if (lookup()) return

    // Chunk may still be in flight on slow connections — retry briefly
    const t1 = setTimeout(() => {
      if (!lookup()) {
        const t2 = setTimeout(() => {
          if (!lookup()) setChunkState("not-found")
        }, 300)
        return () => clearTimeout(t2)
      }
    }, 200)
    return () => clearTimeout(t1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chunkKey])

  return (
    <div className="space-y-2">
      {/* Profiler wraps the demo content */}
      <Profiler id={id} onRender={onRender}>
        {children}
      </Profiler>

      {/* ── Badge row ──────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        {/* Render time */}
        <Badge
          label="render"
          value={renderMs !== null ? `${renderMs}ms` : "…"}
          variant="blue"
          title="Peak React.Profiler actualDuration — the heaviest commit, i.e. the lazy skeleton→component swap render"
        />

        {/* Build-time delta */}
        {buildMetrics ? (
          <Badge
            label="JS Δ"
            value={fmt(buildMetrics.jsDeltaBytes)}
            variant="violet"
            title={`Library chunks above shell baseline — ${buildMetrics.deltaChunkCount} chunk(s), measured after pnpm build`}
          />
        ) : (
          <Badge
            label="JS Δ"
            value="after build"
            variant="muted"
            title="Run pnpm build --filter=showcase then node scripts/measure-bundles.ts"
          />
        )}

        {/* Runtime chunk — isolated via Turbopack chunk-list resolution + exact match */}
        {chunkUrls && chunkUrls.length > 0 ? (
          chunkState === "found" && chunkTiming ? (
            <Badge
              label={chunkTiming.cached ? "chunk (cached)" : `chunk ${chunkTiming.durationMs}ms`}
              value={fmt(chunkTiming.transferBytes)}
              variant="green"
              title="encodedBodySize of this section's real code chunk(s) from PerformanceResourceTiming — compressed wire size, cache-independent; this section only, not page totals"
            />
          ) : chunkState === "not-found" ? (
            <Badge
              label="chunk"
              value="not found"
              variant="muted"
              title="Chunk URL not in PerformanceResourceTiming — may have been removed from page"
            />
          ) : (
            <Badge label="chunk" value="…" variant="green" title="Looking up chunk in PerformanceResourceTiming…" />
          )
        ) : (
          <Badge
            label="chunk"
            value="no url"
            variant="muted"
            title="Pass chunkUrls from the section file (resolveChunkUrls) to enable isolated chunk timing"
          />
        )}

        {/* Expand toggle */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="ml-auto text-[10px] font-mono text-on-surface-variant/50 hover:text-on-surface-variant transition-colors"
        >
          {open ? "▲ collapse" : "▼ details"}
        </button>
      </div>

      {/* ── Expanded detail panel ─────────────────────────────────────────── */}
      {open && (
        <div className="rounded-md border border-outline-variant bg-surface-container-lowest divide-y divide-outline-variant text-xs">
          {/* Runtime section */}
          <div className="p-3 space-y-2">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-on-surface-variant/60">
              Runtime · live · isolated
            </p>
            <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-0.5">
              <dt className="text-on-surface-variant">Component render time</dt>
              <dd className="font-mono text-right text-on-surface">
                {renderMs !== null ? `${renderMs} ms` : "pending…"}
              </dd>
              <dt className="text-on-surface-variant">This chunk size (gzip)</dt>
              <dd className="font-mono text-right text-on-surface">
                {chunkState === "found" && chunkTiming
                  ? chunkTiming.cached ? `${fmt(chunkTiming.transferBytes)} (cached)` : fmt(chunkTiming.transferBytes)
                  : chunkState === "not-found" ? "not found"
                  : chunkUrls?.length ? "…" : "—"}
              </dd>
              <dt className="text-on-surface-variant">This chunk fetch time</dt>
              <dd className="font-mono text-right text-on-surface">
                {chunkState === "found" && chunkTiming
                  ? chunkTiming.cached ? "0 ms (cache hit)" : `${chunkTiming.durationMs} ms`
                  : chunkState === "not-found" ? "not found"
                  : chunkUrls?.length ? "…" : "—"}
              </dd>
              {chunkUrls && chunkUrls.length > 0 && (
                <>
                  <dt className="text-on-surface-variant">
                    Chunk file{chunkUrls.length > 1 ? `s (${chunkUrls.length})` : ""}
                  </dt>
                  <dd className="font-mono text-right text-on-surface text-[10px] break-all">
                    {chunkUrls.map((u) => u.split("/").pop()).join(", ")}
                  </dd>
                </>
              )}
            </dl>
            <p className="text-[10px] text-on-surface-variant/50 leading-snug">
              All metrics above are isolated to this component section only — not page totals.
              Render time uses React.Profiler; chunk data uses PerformanceResourceTiming with an
              exact URL match on the section&apos;s real code chunk(s), resolved from the Turbopack
              chunk list — the same URLs the browser fetched, in both dev and production.
              {chunkState === "found" && chunkTiming?.cached && (
                <> Chunk was served from cache — reload with DevTools &quot;Disable cache&quot; to see real transfer size and fetch time.</>
              )}
            </p>
          </div>

          {/* Build-time section */}
          <div className="p-3 space-y-2">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-on-surface-variant/60">
              Build-time · library delta
            </p>
            {buildMetrics ? (
              <>
                <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-0.5">
                  <dt className="text-on-surface-variant">JS above baseline (gzip)</dt>
                  <dd className="font-mono text-right text-on-surface font-semibold">
                    {fmt(buildMetrics.jsDeltaBytes)}
                  </dd>
                  <dt className="text-on-surface-variant">CSS above baseline (gzip)</dt>
                  <dd className="font-mono text-right text-on-surface">
                    {buildMetrics.cssDeltaBytes > 0 ? fmt(buildMetrics.cssDeltaBytes) : "0 B (shared)"}
                  </dd>
                  <dt className="text-on-surface-variant">Library-specific chunks</dt>
                  <dd className="font-mono text-right text-on-surface">
                    {buildMetrics.deltaChunkCount}
                  </dd>
                  <dt className="text-on-surface-variant">Route JS total (gzip)</dt>
                  <dd className="font-mono text-right text-on-surface">
                    {fmt(buildMetrics.jsTotalBytes)}
                  </dd>
                </dl>
                {buildMetrics.measuredAt && (
                  <p className="text-[10px] text-on-surface-variant/40">
                    Measured:{" "}
                    {new Date(buildMetrics.measuredAt).toLocaleString()}
                  </p>
                )}
              </>
            ) : (
              <p className="text-on-surface-variant/50 italic leading-relaxed">
                Run{" "}
                <code className="font-mono not-italic bg-surface-container px-0.5 rounded">
                  pnpm build --filter=showcase
                </code>{" "}
                then{" "}
                <code className="font-mono not-italic bg-surface-container px-0.5 rounded">
                  node --experimental-strip-types scripts/measure-bundles.ts
                </code>{" "}
                to populate delta.
              </p>
            )}
            <p className="text-[10px] text-on-surface-variant/50 leading-snug">
              Delta = chunks in this route but not in{" "}
              <code className="font-mono">/matrix/_baseline</code> (shell only). Isolates what{" "}
              <code className="font-mono">@base-ui/react</code> truly adds above the Next.js
              runtime.
            </p>
          </div>

          {/* Methodology notes */}
          <details className="group">
            <summary className="flex items-center gap-1 p-3 cursor-pointer list-none text-[11px] font-medium text-on-surface-variant/60 hover:text-on-surface-variant">
              <span className="transition-transform group-open:rotate-90 inline-block">›</span>
              How these are measured
            </summary>
            <div className="px-3 pb-3 space-y-1.5 text-[10px] text-on-surface-variant/70 leading-relaxed">
              <p>
                <strong className="text-on-surface-variant">Render time</strong> —{" "}
                <strong className="text-on-surface-variant">peak</strong>{" "}
                <code className="font-mono">React.Profiler</code>{" "}
                <code className="font-mono">actualDuration</code> across the section&apos;s commits.
                A lazy section commits several times — mount (the ~0ms skeleton), the meaningful
                update when the real component replaces it, then ~0ms nested-update bail-outs when
                parent state changes; the peak isolates the real render. Measures wall-clock
                milliseconds React spent reconciling and committing this component tree. Does not
                include network time for lazy-loaded chunks.
              </p>
              <p>
                <strong className="text-on-surface-variant">Chunk transfer / fetch time</strong> —{" "}
                <code className="font-mono">document.currentScript</code> is captured at
                module-evaluation time in each section file. Under Turbopack a{" "}
                <code className="font-mono">next/dynamic</code> import runs through a ~300 B
                &quot;chunk list&quot; bootstrap script, so currentScript is that bootstrap — not
                the real code chunk.{" "}
                <code className="font-mono">resolveChunkUrls()</code> fetches that bootstrap&apos;s
                cached source and parses its <code className="font-mono">chunks: [...]</code> array
                to recover the real chunk URL(s), which match{" "}
                <code className="font-mono">PerformanceResourceTiming.name</code> precisely — in
                both dev and production. Size is{" "}
                <code className="font-mono">encodedBodySize</code> (compressed body bytes, summed
                across the section&apos;s chunks) — preferred over{" "}
                <code className="font-mono">transferSize</code> because it is identical whether the
                chunk loaded over the network or from cache.{" "}
                <code className="font-mono">duration</code> is network fetch time (0 on a cache
                hit).
              </p>
              <p>
                <strong className="text-on-surface-variant">JS delta</strong> — post-
                <code className="font-mono">next build</code>: reads each route&apos;s{" "}
                <code className="font-mono">page_client-reference-manifest.js</code> in{" "}
                <code className="font-mono">.next/server/app/</code>, collects chunk paths from{" "}
                <code className="font-mono">entryJSFiles</code> +{" "}
                <code className="font-mono">clientModules</code>, subtracts the baseline route
                &apos;s chunks, then <code className="font-mono">zlib.gzipSync()</code> each delta
                file.
              </p>
            </div>
          </details>
        </div>
      )}
    </div>
  )
}

// ─── Badge ────────────────────────────────────────────────────────────────────

type BadgeVariant = "blue" | "violet" | "green" | "muted"

function Badge({
  label,
  value,
  variant,
  title,
}: {
  label: string
  value: string
  variant: BadgeVariant
  title?: string
}) {
  const cls: Record<BadgeVariant, string> = {
    blue: "border-blue-200 bg-blue-50/80 text-blue-700",
    violet: "border-violet-200 bg-violet-50/80 text-violet-700",
    green: "border-green-200 bg-green-50/80 text-green-700",
    muted:
      "border-outline-variant bg-surface-container text-on-surface-variant",
  }
  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[11px] leading-none ${cls[variant]}`}
    >
      <span className="opacity-60 font-sans">{label}</span>
      <span className="font-mono font-medium">{value}</span>
    </span>
  )
}
