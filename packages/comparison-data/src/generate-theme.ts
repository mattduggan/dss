/**
 * DSS → CSS/Tailwind/JSON theme generator.
 *
 * Intentionally bypasses Style Dictionary's value-inlining pipeline.
 * We want CSS cascade: `oklch(from var(--colors-primary-40) 0.80 c h)`,
 * not inlined hex. All {token.refs} are replaced with var(--css-var-name).
 */

import type { DssFileType as DssFile } from "@mattduggan/schema"

// ─── Types ────────────────────────────────────────────────────────────────────

type TokenRecord = { $value: unknown; $type: string; $responsive?: Record<string, string | number> }
type ShadowLayer = { offsetX: string; offsetY: string; blur: string; spread: string; color: string; inset: boolean }
type ShadowValue  = ShadowLayer[] | "none"
type TypographyValue = { fontFamily: string; fontSize: string; fontWeight: string; lineHeight: string; letterSpacing: string }

export interface GeneratedTheme {
  varsCss:     string   // dist/themes/[slug]/vars.css
  tailwindCss: string   // dist/themes/[slug]/tailwind.css
  tokensJson:  string   // dist/themes/[slug]/tokens.json
}

// ─── CSS var naming ───────────────────────────────────────────────────────────

/** ["shape", "corner", "extra-small"] → "--shape-corner-extra-small" */
function toVar(segments: string[]): string {
  return `--${segments.join("-")}`
}

// ─── Build complete token path → CSS var name map ─────────────────────────────
//
// Palette entries get special treatment: `palette.on-primary.light` and
// `palette.on-primary.dark` both map to `--palette-on-primary`.
// Style Dictionary would want to emit --palette-on-primary-light; we split modes instead.

function buildVarMap(tokens: DssFile["tokens"]): Map<string, string> {
  const map = new Map<string, string>()

  function walk(obj: Record<string, unknown>, segments: string[]) {
    for (const [key, val] of Object.entries(obj)) {
      if (key.startsWith("$")) continue
      const next = [...segments, key]
      if (val !== null && typeof val === "object" && !Array.isArray(val)) {
        if ("$value" in (val as object)) {
          map.set(next.join("."), toVar(next))
        } else {
          walk(val as Record<string, unknown>, next)
        }
      }
    }
  }

  // All sections except palette — tokens map directly to their path-as-var
  for (const section of ["colors", "typeface", "typescale", "shape", "elevation", "motion", "state", "layout"] as const) {
    walk(tokens[section] as Record<string, unknown>, [section])
  }

  // Palette: both .light and .dark resolve to the same role-level var
  for (const role of Object.keys(tokens.palette)) {
    if (role.startsWith("$")) continue
    map.set(`palette.${role}.light`, `--palette-${role}`)
    map.set(`palette.${role}.dark`,  `--palette-${role}`)
  }

  return map
}

// ─── Reference substitution ───────────────────────────────────────────────────

/**
 * Replace every {path.to.token} in `value` with var(--css-var-name).
 * Works for standalone refs and refs embedded in CSS expressions
 * e.g. `oklch(from {colors.primary-40} 0.80 c h)` →
 *      `oklch(from var(--colors-primary-40) 0.80 c h)`
 */
function resolveRefs(value: string, varMap: Map<string, string>): string {
  return value.replace(/\{([^}]+)\}/g, (match, ref: string) => {
    const v = varMap.get(ref)
    if (!v) {
      process.stderr.write(`  warn: unresolved token ref {${ref}}\n`)
      return match
    }
    return `var(${v})`
  })
}

// ─── Token → CSS declaration lines ───────────────────────────────────────────

function tokenToLines(
  varName: string,
  token: TokenRecord,
  varMap: Map<string, string>
): string[] {
  const { $value, $type } = token

  switch ($type) {
    case "color":
      return [`  ${varName}: ${resolveRefs($value as string, varMap)};`]

    case "dimension": {
      const raw = $value as string | number
      const css = typeof raw === "number" ? `${raw}px` : raw
      return [`  ${varName}: ${css};`]
    }

    case "fontFamily":
      return [`  ${varName}: ${$value as string};`]

    case "number":
      return [`  ${varName}: ${$value as number};`]

    case "duration":
      return [`  ${varName}: ${$value as string};`]

    case "cubicBezier":
      return [`  ${varName}: ${$value as string};`]

    case "shadow": {
      const sv = $value as ShadowValue
      if (sv === "none") return [`  ${varName}: none;`]
      const str = (sv as ShadowLayer[])
        .map(l => [l.offsetX, l.offsetY, l.blur, l.spread, l.color, l.inset ? "inset" : ""]
          .filter(Boolean).join(" "))
        .join(", ")
      return [`  ${varName}: ${str};`]
    }

    case "typography": {
      const t = $value as TypographyValue
      return [
        `  ${varName}-font-family: ${resolveRefs(t.fontFamily, varMap)};`,
        `  ${varName}-font-size: ${t.fontSize};`,
        `  ${varName}-font-weight: ${t.fontWeight};`,
        `  ${varName}-line-height: ${t.lineHeight};`,
        `  ${varName}-letter-spacing: ${t.letterSpacing};`,
      ]
    }

    default:
      return [`  ${varName}: ${$value as string};`]
  }
}

// ─── Walk a token group → collect declaration lines ───────────────────────────

function collectDecls(
  obj: Record<string, unknown>,
  segments: string[],
  varMap: Map<string, string>
): string[] {
  const lines: string[] = []
  for (const [key, val] of Object.entries(obj)) {
    if (key.startsWith("$")) continue
    const next = [...segments, key]
    if (val !== null && typeof val === "object" && !Array.isArray(val)) {
      if ("$value" in (val as object)) {
        lines.push(...tokenToLines(toVar(next), val as TokenRecord, varMap))
      } else {
        lines.push(...collectDecls(val as Record<string, unknown>, next, varMap))
      }
    }
  }
  return lines
}

// ─── generateVarsCss ─────────────────────────────────────────────────────────

export function generateVarsCss(dss: DssFile): string {
  const varMap = buildVarMap(dss.tokens)
  const out: string[] = []

  out.push(`/* ═══════════════════════════════════════════════════════════════ */`)
  out.push(`/* ${dss.meta.name} (${dss.meta.slug})                           */`)
  out.push(`/* Generated from ${dss.meta.slug}.dss.json — DO NOT EDIT        */`)
  out.push(`/* ═══════════════════════════════════════════════════════════════ */`)
  out.push("")

  // ── :root ─────────────────────────────────────────────────────────────────
  out.push(":root {")

  const sectionComments: Record<string, string> = {
    colors:    "color scales — seeds + derived tones",
    typeface:  "typeface",
    typescale: "type scale",
    shape:     "shape",
    elevation: "elevation",
    motion:    "motion",
    state:     "state layer opacities",
    layout:    "layout",
  }

  for (const [section, label] of Object.entries(sectionComments)) {
    const decls = collectDecls(
      dss.tokens[section as keyof DssFile["tokens"]] as Record<string, unknown>,
      [section],
      varMap
    )
    if (decls.length === 0) continue
    out.push(`  /* ── ${label} ── */`)
    out.push(...decls)
    out.push("")
  }

  // Palette — light mode
  out.push("  /* ── palette — light mode ── */")
  for (const [role, modeTokens] of Object.entries(dss.tokens.palette)) {
    if (role.startsWith("$")) continue
    const mt = modeTokens as { light: TokenRecord; dark: TokenRecord }
    const lightVal = resolveRefs(mt.light.$value as string, varMap)
    out.push(`  --palette-${role}: ${lightVal};`)
  }

  out.push("}")
  out.push("")

  // ── [data-theme="dark"] ───────────────────────────────────────────────────
  out.push(`[data-theme="dark"] {`)
  out.push("  /* ── palette — dark mode ── */")
  for (const [role, modeTokens] of Object.entries(dss.tokens.palette)) {
    if (role.startsWith("$")) continue
    const mt = modeTokens as { light: TokenRecord; dark: TokenRecord }
    const darkVal = resolveRefs(mt.dark.$value as string, varMap)
    out.push(`  --palette-${role}: ${darkVal};`)
  }
  out.push("}")
  out.push("")

  // ── @media — responsive layout overrides ──────────────────────────────────
  const layoutEntries = Object.entries(dss.tokens.layout).filter(
    ([k, v]) => !k.startsWith("$") && typeof v !== "string" && (v as TokenRecord).$responsive
  ) as Array<[string, TokenRecord]>

  if (layoutEntries.length > 0) {
    // Group by breakpoint name
    const byBp = new Map<string, string[]>()
    for (const [key, token] of layoutEntries) {
      const cssVal = (raw: string | number): string =>
        token.$type === "dimension" && typeof raw === "number" ? `${raw}px` : String(raw)
      for (const [bp, val] of Object.entries(token.$responsive!)) {
        if (!byBp.has(bp)) byBp.set(bp, [])
        byBp.get(bp)!.push(`    --layout-${key}: ${cssVal(val)};`)
      }
    }

    // Emit in order they appear in breakpoints
    for (const [bpName, bpConfig] of Object.entries(dss.breakpoints)) {
      const decls = byBp.get(bpName)
      if (!decls) continue
      if (bpConfig.minWidth === undefined) continue  // mobile-first default, skip
      out.push(`@media (min-width: ${bpConfig.minWidth}px) {`)
      out.push("  :root {")
      out.push(...decls)
      out.push("  }")
      out.push("}")
      out.push("")
    }
  }

  return out.join("\n")
}

// ─── generateTailwindCss ─────────────────────────────────────────────────────

export function generateTailwindCss(dss: DssFile): string {
  const out: string[] = []
  out.push(`/* ${dss.meta.name} — Tailwind v4 @theme */`)
  out.push(`/* Import after your base styles — references vars from vars.css */`)
  out.push("")
  out.push("@theme {")

  // Colors — map palette semantic roles to Tailwind color scale
  out.push("  /* palette roles */")
  for (const role of Object.keys(dss.tokens.palette)) {
    if (role.startsWith("$")) continue
    out.push(`  --color-${role}: var(--palette-${role});`)
  }

  out.push("")
  out.push("  /* shape — border-radius */")
  for (const [name, token] of Object.entries(dss.tokens.shape.corner)) {
    if (name.startsWith("$")) continue
    const t = token as TokenRecord
    const raw = t.$value as string | number
    const css = typeof raw === "number" ? `${raw}px` : raw
    out.push(`  --radius-${name}: ${css};`)
  }

  out.push("")
  out.push("  /* typeface */")
  for (const [name, token] of Object.entries(dss.tokens.typeface)) {
    if (name.startsWith("$")) continue
    const t = token as TokenRecord
    if (t.$type === "fontFamily") {
      out.push(`  --font-${name}: ${t.$value as string};`)
    }
  }

  out.push("")
  out.push("  /* elevation — shadows */")
  for (const [name, token] of Object.entries(dss.tokens.elevation)) {
    if (name.startsWith("$")) continue
    const t = token as TokenRecord
    const sv = t.$value as ShadowValue
    if (sv === "none") {
      out.push(`  --shadow-${name}: none;`)
    } else {
      const str = (sv as ShadowLayer[])
        .map(l => [l.offsetX, l.offsetY, l.blur, l.spread, l.color, l.inset ? "inset" : ""]
          .filter(Boolean).join(" "))
        .join(", ")
      out.push(`  --shadow-${name}: ${str};`)
    }
  }

  out.push("")
  out.push("  /* motion */")
  for (const [name, token] of Object.entries(dss.tokens.motion.easing)) {
    if (name.startsWith("$")) continue
    out.push(`  --ease-${name}: ${(token as TokenRecord).$value as string};`)
  }
  for (const [name, token] of Object.entries(dss.tokens.motion.duration)) {
    if (name.startsWith("$")) continue
    out.push(`  --duration-${name}: ${(token as TokenRecord).$value as string};`)
  }

  out.push("}")
  return out.join("\n")
}

// ─── generateTokensJson ───────────────────────────────────────────────────────

/** Raw DTCG JSON passthrough — just the tokens section from the DSS. */
export function generateTokensJson(dss: DssFile): string {
  return JSON.stringify(dss.tokens, null, 2)
}

// ─── Top-level entry ──────────────────────────────────────────────────────────

export function generateTheme(dss: DssFile): GeneratedTheme {
  return {
    varsCss:     generateVarsCss(dss),
    tailwindCss: generateTailwindCss(dss),
    tokensJson:  generateTokensJson(dss),
  }
}
