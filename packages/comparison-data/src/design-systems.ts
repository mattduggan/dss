import type { DesignSystem } from "./types"

export const DESIGN_SYSTEMS: readonly DesignSystem[] = [
  {
    slug: "material-2",
    name: "Material Design 2",
    creator: "Google",
    description:
      "Google's original Material Design system. Colorful, elevated cards, ripple effects. The existing theme in this repo.",
    wcag: "AA",
    tokenCount: 50,
    url: "https://m2.material.io",
    cssVarCompatible: true,
  },
  {
    slug: "material-3",
    name: "Material You (M3)",
    creator: "Google",
    description:
      "Next-generation Material Design with dynamic color, expressive rounded shapes, and tonal palettes.",
    wcag: "AA",
    tokenCount: 100,
    url: "https://m3.material.io",
    cssVarCompatible: true,
  },
  {
    slug: "fluent-2",
    name: "Fluent Design 2",
    creator: "Microsoft",
    description:
      "Windows 11 design language. Mica/acrylic surfaces, depth, subtle rounding. Used across Microsoft 365.",
    wcag: "AA",
    tokenCount: 140,
    url: "https://fluent2.microsoft.design",
    cssVarCompatible: true,
  },
  {
    slug: "spectrum",
    name: "Adobe Spectrum",
    creator: "Adobe",
    description:
      "Adobe's design system for 100+ products. Professional, dense, gray-heavy. 50-900 color scale.",
    wcag: "AA",
    tokenCount: 230,
    url: "https://spectrum.adobe.com",
    cssVarCompatible: true,
  },
  {
    slug: "carbon",
    name: "IBM Carbon",
    creator: "IBM",
    description:
      "Enterprise-grade design system. Dark-mode native, tight spacing, strong accessibility focus.",
    wcag: "AA",
    tokenCount: 120,
    url: "https://carbondesignsystem.com",
    cssVarCompatible: true,
  },
  {
    slug: "radix-themes",
    name: "Radix Themes",
    creator: "Radix UI",
    description:
      "Modern, neutral design system using 12-step color scales. Built for headless component libraries.",
    wcag: "AA",
    tokenCount: 100,
    url: "https://radix-ui.com/themes",
    cssVarCompatible: true,
  },
  {
    slug: "primer",
    name: "GitHub Primer",
    creator: "GitHub",
    description:
      "Developer-oriented design system. Functional semantic tokens, strong accessibility defaults.",
    wcag: "AA",
    tokenCount: 110,
    url: "https://primer.style",
    cssVarCompatible: true,
  },
  {
    slug: "minimal",
    name: "Minimal",
    creator: "Custom",
    description:
      "Neutral baseline with no strong visual identity. Good starting point for custom design systems.",
    wcag: "AA",
    tokenCount: 40,
    url: "",
    cssVarCompatible: true,
  },
  {
    slug: "high-contrast",
    name: "High Contrast",
    creator: "Custom",
    description:
      "WCAG AAA compliant theme. Maximum contrast ratios for users with visual impairments.",
    wcag: "AAA",
    tokenCount: 40,
    url: "",
    cssVarCompatible: true,
  },
] as const

export type DesignSystemSlug = (typeof DESIGN_SYSTEMS)[number]["slug"]
