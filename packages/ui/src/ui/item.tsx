import { Slot } from "statosphere";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { variants, type VariantProps } from "../lib/variants";
import { Separator, type SeparatorProps } from "./separator";
import type { Render } from "../lib/slot";

const Listed = $context(false);

export function ItemGroup({ class: look, children, ...props }: Props<"div">) {
  return (
    <div role="list" data-slot="item-group" class={cn("cn-item-group group/item-group flex w-full flex-col", look)} {...props}>
      <Listed.Provider value={true}>{children}</Listed.Provider>
    </div>
  );
}

export function ItemSeparator({ class: look, ...props }: SeparatorProps) {
  return <Separator data-slot="item-separator" orientation="horizontal" class={cn("cn-item-separator", look)} {...props} />;
}

const base =
  "cn-item group/item flex w-full flex-wrap items-center transition-colors duration-100 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [a]:transition-colors";

const looks = {
  variant: {
    default: "cn-item-variant-default",
    outline: "cn-item-variant-outline",
    muted: "cn-item-variant-muted",
  },
  size: {
    default: "cn-item-size-default",
    sm: "cn-item-size-sm",
    xs: "cn-item-size-xs",
  },
} as const;

const itemVariants = variants(base, { variants: looks, defaults: { variant: "default", size: "default" } });

export function Item({
  class: look,
  variant = "default",
  size = "default",
  render,
  children,
  ...props
}: Props<"div"> & VariantProps<typeof itemVariants> & { render?: Render }) {
  const own = cn(base, look);
  const listed = $use(Listed);
  const role = listed && props.role === undefined ? "listitem" : undefined;
  if (render && role)
    return (
      <div role={role} class="contents">
        <Slot of={render} data-slot="item" data-variant={variant} data-size={size} {...props} class={`${own} ${looks.variant[variant]} ${looks.size[size]}`}>
          <Listed.Provider value={false}>{children}</Listed.Provider>
        </Slot>
      </div>
    );
  return (
    <Slot of={render ?? <div />} data-slot="item" data-variant={variant} data-size={size} role={role} {...props} class={`${own} ${looks.variant[variant]} ${looks.size[size]}`}>
      <Listed.Provider value={false}>{children}</Listed.Provider>
    </Slot>
  );
}

const mediaBase = "cn-item-media flex shrink-0 items-center justify-center [&_svg]:pointer-events-none";

const mediaLooks = {
  variant: {
    default: "cn-item-media-variant-default",
    icon: "cn-item-media-variant-icon",
    image: "cn-item-media-variant-image",
  },
} as const;

const itemMediaVariants = variants(mediaBase, { variants: mediaLooks, defaults: { variant: "default" } });

export function ItemMedia({ class: look, variant = "default", ...props }: Props<"div"> & VariantProps<typeof itemMediaVariants>) {
  const own = cn(mediaBase, look);
  return <div data-slot="item-media" data-variant={variant} {...props} class={`${own} ${mediaLooks.variant[variant]}`} />;
}

export function ItemContent({ class: look, ...props }: Props<"div">) {
  return <div data-slot="item-content" class={cn("cn-item-content flex flex-1 flex-col [:is(&,&+template)+[data-slot=item-content]]:flex-none", look)} {...props} />;
}

export function ItemTitle({ class: look, ...props }: Props<"div">) {
  return <div data-slot="item-title" class={cn("cn-item-title line-clamp-1 flex w-fit items-center", look)} {...props} />;
}

export function ItemDescription({ class: look, ...props }: Props<"p">) {
  return (
    <p
      data-slot="item-description"
      class={cn("cn-item-description line-clamp-2 font-normal [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary", look)}
      {...props}
    />
  );
}

export function ItemActions({ class: look, ...props }: Props<"div">) {
  return <div data-slot="item-actions" class={cn("cn-item-actions flex items-center", look)} {...props} />;
}

export function ItemHeader({ class: look, ...props }: Props<"div">) {
  return <div data-slot="item-header" class={cn("cn-item-header flex basis-full items-center justify-between", look)} {...props} />;
}

export function ItemFooter({ class: look, ...props }: Props<"div">) {
  return <div data-slot="item-footer" class={cn("cn-item-footer flex basis-full items-center justify-between", look)} {...props} />;
}
