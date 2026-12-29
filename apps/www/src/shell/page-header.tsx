import { buttonVariants } from "@statosphere/ui/button";
import { cn } from "@statosphere/ui/lib/cn";
import type { Props } from "@statosphere/ui/lib/props";
import { Announcement } from "./announcement";

export const PageHeader = ({ class: look, children, ...props }: Props<"section">) => (
  <section class={cn("style-luma border-grid", look)} {...props}>
    <div class="container-wrapper">
      <div class="container flex flex-col items-center gap-2 px-6 py-8 text-center md:py-16 lg:py-20 xl:gap-4">{children}</div>
    </div>
  </section>
);

export const PageHeaderHeading = ({ class: look, children, ...props }: Props<"h1">) => (
  <h1
    class={cn(
      "leading-tighter max-w-3xl text-3xl font-semibold tracking-tight text-balance text-primary lg:leading-[1.1] lg:font-semibold xl:text-5xl xl:tracking-tighter",
      look,
    )}
    {...props}
  >
    {children}
  </h1>
);

export const PageHeaderDescription = ({ class: look, ...props }: Props<"p">) => (
  <p class={cn("max-w-4xl text-base text-balance text-foreground sm:text-lg", look)} {...props} />
);

export const PageActions = ({ class: look, ...props }: Props<"div">) => (
  <div class={cn("flex w-full items-center justify-center gap-2 pt-2 [&_[data-slot=button]]:shadow-none", look)} {...props} />
);

interface Action {
  href: string;
  label: string;
}

export const Hero = ({ title, description, first, second, wide, class: look }: { title: string; description: string; first: Action; second: Action; wide?: boolean; class?: string }) => (
  <PageHeader class={look}>
    <Announcement />
    <PageHeaderHeading class={wide ? "max-w-4xl" : undefined}>{title}</PageHeaderHeading>
    <PageHeaderDescription>{description}</PageHeaderDescription>
    <PageActions>
      <a href={first.href} data-slot="button" class={buttonVariants({ class: "h-[35px]" })}>
        {first.label}
      </a>
      <a href={second.href} data-slot="button" class={buttonVariants({ variant: "secondary" })}>
        {second.label}
      </a>
    </PageActions>
  </PageHeader>
);
