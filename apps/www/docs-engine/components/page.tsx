import type { Children } from "statosphere";
import { groups } from "docs:content";
import { MarkdownCopy } from "../copy";
import type { NavPage, Page } from "../model";
import { Body } from "./body";
import code from "./code.client";
import { Contents } from "./contents";
import { CopyPage } from "./copy-page";
import { IconArrowLeft, IconArrowRight } from "@statosphere/ui/icons/tabler";
import { Origin } from "./origin";
import "../palette.css";
import "../docs.css";

const local = groups.flatMap(({ pages }) => pages).filter(({ url }) => url.startsWith("/docs/"));
const ordered = local.filter(({ url }, index) => local.findIndex((other) => other.url === url) === index && !url.startsWith("/docs/changelog/"));

const around = (url: string): { previous: NavPage | undefined; next: NavPage | undefined } => {
  const at = ordered.findIndex((page) => page.url === url);
  return at < 0 ? { previous: undefined, next: undefined } : { previous: ordered[at - 1], next: ordered[at + 1] };
};

const square = "extend-touch-target inline-flex size-8 items-center justify-center rounded-md bg-secondary text-secondary-foreground transition-colors hover:bg-secondary/80 md:size-7 [&_svg]:size-4";
const wide = "inline-flex h-8 items-center gap-1.5 rounded-md bg-secondary px-3 text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary/80 [&_svg]:size-4";

const Credit = () => (
  <div class="group relative flex flex-col gap-2 rounded-2xl bg-surface p-6 text-sm text-surface-foreground">
    <div class="text-base leading-tight font-semibold text-balance group-hover:underline">Built with StatoSphere</div>
    <div class="text-muted-foreground">Plain HTML, and a small script for each component that needs one.</div>
    <span class="mt-2 inline-flex h-8 w-fit items-center rounded-md border bg-background px-3 text-sm font-medium text-foreground">Learn more</span>
    <a href="https://www.statosphere.dev/docs" target="_blank" rel="noopener" class="absolute inset-0">
      <span class="sr-only">Read about StatoSphere</span>
    </a>
  </div>
);

export const Frame = ({ aside, children }: { aside: Children; children: Children }) => (
  <div data-slot="docs" class="flex scroll-mt-24 items-stretch pb-8 text-[1.05rem] sm:text-[15px] xl:w-full">
    <div class="flex min-w-0 flex-1 flex-col">
      <div class="h-(--top-spacing) shrink-0" />
      <div class="mx-auto flex w-full max-w-160 min-w-0 flex-1 flex-col gap-6 px-4 py-6 text-foreground md:px-0 lg:py-8" use={code}>
        {children}
      </div>
    </div>
    <div class="sticky top-[calc(var(--header-height)+1px)] z-30 ml-auto hidden h-[90svh] w-(--sidebar-width) flex-col gap-4 overflow-hidden overscroll-none pb-8 xl:flex">
      <div class="h-(--top-spacing) shrink-0" />
      <div class="flex scroll-fade scrollbar-none flex-col gap-8 overflow-y-auto px-8">{aside}</div>
      <div class="hidden flex-1 flex-col gap-6 px-6 xl:flex">
        <Credit />
      </div>
    </div>
  </div>
);

export function Article({ page, address }: { page: Page; address: string }) {
  const { previous, next } = around(page.url);
  const file = page.slug ? `/docs/${page.slug}.md` : "/docs.md";
  return (
    <Frame aside={page.toc.length > 0 ? <Contents headings={page.toc} /> : null}>
      <div class="flex flex-col gap-2">
        <div class="flex items-center justify-between md:items-start">
          <h1 class="scroll-m-24 text-3xl font-semibold tracking-tight">{page.meta.title}</h1>
          <div class="docs-nav flex items-center gap-2">
            <div class="hidden sm:block">
              <CopyPage url={address} file={file} />
            </div>
            <div class="ml-auto flex gap-2">
              {previous ? (
                <a class={square} href={previous.url} rel="prev">
                  <IconArrowLeft />
                  <span class="sr-only">Previous</span>
                </a>
              ) : null}
              {next ? (
                <a class={square} href={next.url} rel="next">
                  <span class="sr-only">Next</span>
                  <IconArrowRight />
                </a>
              ) : null}
            </div>
          </div>
        </div>
        <p class="text-[1.05rem] text-muted-foreground sm:text-base sm:text-balance md:max-w-[80%]">{page.meta.description}</p>
        <Origin page={page} />
      </div>
      <div class="typeset w-full flex-1 pb-16 [&>[data-slot=alert]]:first:mt-0 sm:pb-0">
        <MarkdownCopy.Provider value={file}>
          <Body content={page.body} />
        </MarkdownCopy.Provider>
      </div>
      <div class="hidden h-16 w-full items-center gap-2 px-4 sm:flex sm:px-0">
        {previous ? (
          <a class={wide} href={previous.url}>
            <IconArrowLeft /> {previous.title}
          </a>
        ) : null}
        {next ? (
          <a class={[wide, "ml-auto"]} href={next.url}>
            {next.title} <IconArrowRight />
          </a>
        ) : null}
      </div>
    </Frame>
  );
}
