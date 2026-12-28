import { cn } from "../lib/cn";
import type { Props } from "../lib/props";

export function Skeleton({ class: look, ...props }: Props<"div">) {
  return <div data-slot="skeleton" class={cn("cn-skeleton animate-pulse", look)} {...props} />;
}
