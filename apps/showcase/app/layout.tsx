import type { Metadata } from "next"
import { Nav } from "#/components/nav/nav.tsx"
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
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <Nav />
        <main>{children}</main>
      </body>
    </html>
  )
}
