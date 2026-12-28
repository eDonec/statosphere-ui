import { raw } from "statosphere";
import type { Heading } from "../model";

export function Contents({ headings }: { headings: readonly Heading[] }) {
  let active = $state("");

  $client(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) if (isIntersecting) active = target.id;
      },
      { rootMargin: "0% 0% -80% 0%" },
    );
    for (const heading of document.querySelectorAll("[data-slot=docs] :is(h2, h3, h4)[id]")) observer.observe(heading);
  });

  return (
    <nav aria-label="On this page" class="flex flex-col gap-2 p-4 pt-0 text-sm">
      <p class="h-6 bg-background text-xs font-medium text-muted-foreground">On This Page</p>
      {headings.map(({ id, depth, title }) => (
        <a
          href={`#${id}`}
          class="text-[0.8rem] text-muted-foreground no-underline transition-colors hover:text-foreground data-[active=true]:font-medium data-[active=true]:text-foreground data-[depth=3]:pl-4 data-[depth=4]:pl-6"
          data-active={active === id}
          data-depth={depth}
        >
          {raw(title)}
        </a>
      ))}
    </nav>
  );
}
