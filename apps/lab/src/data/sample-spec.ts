export const sampleSpec = {
  root: "surface-1",
  elements: {
    "surface-1": {
      type: "SurfaceCard",
      props: {
        eyebrow: "json-render",
        title: "Registry-driven themed component",
        description:
          "This section is rendered from a JSON spec backed by a typed catalog and a React registry."
      },
      children: ["copy-1", "button-1"]
    },
    "copy-1": {
      type: "BodyCopy",
      props: {
        text:
          "The catalog currently exposes a small, safe vocabulary of themed primitives that could later feed a registry or AI-driven composition workflow."
      }
    },
    "button-1": {
      type: "Button",
      props: {
        label: "Launch action"
      }
    }
  }
} as const;

