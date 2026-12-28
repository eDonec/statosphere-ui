import { cn } from "../lib/cn";
import type { Props } from "../lib/props";

export function Textarea({ class: look, ...props }: Props<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      class={cn(
        "cn-textarea flex field-sizing-content min-h-16 w-full outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
        look,
      )}
      {...props}
    />
  );
}
