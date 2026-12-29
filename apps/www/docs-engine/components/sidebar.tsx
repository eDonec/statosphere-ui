import { groups } from "docs:content";
import type { NavPage } from "../model";

const sections = [
  { title: "Introduction", url: "/docs/" },
  { title: "Components", url: "/docs/components/" },
  { title: "Installation", url: "/docs/installation/" },
  { title: "Theming", url: "/docs/theming/" },
  { title: "CLI", url: "/docs/cli/" },
  { title: "Typeset", url: "/docs/typeset/" },
  { title: "Skills", url: "/docs/skills/" },
  { title: "Registry", url: "/docs/registry/" },
  { title: "Changelog", url: "/docs/changelog/" },
];
const leftOutGroups = new Set(["installation", "dark-mode", "changelog", "rtl"]);
const leftOutPages = new Set(["/docs/", "/docs/changelog/", "/docs/rtl/", "/docs/new/"]);
const restore = `{const box=document.currentScript.previousElementSibling,key="docs-sidebar-scroll",path=location.pathname;let kept,top=0;try{kept=JSON.parse(sessionStorage.getItem(key))}catch{}new ResizeObserver((_,sizes)=>{if(box.scrollHeight<=box.clientHeight)return;sizes.disconnect();if(kept)box.scrollTop=kept.top;if(kept?.path===path)return;const active=[...box.querySelectorAll("[aria-current=page]")].at(-1);if(!active)return;const at=active.getBoundingClientRect().top-box.getBoundingClientRect().top;if(at<0||at>box.clientHeight-60)box.scrollTop=Math.round(box.scrollTop+at-box.clientHeight/2)}).observe(box);box.addEventListener("scroll",()=>{top=box.scrollTop},{passive:true});addEventListener("pagehide",()=>{try{sessionStorage.setItem(key,JSON.stringify({path,top}))}catch{}})}`;

const Entry = ({ title, url, fresh, active, current, reach }: Omit<NavPage, "fresh"> & { fresh?: boolean; active: boolean; current: boolean; reach: string }) => (
  <li data-slot="sidebar-menu-item" class="relative">
    <a
      href={url}
      data-slot="sidebar-menu-button"
      data-active={active}
      aria-current={current ? "page" : undefined}
      class={`relative flex h-[30px] w-fit items-center gap-2 overflow-visible rounded-md border border-transparent px-2 text-[0.8rem] font-medium whitespace-nowrap outline-none after:absolute ${reach} after:left-0 after:w-(--sidebar-menu-width) after:z-0 after:rounded-md hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[active]:border-accent data-[active]:bg-accent 3xl:fixed:w-full 3xl:fixed:max-w-48`}
    >
      {title}
      {fresh ? <span class="flex size-2 rounded-full bg-blue-500" title="New" /> : null}
    </a>
  </li>
);

const height = (entries: number, gap: number) => `calc(${2 + gap * (entries - 1)}rem + ${30 * entries}px)`;
const group = "flex w-full min-w-0 shrink-0 flex-col p-2 [content-visibility:auto]";
const label = "flex h-8 shrink-0 items-center px-2 text-xs font-medium text-muted-foreground";

export const Sidebar = ({ path }: { path: string }) => (
  <aside class="sticky top-[calc(var(--header-height)+0.6rem)] z-30 hidden h-[calc(100svh-10rem)] w-(--sidebar-width) flex-col overflow-hidden overscroll-none bg-transparent [--sidebar-menu-width:--spacing(56)] lg:flex">
    <div class="absolute top-12 right-2 bottom-0 hidden h-full w-px bg-[linear-gradient(to_bottom,transparent_0%,var(--border)_10%,var(--border)_90%,transparent_100%)] lg:flex" />
    <nav aria-label="Documentation" class="relative flex min-h-0 w-(--sidebar-menu-width) flex-1 scroll-fade scrollbar-none flex-col gap-2 overflow-x-hidden overflow-y-auto pl-2.5">
      <div class={`${group} pt-12`} style={{ "contain-intrinsic-block-size": height(sections.length, 0.25) }}>
        <p class={label}>Sections</p>
        <ul class="flex w-full min-w-0 flex-col gap-1">
          {sections.map(({ title, url }) => (
            <Entry title={title} url={url} active={url === "/docs/" ? path === url : path.startsWith(url)} current={path === url} reach="after:-inset-y-[3px]" />
          ))}
        </ul>
      </div>
      {groups
        .filter(({ id }) => !leftOutGroups.has(id))
        .map(({ title, pages }) => ({ title, pages: pages.filter(({ url }) => !leftOutPages.has(url)) }))
        .map(({ title, pages }) => (
          <div class={group} style={{ "contain-intrinsic-block-size": height(pages.length, 0.125) }}>
            <p class={label}>{title}</p>
            <ul class="flex w-full min-w-0 flex-col gap-0.5">
              {pages.map((page) => (
                <Entry {...page} active={page.url === path} current={page.url === path} reach="after:-inset-y-0.5" />
              ))}
            </ul>
          </div>
        ))}
    </nav>
    <script>{restore}</script>
  </aside>
);
