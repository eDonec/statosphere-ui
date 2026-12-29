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

export type PartProps = Props<"button"> & { render?: Render };

export function ButtonPart({ render, attributes, children, ...props }: PartProps & { attributes: Attributes }) {
  const slot = $use(Slot);
  const outer = slot?.attributes.class;
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes) }}>
      {children}
    </Part>
  ) : (
    <button type="button" {...attributes} {...slot?.attributes} {...props} {...(outer ? { class: `${outer} ${props.class ?? ""}` } : {})}>
      <Slot.Provider value={null}>{children ?? slot?.children}</Slot.Provider>
    </button>
  );
}
