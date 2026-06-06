/**
 * DSS → documentation data generator.
 *
 * Extracts structured documentation from a DssFile:
 *  - ComponentDoc[]     — rules, accessibility info, prop/state counts per component
 *  - PatternDoc[]       — multi-component composition patterns (guidelines.patterns)
 *  - AntiPatternDoc[]   — with WCAG violation references
 *  - DecisionRuleDoc[]  — "when to use X vs Y" guidance
 *  - AgentContextDoc    — the system prompt fragment Claude receives
 *  - DocsStats          — summary counts for the stats bar
 *
 * Pure function — no file I/O, no rendering. Same pattern as generateTheme.
 */

import type { DssFile } from "../types.ts"

// ─── Output types ─────────────────────────────────────────────────────────────

export interface RuleDoc {
  id: string
  level: "must" | "should" | "may"
  category: string
  rule: string
  rationale?: string
  antiPattern?: string
  wcagRef?: string
}

export interface ComponentDoc {
  id: string
  name: string
  description: string
  rules: RuleDoc[]
  accessibility: {
    wcag: string[]
    ariaRole?: string
    keyboardNavigation?: string[]
    minimumTouchTarget?: string
    notes?: string
  }
  /** Number of canonical props in the DSS component definition */
  propCount: number
  /** Number of interaction states listed */
  stateCount: number
}

export interface PatternDoc {
  id: string
  name: string
  rule: string
  components: string[]
  level: "must" | "should" | "may"
  implementation?: string
}

export interface AntiPatternDoc {
  id: string
  description: string
  instead: string
  wcagViolation?: string
}

export interface DecisionRuleDoc {
  id: string
  question: string
  answer: string
  components: string[]
}

export interface AgentContextDoc {
  systemPrompt: string
  toolUsePrefix: string
}

export interface DocsStats {
  componentCount: number
  totalRules: number
  mustRules: number
  shouldRules: number
  mayRules: number
  patternCount: number
  antiPatternCount: number
  decisionRuleCount: number
}

export interface DocsData {
  meta: {
    slug: string
    name: string
    creator: string
    wcag: string
    description: string
  }
  components: ComponentDoc[]
  patterns: PatternDoc[]
  antiPatterns: AntiPatternDoc[]
  decisionRules: DecisionRuleDoc[]
  agentContext: AgentContextDoc
  stats: DocsStats
}

// ─── Generator ────────────────────────────────────────────────────────────────

export function generateDocs(dss: DssFile): DocsData {
  // ── Components ────────────────────────────────────────────────────────────
  const components: ComponentDoc[] = Object.entries(dss.components).map(
    ([id, comp]) => ({
      id,
      name: comp.name,
      description: comp.description,
      rules: comp.rules.map((r) => ({
        id: r.id,
        level: r.level,
        category: r.category,
        rule: r.rule,
        rationale: r.rationale,
        antiPattern: r.antiPattern,
        wcagRef: r.wcagRef,
      })),
      accessibility: {
        wcag: comp.accessibility.wcag,
        ariaRole: comp.accessibility.ariaRole,
        keyboardNavigation: comp.accessibility.keyboardNavigation,
        minimumTouchTarget: comp.accessibility.minimumTouchTarget,
        notes: comp.accessibility.notes,
      },
      propCount: Object.keys(comp.props).length,
      stateCount: comp.states?.length ?? 0,
    })
  )

  // Sort alphabetically by display name so the page renders predictably
  components.sort((a, b) => a.name.localeCompare(b.name))

  // ── Guidelines ────────────────────────────────────────────────────────────
  const patterns: PatternDoc[] = dss.guidelines.patterns.map((p) => ({
    id: p.id,
    name: p.name,
    rule: p.rule,
    components: p.components ?? [],
    level: p.level,
    implementation: p.implementation,
  }))

  const antiPatterns: AntiPatternDoc[] = dss.guidelines.antiPatterns.map((a) => ({
    id: a.id,
    description: a.description,
    instead: a.instead,
    wcagViolation: a.wcagViolation,
  }))

  const decisionRules: DecisionRuleDoc[] = dss.guidelines.decisionRules.map((d) => ({
    id: d.id,
    question: d.question,
    answer: d.answer,
    components: d.components ?? [],
  }))

  const agentContext: AgentContextDoc = {
    systemPrompt: dss.guidelines.agentContext.systemPrompt,
    toolUsePrefix: dss.guidelines.agentContext.toolUsePrefix,
  }

  // ── Stats ──────────────────────────────────────────────────────────────────
  const allRules = components.flatMap((c) => c.rules)
  const stats: DocsStats = {
    componentCount: components.length,
    totalRules: allRules.length,
    mustRules: allRules.filter((r) => r.level === "must").length,
    shouldRules: allRules.filter((r) => r.level === "should").length,
    mayRules: allRules.filter((r) => r.level === "may").length,
    patternCount: patterns.length,
    antiPatternCount: antiPatterns.length,
    decisionRuleCount: decisionRules.length,
  }

  return {
    meta: {
      slug: dss.meta.slug,
      name: dss.meta.name,
      creator: dss.meta.creator,
      wcag: dss.meta.wcag,
      description: dss.meta.description,
    },
    components,
    patterns,
    antiPatterns,
    decisionRules,
    agentContext,
    stats,
  }
}
