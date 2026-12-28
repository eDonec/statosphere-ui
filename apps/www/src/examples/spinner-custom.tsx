import { LoaderIcon } from "@statosphere/ui/icons/lucide";
import { cn } from "@statosphere/ui/lib/cn";
import type { Props } from "@statosphere/ui/lib/props";

function Spinner({ class: look, ...props }: Props<"svg">) {
  return <LoaderIcon role="status" aria-label="Loading" class={cn("size-4 animate-spin", look)} {...props} />;
}

export default function SpinnerCustom() {
  return (
    <div class="flex items-center gap-4">
      <Spinner />
    </div>
  );
}
