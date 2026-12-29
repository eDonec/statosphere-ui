import { Button, buttonVariants } from "@statosphere/ui/button";
import { PlusSignIcon } from "@statosphere/ui/icons/hugeicons";
import { GalleryHorizontalIcon } from "@statosphere/ui/icons/lucide";
import { Separator } from "@statosphere/ui/separator";
import shell from "../behaviours/shell.client";
import { CommandMenu } from "../command/menu";
import { navigation, site } from "../config";
import { GitHubMark } from "./marks";
import { MobileNav } from "./mobile-nav";
import { stars } from "./stars";

const link = buttonVariants({ variant: "ghost", class: "relative rounded-md border-0" });

const MainNav = ({ path }: { path: string }) => (
  <nav aria-label="Main" class="hidden items-center gap-0 lg:flex">
    {navigation.map(({ href, label }) => (
      <a href={href} data-slot="button" class={link} data-active={href === path} aria-current={href === path ? "page" : undefined}>
        {label}
      </a>
    ))}
  </nav>
);

const GitHubLink = async () => {
  const count = await stars();
  return (
    <a href={site.links.github} target="_blank" rel="noreferrer" data-slot="button" class={buttonVariants({ variant: "ghost", class: "rounded-md border-0" })} aria-label={count ? `GitHub, ${count} stars` : "GitHub"}>
      <GitHubMark />
      {count ? <span class="w-fit text-xs text-muted-foreground tabular-nums">{count}</span> : null}
    </a>
  );
};

const Divider = ({ class: look }: { class?: string }) => <Separator orientation="vertical" class={`data-vertical:h-4 data-vertical:self-center ${look ?? ""}`} />;

export const Header = ({ path, designer }: { path: string; designer: boolean }) => (
  <header use={shell} class="style-nova sticky top-0 z-50 w-full bg-background">
    <div class={["container-wrapper px-6 3xl:fixed:px-0", designer && "max-w-none"]}>
      <div class={["flex h-(--header-height) items-center 3xl:fixed:container", designer && "fixed:max-w-none"]}>
        <MobileNav />
        <MainNav path={path} />
        <div class="ms-auto flex items-center gap-2 md:flex-1 md:justify-end">
          <div class="hidden w-full flex-1 md:flex md:w-auto md:flex-none">
            <CommandMenu />
          </div>
          <Divider class="ms-2 hidden lg:block" />
          <GitHubLink />
          <Divider />
          <Button variant="ghost" size="icon" class="hidden rounded-md 3xl:flex" data-switch="layout" title="Toggle layout">
            <span class="sr-only">Toggle layout</span>
            <GalleryHorizontalIcon />
          </Button>
          <Button variant="ghost" size="icon" class="group/toggle extend-touch-target rounded-md" data-switch="mode" title="Toggle theme (D)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-4.5" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M12 3v18M12 9l4.65 -4.65M12 14.3l7.37 -7.37M12 19.6l8.85 -8.85" />
            </svg>
            <span class="sr-only">Toggle theme</span>
          </Button>
          {path === "/create/" ? (
            <div class="hidden items-center gap-2 md:flex">
              <Divider />
              <Button data-action="code">Get Code</Button>
            </div>
          ) : null}
          {designer ? null : (
            <div class="flex items-center gap-2">
              <Divider />
              <a href="/create/" data-slot="button" class={buttonVariants({ size: "sm", class: "h-[31px] rounded-lg" })}>
                <PlusSignIcon />
                New
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  </header>
);
