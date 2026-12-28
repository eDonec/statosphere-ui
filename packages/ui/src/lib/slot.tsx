import type { Children } from "statosphere";
import { cn } from "./cn";

export type Attributes = { [name: `data-${string}` | `aria-${string}`]: string | number | boolean | undefined } & Pick<
  JSX.IntrinsicElements["button"],
  "id" | "role" | "tabindex" | "disabled" | "command" | "commandfor" | "popovertarget" | "popovertargetaction"
> & { class?: string };
export type RenderProps = Omit<Attributes, "disabled" | "command" | "commandfor" | "popovertarget" | "popovertargetaction"> & { children?: Children };
export type Render = JSX.Element | ((props: RenderProps) => JSX.Element);

export const Slot = $context<{ attributes: Attributes; children?: Children } | null>(null);

export function Part({ render, attributes, children }: { render: Render; attributes: Attributes; children?: Children }) {
  const outer = $use(Slot);
  const all: Attributes = { ...attributes, ...outer?.attributes, class: cn(attributes.class, outer?.attributes.class) };
  const content = children ?? outer?.children;
  return typeof render === "function" ? (
    <Slot.Provider value={null}>{render({ ...all, children: content })}</Slot.Provider>
  ) : (
    <Slot.Provider value={{ attributes: all, children: content }}>{render}</Slot.Provider>
  );
}
