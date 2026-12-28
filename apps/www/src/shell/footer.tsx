import type { Children } from "statosphere";
import { site } from "../config";

const Out = ({ href, children }: { href: string; children: Children }) => (
  <a href={href} target="_blank" rel="noreferrer" class="font-medium underline underline-offset-4">
    {children}
  </a>
);

export const Footer = () => (
  <footer class="group-has-[.docs-nav]/body:pb-20 group-has-[.section-soft]/body:bg-surface/40 group-has-[[data-slot=designer]]/body:hidden group-has-[[data-slot=docs]]/body:hidden group-has-[.docs-nav]/body:sm:pb-0 dark:bg-transparent dark:group-has-[.section-soft]/body:bg-surface/40 3xl:fixed:bg-transparent">
    <div class="container-wrapper px-4 xl:px-6">
      <div class="flex min-h-(--footer-height) items-center justify-between">
        <p class="w-full px-1 py-3 text-center text-xs leading-loose text-balance text-muted-foreground sm:text-sm">
          The design is the work of <Out href={site.links.shadcn}>shadcn</Out> and the <Out href={site.links.contributors}>contributors</Out> of{" "}
          <Out href={site.links.original}>shadcn/ui</Out>. This is an independent port to <Out href={site.links.statosphere}>StatoSphere</Out>, not affiliated with them. The source code is on{" "}
          <Out href={site.links.github}>GitHub</Out>.
        </p>
      </div>
    </div>
  </footer>
);
