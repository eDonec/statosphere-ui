import type { Children } from "statosphere";
import { groups } from "docs:content";
import { Button } from "@statosphere/ui/button";
import { navigation, sections } from "../config";

const bar = "absolute start-0 block h-0.5 w-4 bg-foreground transition-all duration-100 group-has-[:popover-open]/menu:top-[0.4rem]";

const Group = ({ title, children }: { title: string; children: Children }) => (
  <section class="flex flex-col gap-4">
    <h2 class="text-sm font-medium text-muted-foreground">{title}</h2>
    <div class="flex flex-col gap-3">{children}</div>
  </section>
);

const Entry = ({ href, label, fresh = false }: { href: string; label: string; fresh?: boolean }) => (
  <a href={href} class="flex items-center gap-2 text-2xl font-medium">
    {label}
    {fresh ? <span class="flex size-2 rounded-full bg-blue-500" title="New" /> : null}
  </a>
);

export const MobileNav = () => (
  <div class="group/menu flex lg:hidden">
    <Button
      variant="ghost"
      popovertarget="menu"
      class="extend-touch-target h-8 touch-manipulation border-0 justify-start gap-2.5 p-0 hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 active:bg-transparent dark:hover:bg-transparent"
    >
      <span class="relative flex h-8 w-4 items-center justify-center">
        <span class="relative size-4">
          <span class={`${bar} top-1 group-has-[:popover-open]/menu:-rotate-45`} />
          <span class={`${bar} top-2.5 group-has-[:popover-open]/menu:rotate-45`} />
        </span>
      </span>
      <span class="flex h-8 items-center text-lg leading-none font-medium">Menu</span>
    </Button>
    <nav
      id="menu"
      popover
      aria-label="Menu"
      class="no-scrollbar inset-x-0 top-(--header-height) bottom-0 m-0 h-auto w-auto max-w-none overflow-y-auto overscroll-contain border-none bg-background/90 text-foreground backdrop-blur"
    >
      <div class="flex flex-col gap-12 px-6 py-6">
        <Group title="Menu">
          {navigation.map((entry) => (
            <Entry {...entry} />
          ))}
        </Group>
        <Group title="Sections">
          {sections.map((entry) => (
            <Entry {...entry} />
          ))}
        </Group>
        <div class="flex flex-col gap-8">
          {groups.map(({ title, pages }) => (
            <Group title={title}>
              {pages.map(({ url, title: label, fresh }) => (
                <Entry href={url} label={label} fresh={fresh} />
              ))}
            </Group>
          ))}
        </div>
      </div>
    </nav>
  </div>
);
