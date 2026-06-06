import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { readFileSync, existsSync } from "node:fs"
import { join } from "node:path"
import { assertValidDss, generateDocs } from "@mattduggan/schema"
import type { DocsData, RuleDoc, ComponentDoc } from "@mattduggan/schema"
import { DESIGN_SYSTEMS } from "@mattduggan/comparison-data"

const DSS_DIR = join(process.cwd(), "../../packages/comparison-data/src/design-systems")

export async function generateStaticParams() {
  return DESIGN_SYSTEMS.map((ds) => ({ slug: ds.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const ds = DESIGN_SYSTEMS.find((d) => d.slug === slug)
  if (!ds) return {}
  return {
    title: `${ds.name} — Guidelines`,
    description: `Component rules, patterns, decision guidance, and AI context for ${ds.name}.`,
  }
}

// ─── Sub-components (RSC-safe, no "use client" needed) ────────────────────────

const LEVEL_STYLES: Record<RuleDoc["level"], { badge: string; border: string; label: string }> = {
  must: {
    badge: "bg-red-100 text-red-800",
    border: "border-l-red-400",
    label: "MUST",
  },
  should: {
    badge: "bg-yellow-100 text-yellow-800",
    border: "border-l-yellow-400",
    label: "SHOULD",
  },
  may: {
    badge: "bg-blue-100 text-blue-800",
    border: "border-l-blue-400",
    label: "MAY",
  },
}

function LevelBadge({ level }: { level: RuleDoc["level"] }) {
  const s = LEVEL_STYLES[level]
  return (
    <span
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs font-bold tracking-wide ${s.badge}`}
    >
      {s.label}
    </span>
  )
}

function CategoryChip({ category }: { category: string }) {
  return (
    <span className="inline-flex items-center rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
      {category}
    </span>
  )
}

function ComponentChip({ id }: { id: string }) {
  return (
    <span className="inline-flex items-center rounded bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
      {id}
    </span>
  )
}

function RuleCard({ rule }: { rule: RuleDoc }) {
  const s = LEVEL_STYLES[rule.level]
  return (
    <div className={`rounded-lg border border-l-4 ${s.border} border-gray-200 bg-white p-4`}>
      <div className="flex flex-wrap items-center gap-2">
        <LevelBadge level={rule.level} />
        <CategoryChip category={rule.category} />
        {rule.wcagRef && (
          <span className="inline-flex items-center rounded bg-purple-50 px-2 py-0.5 text-xs text-purple-700">
            {rule.wcagRef}
          </span>
        )}
      </div>
      <p className="mt-2 text-sm text-gray-900">{rule.rule}</p>
      {rule.rationale && (
        <p className="mt-1.5 text-xs text-gray-500 italic">{rule.rationale}</p>
      )}
      {rule.antiPattern && (
        <div className="mt-2 rounded bg-orange-50 px-3 py-2 text-xs text-orange-800">
          <span className="font-semibold">Anti-pattern:</span> {rule.antiPattern}
        </div>
      )}
    </div>
  )
}

function ComponentSection({ comp }: { comp: ComponentDoc }) {
  return (
    <details className="group rounded-xl border border-gray-200 bg-white shadow-sm">
      <summary className="flex cursor-pointer items-center justify-between rounded-xl px-5 py-4 hover:bg-gray-50 list-none">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-semibold text-gray-900">{comp.name}</h3>
          <span className="text-xs text-gray-400">{comp.rules.length} rule{comp.rules.length !== 1 ? "s" : ""}</span>
          <span className="text-xs text-gray-400">{comp.propCount} prop{comp.propCount !== 1 ? "s" : ""}</span>
        </div>
        <span className="text-gray-400 transition-transform group-open:rotate-180">▾</span>
      </summary>
      <div className="border-t border-gray-100 px-5 pb-5 pt-4 space-y-3">
        <p className="text-xs text-gray-500">{comp.description}</p>

        {comp.accessibility.ariaRole && (
          <p className="text-xs text-gray-400">
            ARIA role: <code className="rounded bg-gray-100 px-1">{comp.accessibility.ariaRole}</code>
            {comp.accessibility.keyboardNavigation?.length ? (
              <> · Keys: {comp.accessibility.keyboardNavigation.join(", ")}</>
            ) : null}
          </p>
        )}

        <div className="space-y-3 pt-1">
          {comp.rules.map((rule) => (
            <RuleCard key={rule.id} rule={rule} />
          ))}
        </div>
      </div>
    </details>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function GuidelinesPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  'use cache'

  const { slug } = await params

  const dssPath = join(DSS_DIR, `${slug}.dss.json`)
  if (!existsSync(dssPath)) notFound()

  const raw = JSON.parse(readFileSync(dssPath, "utf8"))
  const dss = assertValidDss(raw, dssPath)
  const docs: DocsData = generateDocs(dss)
  const { meta, components, patterns, antiPatterns, decisionRules, agentContext, stats } = docs

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      {/* ── Breadcrumb ──────────────────────────────────────────────────── */}
      <nav className="mb-6 text-sm text-gray-400">
        <Link href="/design-systems" className="hover:text-gray-600">
          Design Systems
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/design-systems/${slug}`} className="hover:text-gray-600">
          {meta.name}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-gray-700">Guidelines</span>
      </nav>

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="mb-8">
        <p className="text-sm font-medium uppercase tracking-wide text-gray-400">{meta.creator}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
          {meta.name} — Design Guidelines
        </h1>
        <p className="mt-2 text-gray-500">{meta.description}</p>
      </div>

      {/* ── Stats bar ─────────────────────────────────────────────────── */}
      <div className="mb-10 flex flex-wrap gap-3">
        {[
          { label: "components", value: stats.componentCount },
          { label: "total rules", value: stats.totalRules },
          { label: "must", value: stats.mustRules, color: "text-red-700" },
          { label: "should", value: stats.shouldRules, color: "text-yellow-700" },
          { label: "may", value: stats.mayRules, color: "text-blue-700" },
          { label: "patterns", value: stats.patternCount },
          { label: "anti-patterns", value: stats.antiPatternCount },
          { label: "decision rules", value: stats.decisionRuleCount },
        ].map(({ label, value, color }) => (
          <span
            key={label}
            className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-3 py-1 text-xs shadow-sm"
          >
            <span className={`font-semibold ${color ?? "text-gray-900"}`}>{value}</span>
            <span className="text-gray-500">{label}</span>
          </span>
        ))}
      </div>

      {/* ════════════════════════════════════════════════════════════════════
          SECTION 1 — Component Rules
      ════════════════════════════════════════════════════════════════════ */}
      <section className="mb-14">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">Component Rules</h2>
        <p className="mb-6 text-sm text-gray-500">
          Rules are coupled to their component — adding a new component to the DSS automatically
          propagates its rules to Claude&apos;s tool descriptions and this documentation.
        </p>
        <div className="space-y-3">
          {components.map((comp) => (
            <ComponentSection key={comp.id} comp={comp} />
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          SECTION 2 — Patterns
      ════════════════════════════════════════════════════════════════════ */}
      {patterns.length > 0 && (
        <section className="mb-14">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">Patterns</h2>
          <p className="mb-6 text-sm text-gray-500">
            Multi-component composition patterns that cannot belong to a single component.
          </p>
          <ul className="space-y-4">
            {patterns.map((p) => (
              <li key={p.id} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start gap-2 mb-2">
                  <LevelBadge level={p.level} />
                  <h3 className="text-sm font-semibold text-gray-900">{p.name}</h3>
                </div>
                <p className="text-sm text-gray-700">{p.rule}</p>
                {p.implementation && (
                  <p className="mt-2 text-xs text-gray-500 italic">{p.implementation}</p>
                )}
                {p.components.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.components.map((id) => (
                      <ComponentChip key={id} id={id} />
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          SECTION 3 — Decision Rules
      ════════════════════════════════════════════════════════════════════ */}
      {decisionRules.length > 0 && (
        <section className="mb-14">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">Decision Rules</h2>
          <p className="mb-6 text-sm text-gray-500">
            "When should I use X instead of Y?" guidance for common design decisions.
          </p>
          <ul className="space-y-4">
            {decisionRules.map((d) => (
              <li key={d.id} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-semibold text-gray-900">{d.question}</p>
                <p className="mt-2 text-sm text-gray-700">{d.answer}</p>
                {d.components.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {d.components.map((id) => (
                      <ComponentChip key={id} id={id} />
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          SECTION 4 — Anti-patterns
      ════════════════════════════════════════════════════════════════════ */}
      {antiPatterns.length > 0 && (
        <section className="mb-14">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">Anti-patterns</h2>
          <p className="mb-6 text-sm text-gray-500">
            Common mistakes with WCAG references and corrected alternatives.
          </p>
          <ul className="space-y-4">
            {antiPatterns.map((a) => (
              <li
                key={a.id}
                className="rounded-xl border border-orange-200 bg-orange-50 p-5 shadow-sm"
              >
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 text-orange-500" aria-hidden="true">⚠</span>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">{a.description}</p>
                    <p className="mt-2 text-sm text-gray-700">
                      <span className="font-medium text-gray-900">Instead: </span>
                      {a.instead}
                    </p>
                    {a.wcagViolation && (
                      <span className="mt-3 inline-flex items-center rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">
                        WCAG: {a.wcagViolation}
                      </span>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          SECTION 5 — AI Agent Context (collapsible)
      ════════════════════════════════════════════════════════════════════ */}
      <section className="mb-14">
        <details className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <summary className="flex cursor-pointer items-center justify-between px-5 py-4 hover:bg-gray-50 list-none">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">AI Agent Context</h2>
              <p className="mt-0.5 text-sm text-gray-500">
                The exact system prompt Claude receives when this design system is active
              </p>
            </div>
            <span className="text-gray-400 transition-transform group-open:rotate-180">▾</span>
          </summary>
          <div className="border-t border-gray-100 px-5 pb-5 pt-4 space-y-5">
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                System Prompt
              </h3>
              <pre className="overflow-x-auto rounded-lg bg-gray-50 p-4 text-xs leading-relaxed text-gray-700 whitespace-pre-wrap">
                {agentContext.systemPrompt}
              </pre>
            </div>
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                Tool Use Prefix
              </h3>
              <pre className="overflow-x-auto rounded-lg bg-gray-50 p-4 text-xs leading-relaxed text-gray-700 whitespace-pre-wrap">
                {agentContext.toolUsePrefix}
              </pre>
            </div>
            <p className="text-xs text-gray-400">
              These strings are generated from{" "}
              <code className="rounded bg-gray-100 px-1">{slug}.dss.json</code> — editing the DSS
              file updates both this page and Claude&apos;s live behavior in the{" "}
              <Link href="/claude" className="text-indigo-600 hover:underline">
                AI Chat demo
              </Link>
              .
            </p>
          </div>
        </details>
      </section>
    </div>
  )
}
