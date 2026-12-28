import { buttonVariants } from "@statosphere/ui/button";
import type { VariantProps } from "@statosphere/ui/lib/variants";
import type { Children } from "statosphere";
import { groups } from "docs:content";
import { IconAlertTriangle, IconInfoCircle } from "@statosphere/ui/icons/tabler";

const icons = { info: IconInfoCircle, warning: IconAlertTriangle };

interface Prose {
  children: Children;
  className?: string;
}

export function Callout({ title, icon, variant = "default", className, children }: Prose & { title?: string; icon?: keyof typeof icons; variant?: "default" | "info" | "warning" }) {
  const Icon = icon && icons[icon];
  return (
    <div
      data-slot="alert"
      role="note"
      data-variant={variant}
      class={[
        "not-typeset relative mt-6 grid w-auto grid-cols-[0_1fr] items-start gap-y-0.5 rounded-2xl border border-surface bg-surface px-4 py-3 text-sm text-surface-foreground has-[>svg]:grid-cols-[--spacing(4)_1fr] has-[>svg]:gap-x-3 md:-mx-1 **:[a]:font-medium **:[a]:underline **:[a]:decoration-current/30 **:[a]:hover:decoration-current **:[code]:border [&>svg]:size-4 [&>svg]:translate-y-0.5",
        className,
      ]}
    >
      {Icon ? <Icon /> : null}
      {title ? <div class="col-start-2 min-h-4 font-medium tracking-tight">{title}</div> : null}
      <div class="col-start-2 grid justify-items-start gap-1 text-sm text-card-foreground/80 [&_p]:leading-relaxed">{children}</div>
    </div>
  );
}

export const Steps = ({ className, children }: Prose) => (
  <div class={["steps mb-12 [counter-reset:step] md:ml-4 md:border-l md:pl-8 [&>h3]:step", className]}>{children}</div>
);

export const Step = ({ className, children }: Prose) => <h3 class={className}>{children}</h3>;

export const Image = ({ src, alt, width, height, className }: { src: string; alt: string; width: number; height: number; className?: string }) => (
  <img class={["mt-6 rounded-2xl border", className]} src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
);

export const LinkedCard = ({ href, className, children }: Prose & { href: string }) => (
  <a href={href} data-not-typeset class={["flex w-full flex-col rounded-2xl bg-surface p-6 text-surface-foreground transition-colors hover:bg-surface/80", className ?? "items-center sm:p-10"]}>
    {children}
  </a>
);

export const Kbd = ({ children }: { children: Children }) => (
  <kbd data-slot="kbd" class="pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center gap-1 rounded-sm bg-muted px-1 font-sans text-xs font-medium text-muted-foreground select-none">
    {children}
  </kbd>
);

export const Button = ({ href, target, variant, size, className, children }: Prose & { href: string; target?: string } & VariantProps<typeof buttonVariants>) => (
  <a href={href} target={target} rel={target ? "noopener noreferrer" : undefined} data-slot="button" class={buttonVariants({ variant, size, class: ["not-typeset", className] })}>
    {children}
  </a>
);

export function ComponentsList({ variant = "all" }: { variant?: "all" | "new" }) {
  const pages = groups.find(({ id }) => id === "components")?.pages ?? [];
  return (
    <div data-not-typeset class="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-x-8 lg:gap-x-16 lg:gap-y-6 xl:gap-x-20">
      {pages
        .filter(({ fresh }) => variant === "all" || fresh)
        .map(({ title, url, fresh }) => (
          <a href={url} class="inline-flex items-center gap-2 text-lg font-medium underline-offset-4 hover:underline md:text-base">
            {title}
            {fresh && variant === "all" ? (
              <>
                <span class="sr-only">New</span>
                <span aria-hidden="true" class="flex size-2 rounded-full bg-blue-500" />
              </>
            ) : null}
          </a>
        ))}
    </div>
  );
}

export const Accordion = ({ className, children }: Prose) => <div class={["not-typeset w-full", className]}>{children}</div>;

export const AccordionItem = ({ children }: Prose) => (
  <details name="docs-questions" class="group border-b last:border-b-0">
    {children}
  </details>
);

export const AccordionTrigger = ({ children }: Prose) => (
  <summary class="flex cursor-pointer items-start justify-between gap-4 rounded-md py-4 text-start text-sm font-medium outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
    {children}
  </summary>
);

export const AccordionContent = ({ className, children }: Prose) => <div class={["pb-4 text-sm", className]}>{children}</div>;
