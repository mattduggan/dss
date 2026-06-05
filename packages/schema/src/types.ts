/**
 * TypeScript types for the Design System Schema (DSS).
 * All types are derived from the Zod schema in schema.ts — never diverge.
 */
import type { z } from "zod"
import type {
  DssFile,
  DssTokens,
  DssMeta,
  Breakpoints,
  Breakpoint,
  WcagLevel,
  // Token sections
  ColorsSection,
  PaletteSection,
  PaletteModeTokens,
  TypefaceSection,
  TypescaleSection,
  ShapeSection,
  ElevationSection,
  MotionSection,
  StateSection,
  LayoutSection,
  // Token primitives
  ColorToken,
  DimensionToken,
  FontFamilyToken,
  NumberToken,
  DurationToken,
  CubicBezierToken,
  ShadowToken,
  ShadowLayer,
  TypographyToken,
  TypographyValue,
  // Component
  ComponentDefinition,
  PropDefinition,
  RuleLevel,
  Rule,
  AccessibilitySpec,
  Adaptation,
  ComponentExtensions,
  FigmaExtension,
  FigmaVariantProperty,
  // Guidelines
  Guidelines,
  GuidelinePattern,
  AntiPattern,
  DecisionRule,
  AgentContext,
  // Library adapter
  LibraryAdapter,
  ComponentAdapter,
} from "./schema.ts"

// ─── DSS File ──────────────────────────────────────────────────────────────────

export type DssFile         = z.infer<typeof DssFile>
export type DssTokens       = z.infer<typeof DssTokens>
export type DssMeta         = z.infer<typeof DssMeta>
export type Breakpoints     = z.infer<typeof Breakpoints>
export type Breakpoint      = z.infer<typeof Breakpoint>
export type WcagLevel       = z.infer<typeof WcagLevel>

// ─── Token sections ────────────────────────────────────────────────────────────

export type ColorsSection   = z.infer<typeof ColorsSection>
export type PaletteSection  = z.infer<typeof PaletteSection>
export type PaletteModeTokens = z.infer<typeof PaletteModeTokens>
export type TypefaceSection = z.infer<typeof TypefaceSection>
export type TypescaleSection = z.infer<typeof TypescaleSection>
export type ShapeSection    = z.infer<typeof ShapeSection>
export type ElevationSection = z.infer<typeof ElevationSection>
export type MotionSection   = z.infer<typeof MotionSection>
export type StateSection    = z.infer<typeof StateSection>
export type LayoutSection   = z.infer<typeof LayoutSection>

// ─── Token primitives ──────────────────────────────────────────────────────────

export type ColorToken      = z.infer<typeof ColorToken>
export type DimensionToken  = z.infer<typeof DimensionToken>
export type FontFamilyToken = z.infer<typeof FontFamilyToken>
export type NumberToken     = z.infer<typeof NumberToken>
export type DurationToken   = z.infer<typeof DurationToken>
export type CubicBezierToken = z.infer<typeof CubicBezierToken>
export type ShadowToken     = z.infer<typeof ShadowToken>
export type ShadowLayer     = z.infer<typeof ShadowLayer>
export type TypographyToken = z.infer<typeof TypographyToken>
export type TypographyValue = z.infer<typeof TypographyValue>

// ─── Components ────────────────────────────────────────────────────────────────

export type ComponentDefinition = z.infer<typeof ComponentDefinition>
export type PropDefinition  = z.infer<typeof PropDefinition>
export type RuleLevel       = z.infer<typeof RuleLevel>
export type Rule            = z.infer<typeof Rule>
export type AccessibilitySpec = z.infer<typeof AccessibilitySpec>
export type Adaptation      = z.infer<typeof Adaptation>
export type ComponentExtensions = z.infer<typeof ComponentExtensions>
export type FigmaExtension  = z.infer<typeof FigmaExtension>
export type FigmaVariantProperty = z.infer<typeof FigmaVariantProperty>

// ─── Guidelines ────────────────────────────────────────────────────────────────

export type Guidelines      = z.infer<typeof Guidelines>
export type GuidelinePattern = z.infer<typeof GuidelinePattern>
export type AntiPattern     = z.infer<typeof AntiPattern>
export type DecisionRule    = z.infer<typeof DecisionRule>
export type AgentContext    = z.infer<typeof AgentContext>

// ─── Library adapter ───────────────────────────────────────────────────────────

export type LibraryAdapter  = z.infer<typeof LibraryAdapter>
export type ComponentAdapter = z.infer<typeof ComponentAdapter>
