import { describe, it, expect, beforeAll } from "vitest"
import { readFileSync } from "node:fs"
import { resolve, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { assertValidDss } from "@mattduggan/schema"
import { generateVarsCss, generateTailwindCss, generateTokensJson } from "./generate-theme.ts"
import type { DssFileType as DssFile } from "@mattduggan/schema"

const __dirname = dirname(fileURLToPath(import.meta.url))
const DSS_PATH = resolve(__dirname, "design-systems/material-3.dss.json")

let dss: DssFile
let varsCss: string
let tailwindCss: string
let tokensJson: string

beforeAll(() => {
  const raw = JSON.parse(readFileSync(DSS_PATH, "utf8"))
  dss = assertValidDss(raw, DSS_PATH)
  varsCss     = generateVarsCss(dss)
  tailwindCss = generateTailwindCss(dss)
  tokensJson  = generateTokensJson(dss)
})

// ─── vars.css — structure ─────────────────────────────────────────────────────

describe("generateVarsCss — structure", () => {
  it("contains a :root block", () => {
    expect(varsCss).toContain(":root {")
  })

  it("contains a [data-theme=\"dark\"] block", () => {
    expect(varsCss).toContain('[data-theme="dark"] {')
  })

  it("contains @media blocks for medium and expanded breakpoints", () => {
    expect(varsCss).toContain("@media (min-width: 600px)")
    expect(varsCss).toContain("@media (min-width: 840px)")
  })

  it("does NOT contain a @media block for the compact breakpoint (no minWidth)", () => {
    // compact has no minWidth — it's the mobile-first default
    expect(varsCss).not.toContain("@media (min-width: 0px)")
  })
})

// ─── vars.css — colors ────────────────────────────────────────────────────────

describe("generateVarsCss — colors", () => {
  it("emits the 6 seed colors as explicit hex", () => {
    expect(varsCss).toContain("--colors-primary-40: #6750A4;")
    expect(varsCss).toContain("--colors-secondary-40: #625B71;")
    expect(varsCss).toContain("--colors-tertiary-40: #7D5260;")
    expect(varsCss).toContain("--colors-error-40: #BA1A1A;")
    expect(varsCss).toContain("--colors-neutral-40: #605D62;")
    expect(varsCss).toContain("--colors-neutral-variant-40: #605D66;")
  })

  it("emits derived tones as oklch relative color expressions", () => {
    expect(varsCss).toContain(
      "--colors-primary-80: oklch(from var(--colors-primary-40) 0.80 c h);"
    )
    expect(varsCss).toContain(
      "--colors-primary-10: oklch(from var(--colors-primary-40) 0.10 c h);"
    )
    expect(varsCss).toContain(
      "--colors-neutral-87: oklch(from var(--colors-neutral-40) 0.87 c h);"
    )
  })

  it("replaces {token.refs} with var() — no raw braces left in color values", () => {
    const colorLines = varsCss
      .split("\n")
      .filter(l => l.trim().startsWith("--colors-"))
    for (const line of colorLines) {
      // Raw {ref} should not appear in the emitted value
      expect(line, `Unresolved ref in: ${line}`).not.toMatch(/:\s*\{/)
    }
  })
})

// ─── vars.css — palette ───────────────────────────────────────────────────────

describe("generateVarsCss — palette", () => {
  it("emits primary light as a CSS var reference to the color scale", () => {
    // Light mode: primary-40 is the M3 primary role
    expect(varsCss).toContain("--palette-primary: var(--colors-primary-40);")
  })

  it("dark mode overrides primary to primary-80", () => {
    const darkBlock = varsCss.slice(varsCss.indexOf('[data-theme="dark"]'))
    expect(darkBlock).toContain("--palette-primary: var(--colors-primary-80);")
  })

  it("all 48 palette roles appear in :root", () => {
    const rootBlock = varsCss.slice(
      varsCss.indexOf(":root {"),
      varsCss.indexOf('[data-theme="dark"]')
    )
    const paletteRoles = Object.keys(dss.tokens.palette).filter(k => !k.startsWith("$"))
    for (const role of paletteRoles) {
      expect(rootBlock, `missing --palette-${role} in :root`).toContain(`--palette-${role}:`)
    }
  })

  it("all 48 palette roles appear in [data-theme=\"dark\"]", () => {
    const darkBlock = varsCss.slice(varsCss.indexOf('[data-theme="dark"]'))
    const paletteRoles = Object.keys(dss.tokens.palette).filter(k => !k.startsWith("$"))
    for (const role of paletteRoles) {
      expect(darkBlock, `missing --palette-${role} in dark`).toContain(`--palette-${role}:`)
    }
  })

  it("does NOT emit --palette-primary-light or --palette-primary-dark (no mode suffix)", () => {
    expect(varsCss).not.toContain("--palette-primary-light:")
    expect(varsCss).not.toContain("--palette-primary-dark:")
  })
})

// ─── vars.css — other token sections ─────────────────────────────────────────

describe("generateVarsCss — token sections", () => {
  it("emits elevation shadows as box-shadow strings", () => {
    expect(varsCss).toContain("--elevation-level0: none;")
    // level1 should be a multi-layer box-shadow string (contains offset values)
    const level1Line = varsCss.split("\n").find(l => l.includes("--elevation-level1:"))
    expect(level1Line).toBeTruthy()
    expect(level1Line).not.toContain("$value")
    expect(level1Line).toMatch(/\d+px/)
  })

  it("emits typography composites as individual sub-property vars", () => {
    expect(varsCss).toContain("--typescale-display-large-font-size: 57px;")
    expect(varsCss).toContain("--typescale-display-large-font-weight: 400;")
    expect(varsCss).toContain("--typescale-display-large-line-height: 64px;")
    // font-family should be resolved from {typeface.brand}
    expect(varsCss).toContain(
      "--typescale-display-large-font-family: var(--typeface-brand);"
    )
  })

  it("emits dimension tokens with px suffix for numeric values", () => {
    expect(varsCss).toContain("--layout-page-margin: 16px;")
    expect(varsCss).toContain("--shape-corner-none: 0px;")
    expect(varsCss).toContain("--shape-corner-extra-small: 4px;")
  })

  it("emits motion tokens", () => {
    expect(varsCss).toContain("--motion-easing-standard: cubic-bezier(0.2, 0, 0, 1);")
    expect(varsCss).toContain("--motion-duration-short1: 50ms;")
  })

  it("emits state layer opacities as raw numbers", () => {
    expect(varsCss).toContain("--state-hover-opacity: 0.08;")
  })
})

// ─── vars.css — @media responsive ────────────────────────────────────────────

describe("generateVarsCss — responsive", () => {
  it("overrides page-margin at medium breakpoint (600px)", () => {
    const medBlock = varsCss.slice(varsCss.indexOf("@media (min-width: 600px)"))
    expect(medBlock).toContain("--layout-page-margin: 24px;")
  })

  it("overrides gutter at expanded breakpoint (840px)", () => {
    const expBlock = varsCss.slice(varsCss.indexOf("@media (min-width: 840px)"))
    expect(expBlock).toContain("--layout-gutter: 24px;")
  })
})

// ─── tailwind.css ─────────────────────────────────────────────────────────────

describe("generateTailwindCss", () => {
  it("opens with @theme {", () => {
    expect(tailwindCss).toContain("@theme {")
  })

  it("maps palette roles to --color-* Tailwind vars", () => {
    expect(tailwindCss).toContain("--color-primary: var(--palette-primary);")
    expect(tailwindCss).toContain("--color-on-primary: var(--palette-on-primary);")
    expect(tailwindCss).toContain("--color-surface: var(--palette-surface);")
  })

  it("maps shape corners to --radius-*", () => {
    expect(tailwindCss).toContain("--radius-none: 0px;")
    expect(tailwindCss).toContain("--radius-extra-small: 4px;")
    expect(tailwindCss).toContain("--radius-full: 9999px;")
  })

  it("maps typeface to --font-*", () => {
    expect(tailwindCss).toContain("--font-brand: Roboto;")
    expect(tailwindCss).toContain("--font-plain: Roboto;")
  })

  it("maps elevation to --shadow-*", () => {
    expect(tailwindCss).toContain("--shadow-level0: none;")
    const level1Line = tailwindCss.split("\n").find(l => l.includes("--shadow-level1:"))
    expect(level1Line).toBeTruthy()
    expect(level1Line).toMatch(/\d+px/)
  })

  it("maps motion easing to --ease-* and duration to --duration-*", () => {
    expect(tailwindCss).toContain("--ease-standard: cubic-bezier(0.2, 0, 0, 1);")
    expect(tailwindCss).toContain("--duration-short1: 50ms;")
  })
})

// ─── tokens.json ──────────────────────────────────────────────────────────────

describe("generateTokensJson", () => {
  it("is valid JSON", () => {
    expect(() => JSON.parse(tokensJson)).not.toThrow()
  })

  it("contains the colors section with $value/$type entries", () => {
    const parsed = JSON.parse(tokensJson)
    expect(parsed).toHaveProperty("colors")
    expect(parsed.colors["primary-40"].$value).toBe("#6750A4")
    expect(parsed.colors["primary-40"].$type).toBe("color")
  })

  it("preserves palette mode tokens", () => {
    const parsed = JSON.parse(tokensJson)
    expect(parsed.palette.primary.light.$value).toBe("{colors.primary-40}")
    expect(parsed.palette.primary.dark.$value).toBe("{colors.primary-80}")
  })

  it("does NOT inline token references (raw {refs} preserved)", () => {
    const parsed = JSON.parse(tokensJson)
    expect(parsed.palette.primary.light.$value).toContain("{")
  })
})
