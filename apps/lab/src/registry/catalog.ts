import { defineCatalog } from "@json-render/core";
import { schema } from "@json-render/react/schema";
import { z } from "zod";

export const componentCatalog = defineCatalog(schema, {
  components: {
    SurfaceCard: {
      description: "A Material-inspired surface for grouping related content.",
      props: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        description: z.string().optional()
      }),
      slots: ["default"]
    },
    BodyCopy: {
      description: "Supporting text inside a card or section.",
      props: z.object({
        text: z.string()
      })
    },
    Button: {
      description: "A primary call-to-action button with a filled Material-inspired style.",
      props: z.object({
        label: z.string()
      })
    }
  },
  actions: {}
});

export const catalogSummary = {
  components: {
    SurfaceCard: ["eyebrow?", "title", "description?"],
    BodyCopy: ["text"],
    Button: ["label"]
  }
} as const;
