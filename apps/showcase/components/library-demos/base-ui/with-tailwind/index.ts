/**
 * Barrel re-export — imports all Base UI + Tailwind components from their
 * individual files. Use this when you need multiple components together
 * (e.g., the full design-system-gallery).
 *
 * For isolated chunk measurement, import from the specific file instead:
 *   import ThemedButton from "./button.tsx"   ← only @base-ui/react/button
 *   import ThemedCard   from "./card.tsx"     ← pure HTML, no @base-ui/react
 */

export { ThemedButton, type ButtonVariant, type ThemedButtonProps } from "./button.tsx"
export {
  ThemedCard,
  CardMedia,
  CardBody,
  CardTitle,
  CardSubtitle,
  CardActions,
  type CardVariant,
  type ThemedCardProps,
} from "./card.tsx"
export { ThemedChip, type ChipVariant, type ThemedChipProps } from "./chip.tsx"
export { ThemedTextField, type ThemedTextFieldProps } from "./text-field.tsx"
export {
  ThemedFab,
  type FabSize,
  type FabVariant,
  type ThemedFabProps,
} from "./fab.tsx"
