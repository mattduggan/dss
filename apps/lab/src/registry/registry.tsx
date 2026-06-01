import { JSONUIProvider, Renderer, defineRegistry } from "@json-render/react";
import type { BaseComponentProps, Spec } from "@json-render/react";
import type { JSX } from "react";

import { SurfaceCard, ThemedButton } from "@mattduggan/base-ui-components";

import { componentCatalog } from "./catalog";

export const { registry } = defineRegistry(componentCatalog, {
  components: {
    SurfaceCard: ({
      props,
      children
    }: BaseComponentProps<{
      readonly eyebrow?: string;
      readonly title: string;
      readonly description?: string;
    }>) => (
      <SurfaceCard
        eyebrow={props.eyebrow}
        title={props.title}
        description={props.description}
      >
        <div className="space-y-4">{children}</div>
      </SurfaceCard>
    ),
    BodyCopy: ({ props }: BaseComponentProps<{ readonly text: string }>) => (
      <p className="text-sm leading-7 text-ink-700">{props.text}</p>
    ),
    Button: ({ props }: BaseComponentProps<{ readonly label: string }>) => (
      <ThemedButton>{props.label}</ThemedButton>
    )
  },
  actions: {}
});

export function RegistryPreview({ tree }: { readonly tree: unknown }): JSX.Element {
  return (
    <JSONUIProvider registry={registry}>
      <Renderer spec={tree as Spec} registry={registry} />
    </JSONUIProvider>
  );
}
