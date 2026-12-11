/**
 * Resolve the real Turbopack code chunk URL(s) for a lazily-imported module,
 * given the `document.currentScript.src` captured when the section module ran.
 *
 * Why this is non-trivial: depending on the load path, `document.currentScript`
 * at a section's module-evaluation time is EITHER
 *
 *   (a) the real code chunk itself — e.g. static/chunks/_05rk84x._.js (~15 KB),
 *       which is exactly what we want to measure; or
 *
 *   (b) a tiny (~300-600 B) "chunk list" bootstrap whose whole body is:
 *         (globalThis.TURBOPACK_CHUNK_LISTS ||= []).push({
 *           script: document.currentScript,
 *           chunks: ["static/chunks/_05rk84x._.js"],   // the real code chunk
 *           source: "dynamic",
 *         })
 *       — measuring this yields a misleading ~300 B for the section.
 *
 * We can't read the mapping back from globalThis.TURBOPACK_CHUNK_LISTS: once the
 * Turbopack runtime loads it swaps that global for an object that only exposes
 * `push` and consumes each entry immediately. So we fetch the script's own source
 * (already in the HTTP cache) and decide from its content:
 *
 *   - A pure bootstrap references TURBOPACK_CHUNK_LISTS but contains NO module
 *     code (no "[project]/…" module ids). For it, follow the `chunks: [...]`
 *     array to the real code chunk URL(s).
 *   - A real code chunk contains "[project]/…" module ids (and may itself embed
 *     unrelated chunk-list references). For it, measure the script directly.
 *
 * The returned URLs match PerformanceResourceTiming.name exactly, in both dev and
 * production, and their summed transferSize is the section's true wire cost.
 */

const CHUNKS_RE = /chunks:\s*(\[[^\]]*\])/g

export async function resolveChunkUrls(scriptSrc: string | null): Promise<string[]> {
  if (!scriptSrc) return []

  // Resolve chunk paths like "static/chunks/_x.js" relative to the "/_next/"
  // base — i.e. everything in the src up to "static/chunks/".
  const marker = "static/chunks/"
  const idx = scriptSrc.indexOf(marker)
  const base = idx >= 0 ? scriptSrc.slice(0, idx) : new URL(".", scriptSrc).href

  try {
    const text = await fetch(scriptSrc).then((r) => r.text())

    // Only a *pure* chunk-list bootstrap should be followed to its referenced
    // chunks. A real code chunk carries "[project]/…" module ids.
    const isBootstrap =
      text.includes("TURBOPACK_CHUNK_LISTS") && !text.includes("[project]/")

    if (isBootstrap) {
      const urls = new Set<string>()
      for (const match of text.matchAll(CHUNKS_RE)) {
        let chunks: unknown
        try {
          chunks = JSON.parse(match[1])
        } catch {
          continue
        }
        if (!Array.isArray(chunks)) continue
        for (const chunk of chunks) {
          if (typeof chunk !== "string") continue
          try {
            urls.add(new URL(chunk, base).href)
          } catch {
            /* skip malformed chunk path */
          }
        }
      }
      if (urls.size > 0) return [...urls]
    }
  } catch {
    /* network/parse failure — fall through */
  }

  // The script is itself the real code chunk (or fetch failed) — measure it.
  return [scriptSrc]
}
