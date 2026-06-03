import Link from "next/link"
import { LIBRARIES } from "@mattduggan/comparison-data"

const FEATURE_CARDS = [
  {
    href: "/matrix",
    title: "Library × Styling Matrix",
    description:
      "8 component libraries × 6 styling solutions. Each cell measures bundle size, Core Web Vitals, and RSC compatibility.",
    icon: "◫",
    status: "coming soon",
  },
  {
    href: "/compare/performance",
    title: "Performance Comparison",
    description:
      "Sortable table of real LCP, CLS, INP, JS payload delta, and chunk counts across all pairings and rendering modes.",
    icon: "⚡",
    status: "coming soon",
  },
  {
    href: "/patterns",
    title: "Benchmark Patterns",
    description:
      "10 complex UI patterns (data table, form modal, combobox, virtual list…) implemented per library with perf metrics.",
    icon: "◈",
    status: "coming soon",
  },
  {
    href: "/design-systems",
    title: "Design Systems",
    description:
      "9 design systems as interchangeable themes. Switch between Material, Fluent, Spectrum, Carbon, Primer, and more.",
    icon: "◉",
    status: "coming soon",
  },
  {
    href: "/playground",
    title: "Token Playground",
    description:
      "Edit design tokens live and see the result across all libraries simultaneously. Export as CSS vars, Tailwind, or Panda CSS.",
    icon: "◎",
    status: "coming soon",
  },
  {
    href: "/claude",
    title: "Claude AI Demo",
    description:
      "Claude uses tool calls to render components from any library+styling pairing. Inspect tool call JSON, tokens, and latency.",
    icon: "◬",
    status: "coming soon",
  },
] as const

export default function HomePage() {
  const headlessLibraries = LIBRARIES.filter((l) => l.category === "headless")
  const styledLibraries = LIBRARIES.filter((l) => l.category !== "headless")

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      {/* Hero */}
      <div className="mb-16 text-center">
        <h1 className="mb-4 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Design Systems
          <br />
          <span className="text-blue-600">Comparison Platform</span>
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-gray-600">
          8 React component libraries × 6 styling solutions × 9 design systems
          × 3 rendering modes — measured with real Core Web Vitals and bundle
          metrics.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            href="/matrix"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Explore the Matrix →
          </Link>
          <Link
            href="/compare/performance"
            className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            View Performance Data
          </Link>
        </div>
      </div>

      {/* Library count strip */}
      <div className="mb-16 rounded-xl border border-gray-200 bg-white p-6">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">{LIBRARIES.length}</div>
            <div className="text-sm text-gray-500">Component Libraries</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">6</div>
            <div className="text-sm text-gray-500">Styling Solutions</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">9</div>
            <div className="text-sm text-gray-500">Design Systems</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">3</div>
            <div className="text-sm text-gray-500">Rendering Modes</div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="mb-16">
        <h2 className="mb-8 text-2xl font-bold text-gray-900">What&apos;s measured</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURE_CARDS.map((card) => (
            <div
              key={card.href}
              className="rounded-xl border border-gray-200 bg-white p-6"
            >
              <div className="mb-3 flex items-center gap-2">
                <span className="text-2xl text-blue-600">{card.icon}</span>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                  {card.status}
                </span>
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">{card.title}</h3>
              <p className="text-sm text-gray-600">{card.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Libraries */}
      <div>
        <h2 className="mb-6 text-2xl font-bold text-gray-900">Libraries covered</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <h3 className="mb-3 text-sm font-medium uppercase tracking-wide text-gray-500">
              Headless
            </h3>
            <div className="space-y-2">
              {headlessLibraries.map((lib) => (
                <div
                  key={lib.slug}
                  className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3"
                >
                  <div>
                    <div className="font-medium text-gray-900">{lib.name}</div>
                    <div className="text-xs text-gray-500">{lib.maintainedBy}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-700">
                      {lib.weeklyDownloads > 0
                        ? `${(lib.weeklyDownloads / 1_000_000).toFixed(1)}M/wk`
                        : "copy-paste"}
                    </div>
                    <div className="text-xs text-gray-500">WCAG {lib.wcag}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-3 text-sm font-medium uppercase tracking-wide text-gray-500">
              Styled / Opinionated
            </h3>
            <div className="space-y-2">
              {styledLibraries.map((lib) => (
                <div
                  key={lib.slug}
                  className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3"
                >
                  <div>
                    <div className="font-medium text-gray-900">{lib.name}</div>
                    <div className="text-xs text-gray-500">{lib.maintainedBy}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-700">
                      {lib.weeklyDownloads > 0
                        ? `${(lib.weeklyDownloads / 1_000_000).toFixed(1)}M/wk`
                        : "copy-paste"}
                    </div>
                    <div className="text-xs text-gray-500">
                      {lib.rscCompatible ? "RSC ✓" : "RSC ✗"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
