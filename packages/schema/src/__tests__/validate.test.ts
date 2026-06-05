import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { resolve, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import type { z } from "zod"
import { validateDss, validateAdapter } from "../validate.ts"
import type { ValidateResult } from "../validate.ts"
import type { ColorToken, DimensionToken } from "../schema.ts"

const __dirname = dirname(fileURLToPath(import.meta.url))

// ─── Load real fixtures ───────────────────────────────────────────────────────

const DSS_PATH = resolve(
  __dirname,
  "../../../comparison-data/src/design-systems/material-3.dss.json"
)
const m3 = JSON.parse(readFileSync(DSS_PATH, "utf8"))

// ─── Helper: assert failure and return errors ─────────────────────────────────
// Narrows ValidateResult to the failure branch so TypeScript can see .errors.

function expectFailure(result: ValidateResult<unknown>): string[] {
  expect(result.ok).toBe(false)
  if (!result.ok) return result.errors
  throw new Error("Expected validation to fail but it succeeded")
}

// ─── Valid DSS ────────────────────────────────────────────────────────────────

describe("validateDss — valid", () => {
  it("accepts the complete material-3.dss.json", () => {
    const result = validateDss(m3)
    if (!result.ok) console.error("Validation errors:", result.errors)
    expect(result.ok).toBe(true)
  })

  it("parsed data has expected meta fields", () => {
    const result = validateDss(m3)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.data.meta.slug).toBe("material-3")
    expect(result.data.meta.wcag).toBe("AA")
    expect(result.data.meta.creator).toBe("Google")
  })

  it("parsed data has all 9 token sections", () => {
    const result = validateDss(m3)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const keys = Object.keys(result.data.tokens)
    expect(keys).toContain("colors")
    expect(keys).toContain("palette")
    expect(keys).toContain("typeface")
    expect(keys).toContain("typescale")
    expect(keys).toContain("shape")
    expect(keys).toContain("elevation")
    expect(keys).toContain("motion")
    expect(keys).toContain("state")
    expect(keys).toContain("layout")
  })

  it("colors section has 6 seeds (hex) and 83 derived (oklch)", () => {
    const result = validateDss(m3)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const colors = result.data.tokens.colors
    // catchall infers string | ColorToken; filter $description key and cast
    const entries = Object.entries(colors).filter(
      ([k, v]) => !k.startsWith("$") && typeof v !== "string"
    ) as Array<[string, z.infer<typeof ColorToken>]>
    const seeds = entries.filter(([, v]) => !v.$value.includes("oklch"))
    const derived = entries.filter(([, v]) => v.$value.includes("oklch"))
    expect(seeds).toHaveLength(6)
    expect(derived).toHaveLength(83)
  })

  it("palette roles all have light and dark variants", () => {
    const result = validateDss(m3)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const palette = result.data.tokens.palette
    for (const [key, role] of Object.entries(palette)) {
      if (key.startsWith("$")) continue
      expect(role, `palette.${key} missing light`).toHaveProperty("light")
      expect(role, `palette.${key} missing dark`).toHaveProperty("dark")
    }
  })

  it("all 31 components parse successfully", () => {
    const result = validateDss(m3)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(Object.keys(result.data.components)).toHaveLength(31)
  })

  it("every component has at least one rule", () => {
    const result = validateDss(m3)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    for (const [id, comp] of Object.entries(result.data.components)) {
      expect(comp.rules.length, `${id} has no rules`).toBeGreaterThan(0)
    }
  })

  it("every component has accessibility.wcag entries", () => {
    const result = validateDss(m3)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    for (const [id, comp] of Object.entries(result.data.components)) {
      expect(comp.accessibility.wcag.length, `${id} has no wcag entries`).toBeGreaterThan(0)
    }
  })

  it("$responsive breakpoint keys match defined breakpoints", () => {
    const result = validateDss(m3)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const bpKeys = new Set(Object.keys(result.data.breakpoints))
    const layout = result.data.tokens.layout
    // catchall infers string | DimensionToken; filter and cast
    const entries = Object.entries(layout).filter(
      ([k, v]) => !k.startsWith("$") && typeof v !== "string"
    ) as Array<[string, z.infer<typeof DimensionToken>]>
    for (const [, token] of entries) {
      if (token.$responsive) {
        for (const bp of Object.keys(token.$responsive)) {
          expect(bpKeys.has(bp), `$responsive key "${bp}" not in breakpoints`).toBe(true)
        }
      }
    }
  })

  it("adaptation breakpoints match defined breakpoints", () => {
    const result = validateDss(m3)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const bpKeys = new Set(Object.keys(result.data.breakpoints))
    for (const [id, comp] of Object.entries(result.data.components)) {
      for (const adaptation of comp.adaptations ?? []) {
        expect(
          bpKeys.has(adaptation.breakpoint),
          `${id}.adaptations[].breakpoint "${adaptation.breakpoint}" not in breakpoints`
        ).toBe(true)
      }
    }
  })
})

// ─── Invalid DSS fixtures ─────────────────────────────────────────────────────

describe("validateDss — invalid", () => {
  it("rejects a non-object input", () => {
    expect(validateDss(null).ok).toBe(false)
    expect(validateDss("string").ok).toBe(false)
    expect(validateDss(42).ok).toBe(false)
  })

  it("rejects missing required meta fields", () => {
    const bad = structuredClone(m3)
    delete bad.meta.slug
    const errors = expectFailure(validateDss(bad))
    expect(errors.some((e: string) => e.includes("slug"))).toBe(true)
  })

  it("rejects invalid meta.slug (uppercase)", () => {
    const bad = structuredClone(m3)
    bad.meta.slug = "Material-3"
    const errors = expectFailure(validateDss(bad))
    expect(errors.some((e: string) => e.includes("slug"))).toBe(true)
  })

  it("rejects invalid meta.wcag value", () => {
    const bad = structuredClone(m3)
    bad.meta.wcag = "AAA+"
    expect(validateDss(bad).ok).toBe(false)
  })

  it("rejects missing tokens section", () => {
    const bad = structuredClone(m3)
    delete bad.tokens
    expect(validateDss(bad).ok).toBe(false)
  })

  it("rejects missing palette section", () => {
    const bad = structuredClone(m3)
    delete bad.tokens.palette
    expect(validateDss(bad).ok).toBe(false)
  })

  it("rejects a palette role missing the dark variant", () => {
    const bad = structuredClone(m3)
    delete bad.tokens.palette.primary.dark
    const errors = expectFailure(validateDss(bad))
    expect(errors.some((e: string) => e.includes("dark"))).toBe(true)
  })

  it("rejects a malformed duration token", () => {
    const bad = structuredClone(m3)
    bad.tokens.motion.duration["short1"].$value = "50" // missing 'ms'
    const errors = expectFailure(validateDss(bad))
    expect(errors.some((e: string) => e.includes("ms"))).toBe(true)
  })

  it("rejects a malformed cubicBezier token", () => {
    const bad = structuredClone(m3)
    bad.tokens.motion.easing["standard"].$value = "ease-in-out"
    const errors = expectFailure(validateDss(bad))
    expect(
      errors.some((e: string) => e.includes("cubicBezier") || e.includes("cubic-bezier"))
    ).toBe(true)
  })

  it("rejects duplicate rule ids within a component", () => {
    const bad = structuredClone(m3)
    bad.components.button.rules.push({ ...bad.components.button.rules[0] })
    const errors = expectFailure(validateDss(bad))
    expect(errors.some((e: string) => e.includes("Duplicate rule id"))).toBe(true)
  })

  it("rejects duplicate guideline pattern ids", () => {
    const bad = structuredClone(m3)
    bad.guidelines.patterns.push({ ...bad.guidelines.patterns[0] })
    const errors = expectFailure(validateDss(bad))
    expect(errors.some((e: string) => e.includes("Duplicate id"))).toBe(true)
  })

  it("rejects $responsive keys that aren't in breakpoints", () => {
    const bad = structuredClone(m3)
    bad.tokens.layout["page-margin"].$responsive["xlarge"] = 32
    const errors = expectFailure(validateDss(bad))
    expect(errors.some((e: string) => e.includes("xlarge"))).toBe(true)
  })

  it("rejects adaptation breakpoints that aren't in breakpoints", () => {
    const bad = structuredClone(m3)
    bad.components.navigation.adaptations[0].breakpoint = "xl"
    const errors = expectFailure(validateDss(bad))
    expect(errors.some((e: string) => e.includes("xl"))).toBe(true)
  })

  it("rejects a broken token reference in colors", () => {
    const bad = structuredClone(m3)
    bad.tokens.colors["primary-80"].$value = "oklch(from {colors.nonexistent-40} 0.80 c h)"
    const errors = expectFailure(validateDss(bad))
    expect(errors.some((e: string) => e.includes("nonexistent-40"))).toBe(true)
  })

  it("rejects a broken token reference in palette", () => {
    const bad = structuredClone(m3)
    bad.tokens.palette.primary.light.$value = "{colors.does-not-exist}"
    const errors = expectFailure(validateDss(bad))
    expect(errors.some((e: string) => e.includes("does-not-exist"))).toBe(true)
  })
})

// ─── Library adapter ──────────────────────────────────────────────────────────

describe("validateAdapter", () => {
  const validAdapter = {
    id: "base-ui-tailwind",
    library: "base-ui",
    styling: "tailwind",
    components: {
      button: {
        importPath: "#/components/library-demos/base-ui/with-tailwind.tsx",
        exportName: "ThemedButton",
        propMapping: { label: "children" },
      },
      card: {
        importPath: "#/components/library-demos/base-ui/with-tailwind.tsx",
        exportName: "SurfaceCard",
      },
    },
  }

  it("accepts a valid adapter", () => {
    expect(validateAdapter(validAdapter).ok).toBe(true)
  })

  it("rejects an id with wrong format", () => {
    const bad = { ...validAdapter, id: "baseui" }
    expect(validateAdapter(bad).ok).toBe(false)
  })

  it("rejects a component entry missing exportName", () => {
    const bad = structuredClone(validAdapter)
    delete (bad.components.button as Partial<typeof bad.components.button>).exportName
    expect(validateAdapter(bad).ok).toBe(false)
  })
})
