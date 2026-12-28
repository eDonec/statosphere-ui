import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { Icon } from "../icons/icon";
import { type ButtonProps, buttonVariants } from "./button";

export function Pagination({ class: look, ...props }: Props<"nav">) {
  return (
    <nav role="navigation" aria-label="pagination" data-slot="pagination" class={cn("cn-pagination mx-auto flex w-full justify-center", look)} {...props} />
  );
}

export function PaginationContent({ class: look, ...props }: Props<"ul">) {
  return <ul data-slot="pagination-content" class={cn("cn-pagination-content flex items-center", look)} {...props} />;
}

export function PaginationItem(props: Props<"li">) {
  return <li data-slot="pagination-item" {...props} />;
}

type PaginationLinkProps = Props<"a"> & Pick<ButtonProps, "size"> & { isActive?: boolean };

export function PaginationLink({ class: look, isActive, size = "icon", ...props }: PaginationLinkProps) {
  const own = {
    active: buttonVariants({ variant: "outline", size, class: ["cn-pagination-link", look] }),
    rest: buttonVariants({ variant: "ghost", size, class: ["cn-pagination-link", look] }),
  };
  return (
    <a
      data-slot="pagination-link"
      {...props}
      aria-current={isActive ? "page" : undefined}
      data-active={isActive === undefined ? undefined : `${isActive}`}
      class={isActive ? own.active : own.rest}
    />
  );
}

export function PaginationPrevious({ class: look, text = "Previous", ...props }: PaginationLinkProps & { text?: string }) {
  return (
    <PaginationLink aria-label="Go to previous page" size="default" class={cn("cn-pagination-previous", look)} {...props}>
      <Icon
        lucide="ChevronLeftIcon"
        tabler="IconChevronLeft"
        hugeicons="ArrowLeft01Icon"
        phosphor="CaretLeftIcon"
        remixicon="RiArrowLeftSLine"
        data-icon="inline-start"
        class="cn-rtl-flip"
      />
      <span class="cn-pagination-previous-text hidden sm:block">{text}</span>
    </PaginationLink>
  );
}

export function PaginationNext({ class: look, text = "Next", ...props }: PaginationLinkProps & { text?: string }) {
  return (
    <PaginationLink aria-label="Go to next page" size="default" class={cn("cn-pagination-next", look)} {...props}>
      <span class="cn-pagination-next-text hidden sm:block">{text}</span>
      <Icon
        lucide="ChevronRightIcon"
        tabler="IconChevronRight"
        hugeicons="ArrowRight01Icon"
        phosphor="CaretRightIcon"
        remixicon="RiArrowRightSLine"
        data-icon="inline-end"
        class="cn-rtl-flip"
      />
    </PaginationLink>
  );
}

export function PaginationEllipsis({ class: look, ...props }: Props<"span">) {
  return (
    <span aria-hidden data-slot="pagination-ellipsis" class={cn("cn-pagination-ellipsis flex items-center justify-center", look)} {...props}>
      <Icon lucide="MoreHorizontalIcon" tabler="IconDots" hugeicons="MoreHorizontalCircle01Icon" phosphor="DotsThreeIcon" remixicon="RiMoreLine" />
      <span class="sr-only">More pages</span>
    </span>
  );
}
