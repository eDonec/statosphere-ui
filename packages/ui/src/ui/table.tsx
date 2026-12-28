import { cn } from "../lib/cn";
import type { Props } from "../lib/props";

export function Table({ class: look, ...props }: Props<"table">) {
  return (
    <div data-slot="table-container" class="cn-table-container">
      <table data-slot="table" class={cn("cn-table", look)} {...props} />
    </div>
  );
}

export function TableHeader({ class: look, ...props }: Props<"thead">) {
  return <thead data-slot="table-header" class={cn("cn-table-header", look)} {...props} />;
}

export function TableBody({ class: look, ...props }: Props<"tbody">) {
  return <tbody data-slot="table-body" class={cn("cn-table-body", look)} {...props} />;
}

export function TableFooter({ class: look, ...props }: Props<"tfoot">) {
  return <tfoot data-slot="table-footer" class={cn("cn-table-footer", look)} {...props} />;
}

export function TableRow({ class: look, ...props }: Props<"tr">) {
  return <tr data-slot="table-row" class={cn("cn-table-row has-aria-expanded:bg-muted/50", look)} {...props} />;
}

export function TableHead({ class: look, ...props }: Props<"th">) {
  return <th data-slot="table-head" class={cn("cn-table-head", look)} {...props} />;
}

export function TableCell({ class: look, ...props }: Props<"td">) {
  return <td data-slot="table-cell" class={cn("cn-table-cell", look)} {...props} />;
}

export function TableCaption({ class: look, ...props }: Props<"caption">) {
  return <caption data-slot="table-caption" class={cn("cn-table-caption", look)} {...props} />;
}
