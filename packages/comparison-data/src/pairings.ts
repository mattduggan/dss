import type { Pairing } from "./types"

/**
 * Defines which library × styling combinations are implemented and measured.
 * Headless libraries (base-ui, radix-ui, react-aria, headless-ui) support all
 * styling solutions. Opinionated libraries have their own built-in styling.
 */
export const PAIRINGS: readonly Pairing[] = [
  // ─── Base UI (headless — all styling solutions) ────────────────────────────
  {
    library: "base-ui",
    styling: "tailwind",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },
  {
    library: "base-ui",
    styling: "css-modules",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },
  {
    library: "base-ui",
    styling: "panda",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },
  {
    library: "base-ui",
    styling: "emotion",
    support: "full",
    supportedModes: ["client"],
    note: "Emotion requires runtime style injection — cached/streaming RSC modes unsupported",
  },
  {
    library: "base-ui",
    styling: "vanilla-extract",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },
  {
    library: "base-ui",
    styling: "stylex",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },

  // ─── Radix UI (headless — all styling solutions) ──────────────────────────
  {
    library: "radix-ui",
    styling: "tailwind",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },
  {
    library: "radix-ui",
    styling: "css-modules",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },
  {
    library: "radix-ui",
    styling: "panda",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },
  {
    library: "radix-ui",
    styling: "emotion",
    support: "full",
    supportedModes: ["client"],
    note: "Emotion requires runtime style injection — cached/streaming RSC modes unsupported",
  },
  {
    library: "radix-ui",
    styling: "vanilla-extract",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },
  {
    library: "radix-ui",
    styling: "stylex",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },

  // ─── React Aria (headless — all styling solutions) ────────────────────────
  {
    library: "react-aria",
    styling: "tailwind",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },
  {
    library: "react-aria",
    styling: "css-modules",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },
  {
    library: "react-aria",
    styling: "panda",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },
  {
    library: "react-aria",
    styling: "emotion",
    support: "full",
    supportedModes: ["client"],
    note: "Emotion requires runtime style injection — cached/streaming RSC modes unsupported",
  },
  {
    library: "react-aria",
    styling: "vanilla-extract",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },
  {
    library: "react-aria",
    styling: "stylex",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },

  // ─── Headless UI (headless — most styling solutions) ─────────────────────
  {
    library: "headless-ui",
    styling: "tailwind",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },
  {
    library: "headless-ui",
    styling: "css-modules",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },
  {
    library: "headless-ui",
    styling: "panda",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },
  {
    library: "headless-ui",
    styling: "emotion",
    support: "full",
    supportedModes: ["client"],
    note: "Emotion requires runtime style injection — cached/streaming RSC modes unsupported",
  },

  // ─── shadcn/ui (Tailwind-first, can adapt others) ────────────────────────
  {
    library: "shadcn",
    styling: "tailwind",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },
  {
    library: "shadcn",
    styling: "css-modules",
    support: "partial",
    supportedModes: ["cached", "streaming", "client"],
    note: "shadcn/ui components are authored with Tailwind; CSS Modules requires rewriting class logic",
  },

  // ─── MUI (Emotion-based — client-only for RSC-incompatible routes) ────────
  {
    library: "mui",
    styling: "emotion",
    support: "full",
    supportedModes: ["client"],
    note: "MUI uses Emotion for all styling — RSC modes (cached/streaming) unsupported without CSS extraction layer",
  },
  {
    library: "mui",
    styling: "tailwind",
    support: "partial",
    supportedModes: ["client"],
    note: "Tailwind utility classes can supplement MUI but cannot replace its Emotion theme system",
  },

  // ─── Mantine (CSS Modules-based) ─────────────────────────────────────────
  {
    library: "mantine",
    styling: "css-modules",
    support: "full",
    supportedModes: ["cached", "streaming", "client"],
  },
  {
    library: "mantine",
    styling: "tailwind",
    support: "partial",
    supportedModes: ["cached", "streaming", "client"],
    note: "Tailwind utilities can extend Mantine but the core design system is CSS Modules",
  },

  // ─── Ant Design v6 (zero-runtime CSS-in-JS) ──────────────────────────────
  {
    library: "antd",
    styling: "css-modules",
    support: "partial",
    supportedModes: ["cached", "streaming", "client"],
    note: "Ant Design v6 has its own CSS extraction; CSS Modules can be used alongside for custom components",
  },
] as const
