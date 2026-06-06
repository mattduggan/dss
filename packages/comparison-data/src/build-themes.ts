/**
 * Build script: reads every .dss.json in design-systems/, validates, generates,
 * and writes dist/themes/[slug]/{vars.css, tailwind.css, tokens.json}.
 *
 * Usage:
 *   pnpm --filter=@mattduggan/comparison-data build:themes
 *   tsx src/build-themes.ts [--slug material-3]   # build a single design system
 */

import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs"
import { resolve, join, dirname, basename } from "node:path"
import { fileURLToPath } from "node:url"
import { assertValidDss } from "@mattduggan/schema"
import { generateTheme } from "./generate-theme.ts"

const __dirname = dirname(fileURLToPath(import.meta.url))
const DSS_DIR  = resolve(__dirname, "design-systems")
const DIST_DIR = resolve(__dirname, "../dist/themes")

// Optional: build only one design system (--slug material-3)
const slugArg = (() => {
  const i = process.argv.indexOf("--slug")
  return i !== -1 ? process.argv[i + 1] : null
})()

// ─── Find .dss.json files ─────────────────────────────────────────────────────

const dssFiles = readdirSync(DSS_DIR)
  .filter((f: string) => f.endsWith(".dss.json"))
  .filter((f: string) => slugArg ? f === `${slugArg}.dss.json` : true)
  .map((f: string) => join(DSS_DIR, f))

if (dssFiles.length === 0) {
  const target = slugArg ? `"${slugArg}.dss.json"` : "any .dss.json"
  console.error(`No ${target} found in ${DSS_DIR}`)
  process.exit(1)
}

// ─── Build each ───────────────────────────────────────────────────────────────

let built = 0
let failed = 0

for (const filePath of dssFiles) {
  const fileName = basename(filePath)
  process.stdout.write(`Building ${fileName}… `)

  let raw: unknown
  try {
    raw = JSON.parse(readFileSync(filePath, "utf8"))
  } catch (err) {
    console.error(`\n  ✗ JSON parse error: ${(err as Error).message}`)
    failed++
    continue
  }

  let dss
  try {
    dss = assertValidDss(raw, filePath)
  } catch (err) {
    console.error(`\n  ✗ Validation failed:\n${(err as Error).message}`)
    failed++
    continue
  }

  const { slug } = dss.meta
  const outDir = join(DIST_DIR, slug)
  mkdirSync(outDir, { recursive: true })

  const { varsCss, tailwindCss, tokensJson } = generateTheme(dss)

  writeFileSync(join(outDir, "vars.css"),     varsCss,     "utf8")
  writeFileSync(join(outDir, "tailwind.css"), tailwindCss, "utf8")
  writeFileSync(join(outDir, "tokens.json"),  tokensJson,  "utf8")

  const varCount  = (varsCss.match(/^\s+--/gm) ?? []).length
  const roleCount = Object.keys(dss.tokens.palette).filter(k => !k.startsWith("$")).length

  console.log(
    `✓  dist/themes/${slug}/  ` +
    `(${varCount} CSS vars, ${roleCount} palette roles, ` +
    `${Object.keys(dss.components).length} components)`
  )
  built++
}

// ─── Summary ──────────────────────────────────────────────────────────────────

console.log("")
if (failed > 0) {
  console.error(`${built} built, ${failed} failed.`)
  process.exit(1)
} else {
  console.log(`${built} design system${built === 1 ? "" : "s"} built.`)
}
