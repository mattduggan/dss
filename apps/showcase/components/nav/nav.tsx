import Link from "next/link"

const NAV_LINKS = [
  { href: "/matrix", label: "Matrix" },
  { href: "/compare/performance", label: "Compare" },
  { href: "/patterns", label: "Patterns" },
  { href: "/design-systems", label: "Design Systems" },
  { href: "/playground", label: "Playground" },
  { href: "/claude", label: "Claude" },
] as const

export function Nav() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-semibold text-gray-900 hover:text-blue-600"
        >
          <span className="text-blue-600">◈</span>
          <span>DSS</span>
        </Link>

        <nav className="flex items-center gap-1">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="rounded-md px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
