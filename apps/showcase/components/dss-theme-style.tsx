/**
 * DssThemeStyle — RSC that injects a design system's CSS custom properties
 * into the document <head> using React 19's <style precedence> API.
 *
 * The generated CSS contains:
 *  :root { --palette-primary: ...; --shape-corner-*: ...; ... }
 *  [data-theme="dark"] { --palette-primary: ...; ... }
 *  @media (min-width: Npx) { :root { --layout-*: ...; } }
 *
 * The Tailwind @theme bridge in globals.css maps these to utility classes:
 *  bg-primary   → var(--color-primary)   → var(--palette-primary)   → resolved color
 *
 * Dark mode: add data-theme="dark" to <html> to activate dark palette overrides.
 */

import { readFileSync, existsSync } from "node:fs"
import { join } from "node:path"
import { assertValidDss } from "@mattduggan/schema"
import { generateVarsCss } from "@mattduggan/comparison-data"

const DSS_DIR = join(process.cwd(), "../../packages/comparison-data/src/design-systems")

interface DssThemeStyleProps {
  /** DSS slug, e.g. "material-3". Falls back silently if file not found. */
  slug: string
}

export async function DssThemeStyle({ slug }: DssThemeStyleProps) {
  const dssPath = join(DSS_DIR, `${slug}.dss.json`)
  if (!existsSync(dssPath)) return null

  const raw = JSON.parse(readFileSync(dssPath, "utf8"))
  const dss = assertValidDss(raw, dssPath)
  const css = generateVarsCss(dss)

  // React 19: <style href precedence> hoists to <head> and deduplicates by href.
  // Using the slug as the href key ensures one style block per design system.
  return (
    <style
      href={`dss-theme-${slug}`}
      precedence="default"
      dangerouslySetInnerHTML={{ __html: css }}
    />
  )
}
