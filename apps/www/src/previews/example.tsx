import type { Children } from "statosphere";
import { cn } from "@statosphere/ui/lib/cn";
import type { Props } from "@statosphere/ui/lib/props";

export const ExampleWrapper = ({ class: look, ...props }: Props<"div">) => (
  <div class="w-full bg-muted dark:bg-background">
    <div
      data-slot="example-wrapper"
      class={cn(
        "mx-auto grid min-h-screen w-full max-w-5xl min-w-0 content-center items-start gap-8 p-4 pt-2 sm:gap-12 sm:p-6 md:grid-cols-2 md:gap-8 lg:p-12 2xl:max-w-6xl",
        look,
      )}
      {...props}
    />
  </div>
);

export const Example = ({ title, class: look, containerClass, children, ...props }: Omit<Props<"div">, "title"> & { title?: string; containerClass?: string; children?: Children }) => (
  <div data-slot="example" class={cn("mx-auto flex w-full max-w-lg min-w-0 flex-col gap-1 self-stretch lg:max-w-none", containerClass)} {...props}>
    {title ? <div class="px-1.5 py-2 text-xs font-medium text-muted-foreground">{title}</div> : null}
    <div
      data-slot="example-content"
      class={cn(
        "flex min-w-0 flex-1 flex-col items-start gap-6 rounded-xl bg-card p-12 text-foreground style-lyra:rounded-none style-sera:rounded-none *:[div:not([class*='w-'])]:w-full",
        look,
      )}
    >
      {children}
    </div>
  </div>
);
