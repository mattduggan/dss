import type { Styling } from "./types"

export const STYLING_SOLUTIONS: readonly Styling[] = [
  {
    slug: "tailwind",
    name: "Tailwind CSS v4",
    description:
      "Utility-first CSS framework. CSS-first configuration via @theme. Most popular CSS approach (12M+ weekly downloads).",
    category: "utility-first",
    npm: ["tailwindcss", "@tailwindcss/postcss"],
    url: "https://tailwindcss.com",
    rscCompatible: true,
    hasRuntime: false,
  },
  {
    slug: "css-modules",
    name: "CSS Modules",
    description:
      "Scoped CSS with locally unique class names. Native to Next.js. Zero overhead, zero runtime.",
    category: "css-modules",
    npm: [],
    url: "https://nextjs.org/docs/app/getting-started/css",
    rscCompatible: true,
    hasRuntime: false,
  },
  {
    slug: "panda",
    name: "Panda CSS",
    description:
      "Zero-runtime CSS-in-JS. Build-time extraction to static CSS. Type-safe token system. RSC-compatible.",
    category: "zero-runtime-css-in-js",
    npm: ["@pandacss/dev"],
    url: "https://panda-css.com",
    rscCompatible: true,
    hasRuntime: false,
  },
  {
    slug: "emotion",
    name: "Emotion",
    description:
      "Runtime CSS-in-JS. Powers Material UI. Injects styles at runtime — RSC-incompatible, requires client components.",
    category: "runtime-css-in-js",
    npm: ["@emotion/react", "@emotion/styled"],
    url: "https://emotion.sh",
    rscCompatible: false,
    hasRuntime: true,
  },
  {
    slug: "vanilla-extract",
    name: "Vanilla Extract",
    description:
      "Zero-runtime CSS-in-JS. Styles in .css.ts files, compiled at build time. Best type safety.",
    category: "zero-runtime-css-in-js",
    npm: ["@vanilla-extract/css"],
    url: "https://vanilla-extract.style",
    rscCompatible: true,
    hasRuntime: false,
  },
  {
    slug: "stylex",
    name: "StyleX",
    description:
      "Meta's atomic CSS system. Used in production at Facebook, Instagram, Threads, Figma. CSS size plateaus at scale.",
    category: "atomic-css",
    npm: ["@stylexjs/stylex"],
    url: "https://stylexjs.com",
    rscCompatible: true,
    hasRuntime: false,
  },
] as const

export type StylingSlug = (typeof STYLING_SOLUTIONS)[number]["slug"]
