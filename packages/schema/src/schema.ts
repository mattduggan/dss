import { z } from "zod"

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** DTCG-style token reference: {path.to.token} */
const TokenRef = z.string().regex(
  /^\{[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*)*\}$/,
  "Token reference must be in the form {path.to.token}"
)

/** CSS color value — hex, oklch(), hsl(), named, or a token reference (possibly embedded in a CSS expression) */
const CssColor = z.string().min(1)

// ─── DTCG Token Primitives ────────────────────────────────────────────────────

export const ColorToken = z.object({
  $value: CssColor,
  $type: z.literal("color"),
  $description: z.string().optional(),
  $extensions: z.record(z.string(), z.unknown()).optional(),
})

export const DimensionToken = z.object({
  $value: z.union([z.string(), z.number()]),
  $type: z.literal("dimension"),
  $description: z.string().optional(),
  /**
   * DSS extension: per-breakpoint overrides.
   * Keys match entries in DssFile.breakpoints.
   * Style Dictionary emits @media blocks for each entry.
   */
  $responsive: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
  $extensions: z.record(z.string(), z.unknown()).optional(),
})

export const FontFamilyToken = z.object({
  $value: z.string().min(1),
  $type: z.literal("fontFamily"),
  $description: z.string().optional(),
})

export const NumberToken = z.object({
  $value: z.number(),
  $type: z.literal("number"),
  $description: z.string().optional(),
})

export const DurationToken = z.object({
  $value: z.string().regex(/^\d+(\.\d+)?ms$/, "Duration must be a number followed by 'ms' (e.g. '200ms')"),
  $type: z.literal("duration"),
  $description: z.string().optional(),
})

export const CubicBezierToken = z.object({
  $value: z.string().regex(
    /^cubic-bezier\(-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?\)$/,
    "cubicBezier value must be cubic-bezier(x1, y1, x2, y2)"
  ),
  $type: z.literal("cubicBezier"),
  $description: z.string().optional(),
})

export const ShadowLayer = z.object({
  offsetX: z.string(),
  offsetY: z.string(),
  blur: z.string(),
  spread: z.string(),
  color: z.string(),
  inset: z.boolean(),
})

export const ShadowToken = z.object({
  $value: z.union([z.array(ShadowLayer).min(1), z.literal("none")]),
  $type: z.literal("shadow"),
  $description: z.string().optional(),
  $extensions: z
    .object({
      surfaceTintOpacity: z.number().min(0).max(1).optional(),
      elevationDp: z.number().min(0).optional(),
    })
    .optional(),
})

export const TypographyValue = z.object({
  fontFamily: z.string().min(1),
  fontSize: z.string().min(1),
  fontWeight: z.string().min(1),
  lineHeight: z.string().min(1),
  letterSpacing: z.string(),
})

export const TypographyToken = z.object({
  $value: TypographyValue,
  $type: z.literal("typography"),
  $description: z.string().optional(),
})

// ─── Token Sections ───────────────────────────────────────────────────────────

/**
 * tokens.colors — flat record of named color values.
 * Keys follow the pattern {family}-{tone} (e.g. primary-40, neutral-87).
 * Exactly 6 seeds are explicit hex (tone 40 per family).
 * All other tones use oklch(from {colors.family-40} tone÷100 c h).
 */
export const ColorsSection = z
  .object({ $description: z.string().optional() })
  .catchall(ColorToken)

/**
 * tokens.palette — semantic color roles.
 * Each role has light and dark color tokens (modes).
 * Style Dictionary strips the mode suffix: palette.primary.light → --palette-primary in :root.
 */
export const PaletteModeTokens = z.object({
  light: ColorToken,
  dark: ColorToken,
})

export const PaletteSection = z
  .object({ $description: z.string().optional() })
  .catchall(PaletteModeTokens)

/**
 * tokens.typeface — font family names and weight constants.
 * Values may be fontFamily tokens or number tokens (for weight constants).
 */
export const TypefaceSection = z
  .object({ $description: z.string().optional() })
  .catchall(z.union([FontFamilyToken, NumberToken]))

/**
 * tokens.typescale — 15 M3 type styles.
 * Each is a DTCG typography composite token.
 */
export const TypescaleSection = z
  .object({ $description: z.string().optional() })
  .catchall(TypographyToken)

/**
 * tokens.shape — corner radius scale.
 * Has one nested group: corner.
 */
export const ShapeCornerGroup = z
  .object({ $description: z.string().optional() })
  .catchall(DimensionToken)

export const ShapeSection = z.object({
  $description: z.string().optional(),
  corner: ShapeCornerGroup,
})

/**
 * tokens.elevation — shadow levels 0–5.
 * Values are DTCG shadow tokens with DSS $extensions for dark-mode tint opacity.
 */
export const ElevationSection = z
  .object({ $description: z.string().optional() })
  .catchall(ShadowToken)

/**
 * tokens.motion — easing curves and duration steps.
 */
export const MotionSection = z.object({
  $description: z.string().optional(),
  easing: z
    .object({ $description: z.string().optional() })
    .catchall(CubicBezierToken),
  duration: z
    .object({ $description: z.string().optional() })
    .catchall(DurationToken),
})

/**
 * tokens.state — interaction state layer opacities.
 */
export const StateSection = z
  .object({ $description: z.string().optional() })
  .catchall(NumberToken)

/**
 * tokens.layout — responsive layout tokens.
 * DimensionTokens may carry $responsive for @media output.
 */
export const LayoutSection = z
  .object({ $description: z.string().optional() })
  .catchall(DimensionToken)

// ─── Component Definitions ────────────────────────────────────────────────────

export const RuleLevel = z.enum(["must", "should", "may"])

export const Rule = z.object({
  id: z.string().min(1),
  level: RuleLevel,
  category: z.string().min(1),
  rule: z.string().min(1),
  rationale: z.string().optional(),
  antiPattern: z.string().optional(),
  wcagRef: z.string().optional(),
})

/**
 * Prop type definition.
 * Known atomic types use specific schemas for precise validation.
 * Composite type strings (e.g. "string | array", "number | [number, number]")
 * fall through to the passthrough variant — they're valid DSS but describe
 * props that accept more than one runtime shape.
 */
export const PropDefinition = z.union([
  z.object({
    type: z.literal("string"),
    required: z.boolean().optional(),
    default: z.string().optional(),
    description: z.string().optional(),
  }),
  z.object({
    type: z.literal("boolean"),
    required: z.boolean().optional(),
    default: z.boolean().optional(),
    description: z.string().optional(),
  }),
  z.object({
    type: z.literal("number"),
    required: z.boolean().optional(),
    default: z.number().optional(),
    description: z.string().optional(),
  }),
  z.object({
    type: z.literal("enum"),
    values: z.array(z.string()).min(1),
    required: z.boolean().optional(),
    default: z.string().optional(),
    description: z.string().optional(),
  }),
  z.object({
    type: z.literal("array"),
    required: z.boolean().optional(),
    description: z.string().optional(),
    minItems: z.number().optional(),
    maxItems: z.number().optional(),
  }),
  z.object({
    type: z.literal("function"),
    required: z.boolean().optional(),
    description: z.string().optional(),
  }),
  z.object({
    type: z.literal("element"),
    required: z.boolean().optional(),
    description: z.string().optional(),
  }),
  z.object({
    type: z.literal("object"),
    required: z.boolean().optional(),
    description: z.string().optional(),
  }),
  // Fallback: composite / union type strings such as "string | array"
  z.object({ type: z.string().min(1) }).passthrough(),
])

export const AccessibilitySpec = z
  .object({
    wcag: z.array(z.string()).min(1),
    ariaRole: z.string().optional(),
    keyboardNavigation: z.array(z.string()).optional(),
    minimumTouchTarget: z.string().optional(),
    notes: z.string().optional(),
  })
  .passthrough() // allow extra fields for component-specific ARIA attributes

export const FigmaVariantProperty = z.object({
  name: z.string().min(1),
  values: z.array(z.string()).min(1),
})

export const FigmaExtension = z.object({
  componentSetName: z.string().min(1),
  variantProperties: z.array(FigmaVariantProperty),
  autoLayout: z.string().optional(),
})

export const ComponentExtensions = z
  .object({
    figma: FigmaExtension.optional(),
    storybook: z
      .object({
        story: z.string().optional(),
        args: z.record(z.string(), z.unknown()).optional(),
      })
      .optional(),
  })
  .passthrough() // allow future $extensions keys

/** Breakpoint-aware component variant spec (navigation, app-bar) */
export const Adaptation = z.object({
  breakpoint: z.string().min(1),
  variant: z.string().min(1),
  description: z.string().optional(),
  note: z.string().optional(),
  fixedMeasurements: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
})

export const ComponentDefinition = z
  .object({
    name: z.string().min(1),
    description: z.string().min(1),
    m3Spec: z.string().url().optional(),
    variants: z.record(z.string(), z.record(z.string(), z.unknown())).optional(),
    props: z.record(z.string(), PropDefinition),
    fixedMeasurements: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
    tokenMappings: z.record(z.string(), z.string()).optional(),
    states: z.array(z.string()).optional(),
    adaptations: z.array(Adaptation).optional(),
    accessibility: AccessibilitySpec,
    rules: z.array(Rule),
    $extensions: ComponentExtensions.optional(),
  })
  .superRefine((comp, ctx) => {
    // Rule IDs must be unique within a component
    const ids = comp.rules.map((r) => r.id)
    const seen = new Set<string>()
    ids.forEach((id, i) => {
      if (seen.has(id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["rules", i, "id"],
          message: `Duplicate rule id "${id}" within component "${comp.name}"`,
        })
      }
      seen.add(id)
    })
  })

// ─── Guidelines ───────────────────────────────────────────────────────────────

export const GuidelinePattern = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  rule: z.string().min(1),
  components: z.array(z.string()).optional(),
  level: RuleLevel,
  implementation: z.string().optional(),
})

export const AntiPattern = z.object({
  id: z.string().min(1),
  description: z.string().min(1),
  instead: z.string().min(1),
  wcagViolation: z.string().optional(),
})

export const DecisionRule = z.object({
  id: z.string().min(1),
  question: z.string().min(1),
  answer: z.string().min(1),
  components: z.array(z.string()).optional(),
})

export const AgentContext = z.object({
  systemPrompt: z.string().min(1),
  toolUsePrefix: z.string().min(1),
})

export const Guidelines = z.object({
  patterns: z.array(GuidelinePattern),
  antiPatterns: z.array(AntiPattern),
  decisionRules: z.array(DecisionRule),
  agentContext: AgentContext,
})

// ─── Meta + Breakpoints ───────────────────────────────────────────────────────

export const WcagLevel = z.enum(["A", "AA", "AAA"])

export const DssMeta = z.object({
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "slug must be lowercase alphanumeric with hyphens"),
  name: z.string().min(1),
  creator: z.string().min(1),
  description: z.string().min(1),
  wcag: WcagLevel,
  url: z.string().optional(),
  specVersion: z.string().optional(),
  notes: z.string().optional(),
})
.passthrough() // allow extra meta fields (e.g. colorKeyPrimary)

export const Breakpoint = z.object({
  columns: z.number().int().positive(),
  margin: z.number().nonnegative(),
  gutter: z.number().nonnegative(),
  minWidth: z.number().nonnegative().optional(),
  maxWidth: z.number().nonnegative().optional(),
  note: z.string().optional(),
})

export const Breakpoints = z.record(z.string(), Breakpoint)

// ─── Library Adapter ──────────────────────────────────────────────────────────
// Separate from the DSS file itself — lives in packages/registries/adapters/

export const ComponentAdapter = z.object({
  importPath: z.string().min(1),
  exportName: z.string().min(1),
  propMapping: z.record(z.string(), z.string()).optional(),
})

export const LibraryAdapter = z.object({
  id: z
    .string()
    .regex(/^[a-z0-9-]+-[a-z0-9-]+$/, 'Adapter id must be "{library}-{styling}"'),
  library: z.string().min(1),
  styling: z.string().min(1),
  components: z.record(z.string(), ComponentAdapter),
})

// ─── Root DSS File ────────────────────────────────────────────────────────────

export const DssTokens = z.object({
  colors: ColorsSection,
  palette: PaletteSection,
  typeface: TypefaceSection,
  typescale: TypescaleSection,
  shape: ShapeSection,
  elevation: ElevationSection,
  motion: MotionSection,
  state: StateSection,
  layout: LayoutSection,
})

export const DssFile = z
  .object({
    $schema: z.string().optional(),
    $version: z.string().optional(),
    meta: DssMeta,
    breakpoints: Breakpoints,
    tokens: DssTokens,
    components: z.record(z.string(), ComponentDefinition),
    guidelines: Guidelines,
  })
  .superRefine((dss, ctx) => {
    // Guideline pattern/antiPattern/decisionRule IDs must be unique within their array
    const checkUniqueIds = (
      items: Array<{ id: string }>,
      path: string[]
    ) => {
      const seen = new Set<string>()
      items.forEach((item, i) => {
        if (seen.has(item.id)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [...path, i, "id"],
            message: `Duplicate id "${item.id}"`,
          })
        }
        seen.add(item.id)
      })
    }

    checkUniqueIds(dss.guidelines.patterns, ["guidelines", "patterns"])
    checkUniqueIds(dss.guidelines.antiPatterns, ["guidelines", "antiPatterns"])
    checkUniqueIds(dss.guidelines.decisionRules, ["guidelines", "decisionRules"])

    // $responsive keys must reference defined breakpoints
    const bpNames = new Set(Object.keys(dss.breakpoints))
    Object.entries(dss.tokens.layout).forEach(([tokenKey, token]) => {
      if (tokenKey.startsWith("$")) return
      const responsive = (token as { $responsive?: Record<string, unknown> }).$responsive
      if (!responsive) return
      Object.keys(responsive).forEach((bp) => {
        if (!bpNames.has(bp)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["tokens", "layout", tokenKey, "$responsive", bp],
            message: `Breakpoint "${bp}" used in $responsive is not defined in breakpoints`,
          })
        }
      })
    })

    // Adaptation breakpoints must reference defined breakpoints
    Object.entries(dss.components).forEach(([compId, comp]) => {
      comp.adaptations?.forEach((adaptation, i) => {
        if (!bpNames.has(adaptation.breakpoint)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["components", compId, "adaptations", i, "breakpoint"],
            message: `Breakpoint "${adaptation.breakpoint}" is not defined in breakpoints`,
          })
        }
      })
    })
  })
