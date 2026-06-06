import type { Metadata } from "next"
import Link from "next/link"
import { existsSync } from "node:fs"
import { join } from "node:path"
import { DESIGN_SYSTEMS } from "@mattduggan/comparison-data"

export const metadata: Metadata = {
  title: "Design Systems",
  description:
    "9 design systems tokenised as DSS files — Material 3, Fluent 2, Spectrum, Carbon, and more.",
}

// path to the design-systems DSS directory, relative to apps/showcase/
const DSS_DIR = join(process.cwd(), "../../packages/comparison-data/src/design-systems")

function hasDssFile(slug: string): boolean {
  return existsSync(join(DSS_DIR, `${slug}.dss.json`))
}

const WCAG_COLOR: Record<string, string> = {
  A: "bg-blue-100 text-blue-800",
  AA: "bg-green-100 text-green-800",
  AAA: "bg-purple-100 text-purple-800",
}

export default function DesignSystemsPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
          Design Systems
        </h1>
        <p className="mt-2 text-gray-500 max-w-2xl">
          Each system is encoded as a <strong>.dss.json</strong> file — a superset of DTCG that
          drives CSS theme generation, json-render registries, MCP tool definitions, and this
          documentation.
        </p>
      </div>

      {/* ── Grid ────────────────────────────────────────────────────────── */}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DESIGN_SYSTEMS.map((ds) => {
          const ready = hasDssFile(ds.slug)
          return (
            <li key={ds.slug}>
              <div
                className={`relative h-full rounded-xl border bg-white p-5 shadow-sm transition-shadow ${
                  ready ? "hover:shadow-md" : "opacity-60"
                }`}
              >
                {/* WCAG badge */}
                <span
                  className={`absolute right-4 top-4 inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold ${
                    WCAG_COLOR[ds.wcag] ?? "bg-gray-100 text-gray-600"
                  }`}
                >
                  WCAG {ds.wcag}
                </span>

                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  {ds.creator}
                </p>
                <h2 className="mt-1 text-base font-semibold text-gray-900">{ds.name}</h2>
                <p className="mt-2 text-sm text-gray-500 leading-relaxed">{ds.description}</p>

                <p className="mt-3 text-xs text-gray-400">~{ds.tokenCount} tokens</p>

                {/* Actions */}
                <div className="mt-4 flex items-center gap-3">
                  {ready ? (
                    <>
                      <Link
                        href={`/design-systems/${ds.slug}`}
                        className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                      >
                        Overview →
                      </Link>
                      <Link
                        href={`/design-systems/${ds.slug}/guidelines`}
                        className="text-sm font-medium text-gray-600 hover:text-gray-900"
                      >
                        Guidelines
                      </Link>
                    </>
                  ) : (
                    <span className="inline-flex items-center rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
                      Coming soon
                    </span>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
