import { describe, it, expect, beforeAll } from "vitest"
import { readFileSync } from "node:fs"
import { resolve, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { assertValidDss } from "../validate.ts"
import { generateDocs } from "./docs.ts"
import type { DocsData } from "./docs.ts"

const __dirname = dirname(fileURLToPath(import.meta.url))
const DSS_PATH = resolve(
  __dirname,
  "../../../comparison-data/src/design-systems/material-3.dss.json"
)

let docs: DocsData

beforeAll(() => {
  const raw = JSON.parse(readFileSync(DSS_PATH, "utf8"))
  const dss = assertValidDss(raw, DSS_PATH)
  docs = generateDocs(dss)
})

// ─── meta ────────────────────────────────────────────────────────────────────

describe("generateDocs — meta", () => {
  it("populates all meta fields from DSS", () => {
    expect(docs.meta.slug).toBe("material-3")
    expect(docs.meta.name).toBe("Material You (M3)")
    expect(docs.meta.creator).toBe("Google")
    expect(docs.meta.wcag).toBe("AA")
    expect(docs.meta.description).toBeTruthy()
  })
})

// ─── components ──────────────────────────────────────────────────────────────

describe("generateDocs — components", () => {
  it("returns one entry per DSS component", () => {
    expect(docs.components).toHaveLength(31)
  })

  it("components are sorted alphabetically by name", () => {
    const names = docs.components.map((c) => c.name)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))
  })

  it("every component has a non-empty id, name, description, and at least one rule", () => {
    for (const comp of docs.components) {
      expect(comp.id, `${comp.name} missing id`).toBeTruthy()
      expect(comp.name, `${comp.id} missing name`).toBeTruthy()
      expect(comp.description, `${comp.id} missing description`).toBeTruthy()
      expect(comp.rules.length, `${comp.id} has no rules`).toBeGreaterThan(0)
    }
  })

  it("every rule has id, level, category, and rule text", () => {
    for (const comp of docs.components) {
      for (const rule of comp.rules) {
        expect(rule.id, `${comp.id} rule missing id`).toBeTruthy()
        expect(rule.level, `${comp.id}.${rule.id} missing level`).toMatch(/^(must|should|may)$/)
        expect(rule.category, `${comp.id}.${rule.id} missing category`).toBeTruthy()
        expect(rule.rule, `${comp.id}.${rule.id} missing rule text`).toBeTruthy()
      }
    }
  })

  it("every component has WCAG accessibility entries", () => {
    for (const comp of docs.components) {
      expect(
        comp.accessibility.wcag.length,
        `${comp.id} missing accessibility.wcag`
      ).toBeGreaterThan(0)
    }
  })

  it("every component has a positive propCount", () => {
    for (const comp of docs.components) {
      expect(comp.propCount, `${comp.id} has 0 props`).toBeGreaterThan(0)
    }
  })

  it("button component exists and has expected shape", () => {
    const button = docs.components.find((c) => c.id === "button")
    expect(button).toBeDefined()
    expect(button!.name).toBe("Button")
    expect(button!.rules.length).toBeGreaterThan(0)
    expect(button!.accessibility.ariaRole).toBe("button")
  })
})

// ─── stats ───────────────────────────────────────────────────────────────────

describe("generateDocs — stats", () => {
  it("componentCount equals components array length", () => {
    expect(docs.stats.componentCount).toBe(docs.components.length)
  })

  it("totalRules = mustRules + shouldRules + mayRules", () => {
    const { mustRules, shouldRules, mayRules, totalRules } = docs.stats
    expect(totalRules).toBe(mustRules + shouldRules + mayRules)
  })

  it("mustRules and shouldRules are both positive", () => {
    expect(docs.stats.mustRules).toBeGreaterThan(0)
    expect(docs.stats.shouldRules).toBeGreaterThan(0)
  })

  it("patternCount matches patterns array length", () => {
    expect(docs.stats.patternCount).toBe(docs.patterns.length)
  })

  it("antiPatternCount matches antiPatterns array length", () => {
    expect(docs.stats.antiPatternCount).toBe(docs.antiPatterns.length)
  })

  it("decisionRuleCount matches decisionRules array length", () => {
    expect(docs.stats.decisionRuleCount).toBe(docs.decisionRules.length)
  })
})

// ─── patterns ────────────────────────────────────────────────────────────────

describe("generateDocs — patterns", () => {
  it("returns at least one pattern", () => {
    expect(docs.patterns.length).toBeGreaterThan(0)
  })

  it("every pattern has id, name, rule, and a valid level", () => {
    for (const p of docs.patterns) {
      expect(p.id).toBeTruthy()
      expect(p.name).toBeTruthy()
      expect(p.rule).toBeTruthy()
      expect(p.level).toMatch(/^(must|should|may)$/)
    }
  })

  it("components array is always present (may be empty)", () => {
    for (const p of docs.patterns) {
      expect(Array.isArray(p.components)).toBe(true)
    }
  })
})

// ─── antiPatterns ─────────────────────────────────────────────────────────────

describe("generateDocs — antiPatterns", () => {
  it("returns at least one anti-pattern", () => {
    expect(docs.antiPatterns.length).toBeGreaterThan(0)
  })

  it("every anti-pattern has id, description, and instead text", () => {
    for (const a of docs.antiPatterns) {
      expect(a.id).toBeTruthy()
      expect(a.description).toBeTruthy()
      expect(a.instead).toBeTruthy()
    }
  })
})

// ─── decisionRules ────────────────────────────────────────────────────────────

describe("generateDocs — decisionRules", () => {
  it("returns at least one decision rule", () => {
    expect(docs.decisionRules.length).toBeGreaterThan(0)
  })

  it("every decision rule has id, question, and answer", () => {
    for (const d of docs.decisionRules) {
      expect(d.id).toBeTruthy()
      expect(d.question).toBeTruthy()
      expect(d.answer).toBeTruthy()
    }
  })

  it("components array is always present", () => {
    for (const d of docs.decisionRules) {
      expect(Array.isArray(d.components)).toBe(true)
    }
  })
})

// ─── agentContext ─────────────────────────────────────────────────────────────

describe("generateDocs — agentContext", () => {
  it("includes a non-empty systemPrompt", () => {
    expect(typeof docs.agentContext.systemPrompt).toBe("string")
    expect(docs.agentContext.systemPrompt.length).toBeGreaterThan(20)
  })

  it("includes a non-empty toolUsePrefix", () => {
    expect(typeof docs.agentContext.toolUsePrefix).toBe("string")
    expect(docs.agentContext.toolUsePrefix.length).toBeGreaterThan(10)
  })
})
