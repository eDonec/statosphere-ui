import type { Children } from "statosphere";
import { cn } from "./cn";
import type { Props } from "./props";

export type Attributes = { [name: `data-${string}` | `aria-${string}`]: string | number | boolean | undefined } & Pick<
  JSX.IntrinsicElements["button"],
  "id" | "role" | "tabindex" | "disabled" | "command" | "commandfor" | "popovertarget" | "popovertargetaction" | "style"
> & { class?: string };
export type RenderProps = Omit<Attributes, "disabled" | "command" | "commandfor" | "popovertarget" | "popovertargetaction"> & { children?: Children };
export type Render = JSX.Element | ((props: RenderProps) => JSX.Element);

export const Slot = $context<{ attributes: Attributes; children?: Children } | null>(null);

const merged = (own: Attributes, outer?: Attributes): Attributes => {
  const all = { ...own, ...outer };
  if (!own.style || !outer?.style) return all;
  const [inner, over] = [own.style, outer.style] as Record<string, string | undefined>[];
  const anchors = [inner["anchor-name"], over["anchor-name"]].filter(Boolean).join(", ");
  return { ...all, style: { ...inner, ...over, ...(anchors ? { "anchor-name": anchors } : {}) } };
};

export function Part({ render, attributes, children }: { render: Render; attributes: Attributes; children?: Children }) {
  const outer = $use(Slot);
  const all: Attributes = { ...merged(attributes, outer?.attributes), class: cn(attributes.class, outer?.attributes.class) };
  const content = children ?? outer?.children;
  return typeof render === "function" ? (
    <Slot.Provider value={null}>{render({ ...all, children: content })}</Slot.Provider>
  ) : (
    <Slot.Provider value={{ attributes: all, children: content }}>{render}</Slot.Provider>
  );
}

export type PartProps = Props<"button"> & { render?: Render };

export function ButtonPart({ render, attributes, children, ...props }: PartProps & { attributes: Attributes }) {
  const slot = $use(Slot);
  const outer = slot?.attributes.class;
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes) }} children={children} />
  ) : (
    <button type="button" {...merged(attributes, slot?.attributes)} {...props} {...(props.style ? { style: merged({ style: props.style }, slot?.attributes).style } : {})} {...(outer ? { class: `${outer} ${props.class ?? ""}` } : {})}>
      <Slot.Provider value={null}>{children ?? slot?.children}</Slot.Provider>
    </button>
  );
}
