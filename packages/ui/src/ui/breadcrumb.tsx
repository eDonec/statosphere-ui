import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { type Attributes, Part, type Render } from "../lib/slot";
import { Icon } from "../icons/icon";

export function Breadcrumb({ class: look, ...props }: Props<"nav">) {
  return <nav aria-label="breadcrumb" data-slot="breadcrumb" class={cn("cn-breadcrumb", look)} {...props} />;
}

export function BreadcrumbList({ class: look, ...props }: Props<"ol">) {
  return <ol data-slot="breadcrumb-list" class={cn("cn-breadcrumb-list flex flex-wrap items-center wrap-break-word", look)} {...props} />;
}

export function BreadcrumbItem({ class: look, ...props }: Props<"li">) {
  return <li data-slot="breadcrumb-item" class={cn("cn-breadcrumb-item inline-flex items-center", look)} {...props} />;
}

export function BreadcrumbLink({ class: look, render, children, ...props }: Props<"a"> & { render?: Render }) {
  const own = cn("cn-breadcrumb-link", look);
  return render ? (
    <Part render={render} attributes={{ "data-slot": "breadcrumb-link", ...(props as Attributes), class: own }}>
      {children}
    </Part>
  ) : (
    <a data-slot="breadcrumb-link" class={own} {...props}>
      {children}
    </a>
  );
}

export function BreadcrumbPage({ class: look, ...props }: Props<"span">) {
  return <span data-slot="breadcrumb-page" role="link" aria-disabled="true" aria-current="page" class={cn("cn-breadcrumb-page", look)} {...props} />;
}

export function BreadcrumbSeparator({ children, class: look, ...props }: Props<"li">) {
  return (
    <li data-slot="breadcrumb-separator" role="presentation" aria-hidden="true" class={cn("cn-breadcrumb-separator", look)} {...props}>
      {children ?? (
        <Icon
          lucide="ChevronRightIcon"
          tabler="IconChevronRight"
          hugeicons="ArrowRight01Icon"
          phosphor="CaretRightIcon"
          remixicon="RiArrowRightSLine"
          class="cn-rtl-flip"
        />
      )}
    </li>
  );
}

export function BreadcrumbEllipsis({ class: look, ...props }: Props<"span">) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      class={cn("cn-breadcrumb-ellipsis flex items-center justify-center", look)}
      {...props}
    >
      <Icon lucide="MoreHorizontalIcon" tabler="IconDots" hugeicons="MoreHorizontalCircle01Icon" phosphor="DotsThreeIcon" remixicon="RiMoreLine" />
      <span class="sr-only">More</span>
    </span>
  );
}
