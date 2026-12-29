import { cn } from "../lib/cn";
import type { Props } from "../lib/props";

export function Card({ class: look, size = "default", ...props }: Props<"div"> & { size?: "default" | "sm" }) {
  return <div data-slot="card" class={cn("cn-card group/card flex flex-col", look)} {...props} data-size={size} />;
}

export function CardHeader({ class: look, ...props }: Props<"div">) {
  return (
    <div
      data-slot="card-header"
      class={cn(
        "cn-card-header group/card-header @container/card-header grid auto-rows-min items-start has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]",
        look,
      )}
      {...props}
    />
  );
}

export function CardTitle({ class: look, ...props }: Props<"div">) {
  return <div data-slot="card-title" class={cn("cn-card-title cn-font-heading", look)} {...props} />;
}

export function CardDescription({ class: look, ...props }: Props<"div">) {
  return <div data-slot="card-description" class={cn("cn-card-description", look)} {...props} />;
}

export function CardAction({ class: look, ...props }: Props<"div">) {
  return <div data-slot="card-action" class={cn("cn-card-action col-start-2 row-span-2 row-start-1 self-start justify-self-end", look)} {...props} />;
}

export function CardContent({ class: look, ...props }: Props<"div">) {
  return <div data-slot="card-content" class={cn("cn-card-content", look)} {...props} />;
}

export function CardFooter({ class: look, ...props }: Props<"div">) {
  return <div data-slot="card-footer" class={cn("cn-card-footer flex items-center", look)} {...props} />;
}
