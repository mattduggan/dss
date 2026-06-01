# base-ui

An exploratory pnpm workspace for styling [Base UI](https://base-ui.com/llms.txt) primitives with a Material UI v9-inspired theme using Tailwind CSS v4.

## What is in the workspace

- `packages/theme`: design tokens and CSS variables that translate Material-inspired decisions into a Tailwind-friendly theme layer
- `packages/components`: themed wrappers around selected Base UI primitives
- `apps/lab`: a Vite-powered component glossary, a simple render benchmark, and a `json-render` catalog demo

## Toolchain

- Node `24.14.0`
- pnpm `10.33.0`
- React `19.2.5`
- TypeScript `6.0.2`
- Tailwind CSS `4.2.2`
- Base UI `1.4.0`
- MUI `9.0.0`

## Quick start

```bash
nvm use
corepack enable
pnpm install
pnpm dev
```

Then open the Vite lab app shown in the terminal.

