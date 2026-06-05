import { z } from "zod"
import { DssFile, LibraryAdapter } from "./schema.ts"
import type { DssFile as DssFileType, LibraryAdapter as LibraryAdapterType } from "./types.ts"

// ─── Result type ──────────────────────────────────────────────────────────────

export type ValidateSuccess<T> = { ok: true; data: T }
export type ValidateFailure    = { ok: false; errors: string[] }
export type ValidateResult<T>  = ValidateSuccess<T> | ValidateFailure

// ─── Error formatting ─────────────────────────────────────────────────────────

function formatZodError(error: z.ZodError): string[] {
  return error.issues.map((issue) => {
    const path = issue.path.length > 0 ? issue.path.join(".") : "(root)"
    return `${path}: ${issue.message}`
  })
}

// ─── Semantic checks (cross-reference validation) ─────────────────────────────

/**
 * Extract all {token.ref} patterns from a string value.
 * Handles both standalone refs ({colors.primary-40}) and
 * embedded refs in CSS expressions (oklch(from {colors.primary-40} 0.80 c h)).
 */
function extractTokenRefs(value: string): string[] {
  const matches = value.match(/\{([^}]+)\}/g) ?? []
  return matches.map((m) => m.slice(1, -1))
}

/**
 * Walk the DSS tokens object and collect all token paths that exist.
 * Returns a Set of dot-separated paths, e.g. "colors.primary-40".
 */
function collectTokenPaths(tokens: DssFileType["tokens"]): Set<string> {
  const paths = new Set<string>()

  function walk(obj: Record<string, unknown>, prefix: string) {
    for (const [key, val] of Object.entries(obj)) {
      if (key.startsWith("$")) continue
      const path = prefix ? `${prefix}.${key}` : key
      if (val !== null && typeof val === "object" && !Array.isArray(val)) {
        const record = val as Record<string, unknown>
        if ("$value" in record) {
          // It's a token — record its path
          paths.add(path)
        } else {
          // It's a group — recurse
          walk(record, path)
        }
      }
    }
  }

  // Walk each top-level token section
  const sections = tokens as unknown as Record<string, unknown>
  for (const [section, content] of Object.entries(sections)) {
    if (content !== null && typeof content === "object") {
      walk(content as Record<string, unknown>, section)
    }
  }

  return paths
}

/**
 * Check that all {token.ref} references in the DSS resolve to real tokens.
 * Returns error strings for any broken references.
 */
function validateTokenRefs(dss: DssFileType): string[] {
  const errors: string[] = []
  const knownPaths = collectTokenPaths(dss.tokens)

  function checkValue(value: unknown, location: string) {
    if (typeof value === "string") {
      const refs = extractTokenRefs(value)
      for (const ref of refs) {
        if (!knownPaths.has(ref)) {
          errors.push(`${location}: token reference {${ref}} does not exist`)
        }
      }
    } else if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        checkValue(v, `${location}.${k}`)
      }
    }
  }

  // Check token $values in each section
  function checkSection(obj: Record<string, unknown>, prefix: string) {
    for (const [key, val] of Object.entries(obj)) {
      if (key.startsWith("$")) continue
      const path = `${prefix}.${key}`
      if (val !== null && typeof val === "object" && !Array.isArray(val)) {
        const record = val as Record<string, unknown>
        if ("$value" in record) {
          checkValue(record.$value, `tokens.${path}.$value`)
        } else {
          checkSection(record, path)
        }
      }
    }
  }

  const sections = dss.tokens as unknown as Record<string, unknown>
  for (const [section, content] of Object.entries(sections)) {
    if (content !== null && typeof content === "object") {
      checkSection(content as Record<string, unknown>, section)
    }
  }

  // Check tokenMappings in components (these are descriptive paths, not strict refs)
  // We validate palette refs in component token mappings
  for (const [compId, comp] of Object.entries(dss.components)) {
    if (comp.tokenMappings) {
      for (const [key, val] of Object.entries(comp.tokenMappings)) {
        const refs = extractTokenRefs(`{${val}}`)
        // tokenMappings point to palette.*, shape.corner.*, etc. — only validate {ref} style refs
        if (val.startsWith("{") && val.endsWith("}")) {
          const inner = val.slice(1, -1)
          if (!knownPaths.has(inner)) {
            errors.push(
              `components.${compId}.tokenMappings.${key}: reference {${inner}} does not exist`
            )
          }
        }
        void refs // suppress unused warning
      }
    }
  }

  return errors
}

// ─── Public validate functions ────────────────────────────────────────────────

/**
 * Validate a parsed JSON object as a DssFile.
 * Runs structural (Zod) validation then semantic (cross-reference) checks.
 *
 * @example
 * const json = JSON.parse(fs.readFileSync('material-3.dss.json', 'utf8'))
 * const result = validateDss(json)
 * if (!result.ok) console.error(result.errors)
 */
export function validateDss(input: unknown): ValidateResult<DssFileType> {
  // Step 1: structural validation
  const parsed = DssFile.safeParse(input)
  if (!parsed.success) {
    return { ok: false, errors: formatZodError(parsed.error) }
  }

  // Step 2: semantic validation
  const semanticErrors = validateTokenRefs(parsed.data)
  if (semanticErrors.length > 0) {
    return { ok: false, errors: semanticErrors }
  }

  return { ok: true, data: parsed.data }
}

/**
 * Validate a parsed JSON object as a LibraryAdapter.
 */
export function validateAdapter(input: unknown): ValidateResult<LibraryAdapterType> {
  const parsed = LibraryAdapter.safeParse(input)
  if (!parsed.success) {
    return { ok: false, errors: formatZodError(parsed.error) }
  }
  return { ok: true, data: parsed.data }
}

/**
 * Assert that a DSS file is valid, throwing on failure.
 * Useful in generators and build scripts where you want to fail fast.
 */
export function assertValidDss(input: unknown, filePath?: string): DssFileType {
  const result = validateDss(input)
  if (!result.ok) {
    const location = filePath ? ` (${filePath})` : ""
    throw new Error(
      `Invalid DSS file${location}:\n${result.errors.map((e) => `  • ${e}`).join("\n")}`
    )
  }
  return result.data
}
