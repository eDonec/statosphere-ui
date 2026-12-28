import { Head } from "statosphere";
import { changes } from "../changelog";
import { Body } from "./body";
import { IconRss } from "@statosphere/ui/icons/tabler";
import { Frame } from "./page";

const latest = changes.slice(0, 5);
const older = changes.slice(5);
const link = "text-[0.8rem] text-muted-foreground no-underline transition-colors hover:text-foreground";

const Aside = () => (
  <nav aria-label="On this page" class="flex flex-col gap-2 p-4 pt-0 text-sm">
    <p class="h-6 text-xs font-medium text-muted-foreground">On This Page</p>
    {latest.map(({ url, meta }) => (
      <a href={url} class={link}>
        {meta.title}
      </a>
    ))}
    <a href="#more-updates" class={link}>
      More Updates
    </a>
  </nav>
);

export const Changelog = () => (
  <Frame aside={<Aside />}>
    <Head>
      <title>Changelog</title>
      <meta name="description" content="Latest updates and announcements." />
    </Head>
    <div class="flex flex-col gap-2">
      <div class="flex items-center justify-between">
        <h1 class="scroll-m-24 text-4xl font-semibold tracking-tight sm:text-3xl">Changelog</h1>
        <a href="/rss.xml" class="inline-flex h-8 items-center gap-1.5 rounded-md bg-secondary px-3 text-sm font-medium text-secondary-foreground hover:bg-secondary/80 [&_svg]:size-4">
          <IconRss /> RSS
        </a>
      </div>
      <p class="text-[1.05rem] text-muted-foreground sm:text-base sm:text-balance md:max-w-[80%]">
        Latest updates and announcements. Entries marked shadcn/ui are the history of the original project, written by its team.
      </p>
    </div>
    <div class="w-full flex-1 pb-16 sm:pb-0">
      {latest.map(({ meta, body }) => (
        <article class="mb-12 border-b pb-12">
          <h2 class="font-heading text-xl font-semibold tracking-tight">{meta.title}</h2>
          <Origin of={meta.origin} />
          <div class="typeset mt-6 *:first:mt-0">
            <Body content={body} />
          </div>
        </article>
      ))}
      <div id="more-updates" class="mb-24 scroll-mt-24">
        <h2 class="mb-6 font-heading text-xl font-semibold tracking-tight">More Updates</h2>
        <div class="grid auto-rows-fr gap-3 sm:grid-cols-2">
          {older.map(({ url, meta }) => {
            const [date, ...title] = meta.title.split(" - ");
            return (
              <a href={url} class="flex w-full flex-col rounded-2xl bg-surface px-4 py-3 text-surface-foreground transition-colors hover:bg-surface/80">
                <span class="text-xs text-muted-foreground">{date}</span>
                <span class="text-sm font-medium">{title.join(" - ")}</span>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  </Frame>
);

export const Origin = ({ of }: { of?: string | undefined }) => (of ? <p class="mt-1 text-sm text-muted-foreground">From the changelog of {of}, written by its team</p> : null);
