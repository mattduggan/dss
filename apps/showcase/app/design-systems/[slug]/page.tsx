import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { readFileSync, existsSync } from "node:fs"
import { join } from "node:path"
import { DESIGN_SYSTEMS } from "@mattduggan/comparison-data"
import { assertValidDss } from "@mattduggan/schema"
import { DesignSystemGallery } from "#/components/design-system-gallery.tsx"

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
    title: ds.name,
    description: ds.description,
  }
}

export default async function DesignSystemPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  'use cache'

  const { slug } = await params
  const ds = DESIGN_SYSTEMS.find((d) => d.slug === slug)
  if (!ds) notFound()

  const dssPath = join(DSS_DIR, `${slug}.dss.json`)
  const hasDss = existsSync(dssPath)

  let componentCount = 0
  let totalRules = 0

  if (hasDss) {
    const raw = JSON.parse(readFileSync(dssPath, "utf8"))
    const dss = assertValidDss(raw, dssPath)
    componentCount = Object.keys(dss.components).length
    totalRules = Object.values(dss.components).reduce(
      (n, comp) => n + comp.rules.length,
      0
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      {/* ── Breadcrumb ────────────────────────────────────────────────── */}
      <nav className="mb-6 text-sm text-gray-400">
        <Link href="/design-systems" className="hover:text-gray-600">
          Design Systems
        </Link>
        <span className="mx-2">/</span>
        <span className="text-gray-700">{ds.name}</span>
      </nav>

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-gray-400">
            {ds.creator}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">{ds.name}</h1>
          <p className="mt-2 max-w-xl text-gray-500">{ds.description}</p>
        </div>
        <span className="shrink-0 inline-flex items-center rounded bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">
          WCAG {ds.wcag}
        </span>
      </div>

      {/* ── Stats ──────────────────────────────────────────────────────── */}
      <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Tokens", value: `~${ds.tokenCount}` },
          { label: "Components", value: hasDss ? componentCount : "—" },
          { label: "Rules", value: hasDss ? totalRules : "—" },
          { label: "WCAG", value: ds.wcag },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-lg border bg-white p-4 shadow-sm">
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold text-gray-900">{value}</dd>
          </div>
        ))}
      </dl>

      {/* ── Actions ─────────────────────────────────────────────────────── */}
      <div className="mt-8 flex items-center gap-4">
        {hasDss ? (
          <Link
            href={`/design-systems/${slug}/guidelines`}
            className="inline-flex items-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition-colors"
          >
            View Guidelines →
          </Link>
        ) : (
          <p className="text-sm text-gray-400 italic">
            DSS file not yet authored — components and guidelines unavailable.
          </p>
        )}
        {ds.url && (
          <a
            href={ds.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-gray-500 hover:text-gray-900"
          >
            Official docs ↗
          </a>
        )}
      </div>

      {/* ── Component gallery ────────────────────────────────────────────── */}
      {hasDss && (
        <div className="mt-16">
          <h2 className="mb-2 text-xl font-semibold text-gray-900">Component Gallery</h2>
          <p className="mb-8 text-sm text-gray-500">
            Base UI primitives styled with {ds.name} tokens. Every colour, radius, and
            shadow is a live CSS custom property — no hard-coded values.
          </p>
          <DesignSystemGallery />
        </div>
      )}
    </div>
  )
}
