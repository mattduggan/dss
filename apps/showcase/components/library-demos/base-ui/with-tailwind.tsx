/**
 * Compatibility barrel — re-exports everything from the split component files.
 *
 * Prefer importing from the specific sub-file for isolated bundle measurement:
 *   import ThemedButton from "#/components/library-demos/base-ui/with-tailwind/button.tsx"
 *
 * This barrel is kept for backward compatibility with any code that imports
 * from the original single-file location.
 */
export * from "./with-tailwind/index.ts"
