import type { Metadata } from "next"
import { Nav } from "#/components/nav/nav.tsx"
import { DssThemeStyle } from "#/components/dss-theme-style.tsx"
import "./globals.css"

export const metadata: Metadata = {
  title: {
    default: "DSS — Design Systems Comparison Platform",
    template: "%s · DSS",
  },
  description:
    "Compare 8 React component libraries × 6 styling solutions × 9 design systems across cached, streaming, and client rendering modes with real Core Web Vitals metrics.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <DssThemeStyle slug="material-3" />
      <body className="min-h-screen bg-surface text-on-surface antialiased">
        <Nav />
        <main>{children}</main>
      </body>
    </html>
  )
}
