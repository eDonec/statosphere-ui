import type { Children } from "statosphere";
import { cn } from "./cn";
import type { Props } from "./props";
import { styled } from "./style";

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
  const style = styled(own.style, outer.style);
  const anchors = new Set(Array.from(style.matchAll(/(?:^|;)\s*anchor-name:([^;]+)/g), ([, name]) => name!.trim()));
  return { ...all, style: anchors.size > 1 ? `${style}anchor-name:${[...anchors].join(", ")};` : style };
};

export function Part({ render, attributes, children }: { render: Render; attributes: Attributes; children?: Children }) {
  const outer = $use(Slot);
  const all: Attributes = { ...merged(attributes, outer?.attributes), class: cn(attributes.class, outer?.attributes.class) };
  const content = children ?? outer?.children;
  return typeof render === "function" ? (
    <Slot.Provider value={null}>{render({ ...all, children: content })}</Slot.Provider>
  ) : (
    <Offered attributes={all} content={content} render={render} />
  );
}

function Offered({ attributes, content, render }: { attributes: Attributes; content?: Children; render: JSX.Element }) {
  let taken = false;
  const offer = {
    get attributes() {
      taken = true;
      return attributes;
    },
    children: content,
  };
  return (
    <Slot.Provider value={offer}>
      {render}
      <Checked taken={() => taken} part={String(attributes["data-slot"] ?? "part")} />
    </Slot.Provider>
  );
}

function Checked({ taken, part }: { taken: () => boolean; part: string }) {
  if (!taken())
    throw new Error(
      `\`${part}\` was given a \`render\` that takes neither its attributes nor its children, such as a plain element. The page would show it empty. Write a function in its place: render={(props) => <a href="/x" {...props} />}. A component of your own reads them with \`$use(Slot)\`, as Button does.`,
    );
  return null;
}

export function Box({ render, children, ...props }: Props<"div"> & { render?: Render }) {
  return render ? (
    <Part render={render} attributes={props as Attributes}>
      {children}
    </Part>
  ) : (
    <div {...props}>{children}</div>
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
