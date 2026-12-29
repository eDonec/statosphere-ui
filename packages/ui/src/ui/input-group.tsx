import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { Slot } from "../lib/slot";
import { styled } from "../lib/style";
import { variants, type VariantProps } from "../lib/variants";
import focusControl from "../behaviours/focus-control.client";
import { Button, type ButtonProps } from "./button";
import { Input } from "./input";
import { Textarea } from "./textarea";

export function InputGroup({ class: look, ...props }: Props<"div">) {
  return (
    <div
      data-slot="input-group"
      use={focusControl}
      role="group"
      class={cn("group/input-group cn-input-group relative flex w-full min-w-0 items-center outline-none has-[>textarea]:h-auto", look)}
      {...props}
    />
  );
}

const base = "cn-input-group-addon flex cursor-text items-center justify-center select-none";

const looks = {
  align: {
    "inline-start": "cn-input-group-addon-align-inline-start order-first",
    "inline-end": "cn-input-group-addon-align-inline-end order-last",
    "block-start": "cn-input-group-addon-align-block-start order-first w-full justify-start",
    "block-end": "cn-input-group-addon-align-block-end order-last w-full justify-start",
  },
} as const;

const inputGroupAddonVariants = variants(base, { variants: looks, defaults: { align: "inline-start" } });

export function InputGroupAddon({ class: look, align = "inline-start", children, style, ...props }: Props<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  const slot = $use(Slot);
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}

      {...slot?.attributes}
      {...props}
      style={slot?.attributes.style ? styled(slot.attributes.style, style) : style}
      class={inputGroupAddonVariants({ align, class: [slot?.attributes.class, look] })}
    >
      <Slot.Provider value={null}>{children ?? slot?.children}</Slot.Provider>
    </div>
  );
}

const buttonBase = "cn-input-group-button flex items-center shadow-none";

const buttonLooks = {
  size: {
    xs: "cn-input-group-button-size-xs",
    sm: "cn-input-group-button-size-sm",
    "icon-xs": "cn-input-group-button-size-icon-xs",
    "icon-sm": "cn-input-group-button-size-icon-sm",
  },
} as const;

const inputGroupButtonVariants = variants(buttonBase, { variants: buttonLooks, defaults: { size: "xs" } });

export function InputGroupButton({
  class: look,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<ButtonProps, "size" | "type"> & VariantProps<typeof inputGroupButtonVariants> & { type?: "button" | "submit" | "reset" }) {
  return <Button type={type} data-size={size} variant={variant} class={inputGroupButtonVariants({ size, class: look })} {...props} />;
}

export function InputGroupText({ class: look, ...props }: Props<"span">) {
  return <span class={cn("cn-input-group-text flex items-center [&_svg]:pointer-events-none", look)} {...props} />;
}

export function InputGroupInput({ class: look, ...props }: Props<"input">) {
  return <Input data-slot="input-group-control" class={cn("cn-input-group-input flex-1", look)} {...props} />;
}

export function InputGroupTextarea({ class: look, ...props }: Props<"textarea">) {
  return <Textarea data-slot="input-group-control" class={cn("cn-input-group-textarea flex-1 resize-none", look)} {...props} />;
}
