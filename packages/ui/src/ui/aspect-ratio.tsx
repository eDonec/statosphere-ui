import { cn } from "../lib/cn";
import type { Props } from "../lib/props";

export function AspectRatio({ ratio, class: look, ...props }: Props<"div"> & { ratio: number }) {
  return <div data-slot="aspect-ratio" style={{ "--ratio": ratio }} class={cn("relative aspect-(--ratio)", look)} {...props} />;
}
