import { describe, it, expect } from "vitest"
import { LIBRARIES } from "../libraries"
import { STYLING_SOLUTIONS } from "../styling"
import { PAIRINGS } from "../pairings"
import { DESIGN_SYSTEMS } from "../design-systems"
import { PERF_BENCHMARKS } from "../perf-benchmarks"
import type { RenderingMode } from "../types"

const VALID_RENDERING_MODES = new Set<RenderingMode>(["cached", "streaming", "client"])
const librarySlugs = new Set(LIBRARIES.map((l) => l.slug))
const stylingSlugs = new Set(STYLING_SOLUTIONS.map((s) => s.slug))

// ─── Libraries ───────────────────────────────────────────────────────────────

describe("LIBRARIES", () => {
  it("has 8 libraries", () => {
    expect(LIBRARIES).toHaveLength(8)
  })

  it("all libraries have required string fields", () => {
    for (const lib of LIBRARIES) {
      expect(lib.slug, `${lib.slug}: slug`).toBeTruthy()
      expect(lib.name, `${lib.slug}: name`).toBeTruthy()
      expect(lib.githubRepo, `${lib.slug}: githubRepo`).toBeTruthy()
      expect(lib.url, `${lib.slug}: url`).toBeTruthy()
    }
  })

  it("all library slugs are unique", () => {
    const slugs = LIBRARIES.map((l) => l.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it("WCAG level is A, AA, or AAA", () => {
    for (const lib of LIBRARIES) {
      expect(["A", "AA", "AAA"], `${lib.slug}: wcag`).toContain(lib.wcag)
    }
  })

  it("category is headless, copy-paste, or styled", () => {
    for (const lib of LIBRARIES) {
      expect(
        ["headless", "copy-paste", "styled"],
        `${lib.slug}: category`
      ).toContain(lib.category)
    }
  })

  it("RSC-incompatible libraries are correctly flagged", () => {
    // MUI uses Emotion (runtime CSS-in-JS) — must NOT be RSC compatible
    const mui = LIBRARIES.find((l) => l.slug === "mui")
    expect(mui?.rscCompatible).toBe(false)
  })

  it("headless libraries are all RSC compatible", () => {
    const headless = LIBRARIES.filter((l) => l.category === "headless")
    for (const lib of headless) {
      expect(lib.rscCompatible, `${lib.slug} should be RSC compatible`).toBe(true)
    }
  })
})

// ─── Styling Solutions ────────────────────────────────────────────────────────

describe("STYLING_SOLUTIONS", () => {
  it("has 6 styling solutions", () => {
    expect(STYLING_SOLUTIONS).toHaveLength(6)
  })

  it("all styling slugs are unique", () => {
    const slugs = STYLING_SOLUTIONS.map((s) => s.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it("runtime CSS-in-JS solutions are NOT RSC compatible", () => {
    const emotion = STYLING_SOLUTIONS.find((s) => s.slug === "emotion")
    expect(emotion?.rscCompatible).toBe(false)
    expect(emotion?.hasRuntime).toBe(true)
  })

  it("zero-runtime solutions are RSC compatible", () => {
    const zeroRuntime = STYLING_SOLUTIONS.filter((s) => s.category === "zero-runtime-css-in-js")
    for (const s of zeroRuntime) {
      expect(s.rscCompatible, `${s.slug} should be RSC compatible`).toBe(true)
      expect(s.hasRuntime, `${s.slug} should have no runtime`).toBe(false)
    }
  })
})

// ─── Pairings ─────────────────────────────────────────────────────────────────

describe("PAIRINGS", () => {
  it("all pairings reference valid library slugs", () => {
    for (const pairing of PAIRINGS) {
      expect(
        librarySlugs.has(pairing.library),
        `Pairing references unknown library: "${pairing.library}"`
      ).toBe(true)
    }
  })

  it("all pairings reference valid styling slugs", () => {
    for (const pairing of PAIRINGS) {
      expect(
        stylingSlugs.has(pairing.styling),
        `Pairing references unknown styling: "${pairing.styling}"`
      ).toBe(true)
    }
  })

  it("all supportedModes contain only valid rendering modes", () => {
    for (const pairing of PAIRINGS) {
      for (const mode of pairing.supportedModes) {
        expect(
          VALID_RENDERING_MODES.has(mode),
          `${pairing.library}+${pairing.styling}: invalid mode "${mode}"`
        ).toBe(true)
      }
    }
  })

  it("RSC-incompatible styling pairings do not include cached/streaming modes", () => {
    const emotionPairings = PAIRINGS.filter((p) => p.styling === "emotion")
    for (const pairing of emotionPairings) {
      expect(
        pairing.supportedModes,
        `${pairing.library}+emotion should not support cached mode`
      ).not.toContain("cached")
      expect(
        pairing.supportedModes,
        `${pairing.library}+emotion should not support streaming mode`
      ).not.toContain("streaming")
      expect(pairing.note, `${pairing.library}+emotion must have an explanatory note`).toBeTruthy()
    }
  })

  it("MUI pairings do not include cached/streaming modes", () => {
    const muiPairings = PAIRINGS.filter((p) => p.library === "mui")
    for (const pairing of muiPairings) {
      expect(pairing.supportedModes).not.toContain("cached")
      expect(pairing.supportedModes).not.toContain("streaming")
    }
  })

  it("support level is full, partial, or none", () => {
    for (const pairing of PAIRINGS) {
      expect(["full", "partial", "none"]).toContain(pairing.support)
    }
  })

  it("partial pairings have an explanatory note", () => {
    const partial = PAIRINGS.filter((p) => p.support === "partial")
    for (const pairing of partial) {
      expect(
        pairing.note,
        `${pairing.library}+${pairing.styling} is partial but missing a note`
      ).toBeTruthy()
    }
  })

  it("no duplicate library+styling pairs", () => {
    const keys = PAIRINGS.map((p) => `${p.library}+${p.styling}`)
    expect(new Set(keys).size).toBe(keys.length)
  })
})

// ─── Design Systems ───────────────────────────────────────────────────────────

describe("DESIGN_SYSTEMS", () => {
  it("has 9 design systems", () => {
    expect(DESIGN_SYSTEMS).toHaveLength(9)
  })

  it("all design system slugs are unique", () => {
    const slugs = DESIGN_SYSTEMS.map((d) => d.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it("includes the initial material-2 system", () => {
    const m2 = DESIGN_SYSTEMS.find((d) => d.slug === "material-2")
    expect(m2).toBeDefined()
    expect(m2?.creator).toBe("Google")
  })

  it("high-contrast system claims WCAG AAA", () => {
    const hc = DESIGN_SYSTEMS.find((d) => d.slug === "high-contrast")
    expect(hc?.wcag).toBe("AAA")
  })

  it("all systems have positive token counts", () => {
    for (const ds of DESIGN_SYSTEMS) {
      expect(ds.tokenCount, `${ds.slug}: tokenCount`).toBeGreaterThan(0)
    }
  })
})

// ─── Perf Benchmarks ──────────────────────────────────────────────────────────

describe("PERF_BENCHMARKS", () => {
  it("all benchmarks reference valid library slugs", () => {
    for (const bench of PERF_BENCHMARKS) {
      expect(librarySlugs.has(bench.library), `Unknown library: ${bench.library}`).toBe(true)
    }
  })

  it("all benchmarks reference valid rendering modes", () => {
    for (const bench of PERF_BENCHMARKS) {
      expect(VALID_RENDERING_MODES.has(bench.renderingMode)).toBe(true)
    }
  })

  it("benchmark numeric fields are non-negative", () => {
    for (const bench of PERF_BENCHMARKS) {
      const key = `${bench.library}+${bench.styling}/${bench.renderingMode}`
      expect(bench.jsLibraryGzip, `${key}: jsLibraryGzip`).toBeGreaterThanOrEqual(0)
      expect(bench.baselineLCP, `${key}: baselineLCP`).toBeGreaterThanOrEqual(0)
      expect(bench.baselineCLS, `${key}: baselineCLS`).toBeGreaterThanOrEqual(0)
    }
  })
})
