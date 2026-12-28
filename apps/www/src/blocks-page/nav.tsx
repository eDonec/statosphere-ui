import { buttonVariants } from "@statosphere/ui/button";
import { categories } from "./data";

export const BlocksNav = ({ path }: { path: string }) => (
  <div id="blocks" class="style-vega container-wrapper scroll-mt-24">
    <div class="container flex items-center justify-between gap-4 py-4">
      <nav aria-label="Blocks" class="no-scrollbar flex items-center overflow-x-auto">
        {[{ name: "Featured", slug: "", hidden: false }, ...categories]
          .filter(({ hidden }) => !hidden)
          .map(({ name, slug }) => {
            const href = slug ? `/blocks/${slug}/` : "/blocks/";
            return (
              <a
                href={href}
                aria-current={href === path ? "page" : undefined}
                class="flex h-7 items-center justify-center px-4 text-center text-base font-medium text-muted-foreground transition-colors hover:text-primary aria-[current=page]:text-primary"
              >
                {name}
              </a>
            );
          })}
      </nav>
      <a href="/blocks/sidebar/" data-slot="button" class={buttonVariants({ variant: "secondary", size: "sm", class: "me-7 hidden shadow-none lg:flex" })}>
        Browse all blocks
      </a>
    </div>
  </div>
);
