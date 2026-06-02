import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "DSS — Design Systems Comparison Platform",
  description:
    "Compare React component libraries, styling solutions, and design systems across rendering modes with real Core Web Vitals metrics.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
