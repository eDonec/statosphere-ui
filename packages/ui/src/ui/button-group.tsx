import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { type Attributes, Part, type Render } from "../lib/slot";
import { variants, type VariantProps } from "../lib/variants";
import { Separator, type SeparatorProps } from "./separator";

const base =
  "cn-button-group flex w-fit items-stretch [&>*]:focus-visible:relative [&>*]:focus-visible:z-10 [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1";

const looks = {
  orientation: {
    horizontal:
      "cn-button-group-orientation-horizontal cn-button-group-orientation-horizontal-ui-sdk [&>[data-slot]:not([popover])]:rounded-e-none [&>[data-slot]~[data-slot]:not([popover])]:rounded-s-none [&>[data-slot]~[data-slot]:not([popover])]:border-s-0",
    vertical:
      "cn-button-group-orientation-vertical cn-button-group-orientation-vertical-ui-sdk flex-col [&>[data-slot]:not([popover])]:rounded-b-none [&>[data-slot]~[data-slot]:not([popover])]:rounded-t-none [&>[data-slot]~[data-slot]:not([popover])]:border-t-0",
  },
} as const;

export const buttonGroupVariants = variants(base, { variants: looks, defaults: { orientation: "horizontal" } });

export function ButtonGroup({ class: look, orientation, ...props }: Props<"div"> & VariantProps<typeof buttonGroupVariants>) {
  const own = {
    horizontal: buttonGroupVariants({ orientation: "horizontal", class: look }),
    vertical: buttonGroupVariants({ orientation: "vertical", class: look }),
  };
  return <div role="group" data-slot="button-group" {...props} data-orientation={orientation} class={own[orientation ?? "horizontal"]} />;
}

export function ButtonGroupText({ class: look, render, children, ...props }: Props<"div"> & { render?: Render }) {
  const own = cn("cn-button-group-text flex items-center [&_svg]:pointer-events-none", look);
  return render ? (
    <Part render={render} attributes={{ "data-slot": "button-group-text", ...(props as Attributes), class: own }}>
      {children}
    </Part>
  ) : (
    <div data-slot="button-group-text" class={own} {...props}>
      {children}
    </div>
  );
}

export function ButtonGroupSeparator({ class: look, orientation = "vertical", ...props }: SeparatorProps) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      class={cn("cn-button-group-separator relative self-stretch data-horizontal:mx-px data-horizontal:w-auto data-vertical:my-px data-vertical:h-auto", look)}
      {...props}
    />
  );
}
