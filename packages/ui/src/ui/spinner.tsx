import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";
import type { Props } from "../lib/props";

export function Spinner({ class: look, ...props }: Props<"svg">) {
  return (
    <Icon
      lucide="Loader2Icon"
      tabler="IconLoader"
      hugeicons="Loading03Icon"
      phosphor="SpinnerIcon"
      remixicon="RiLoaderLine"
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      class={cn("size-4 animate-spin", look)}
      {...props}
    />
  );
}
