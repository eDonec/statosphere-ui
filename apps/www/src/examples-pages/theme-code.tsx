import { Button } from "@statosphere/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { IconCheck, IconCopy } from "@statosphere/ui/icons/tabler";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@statosphere/ui/tabs";
import type { ThemeText } from "./theme-text";

const colour = /^(\s*--(?!radius)[\w-]+:) (.+);$/;

const FileCss = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" class="size-4 opacity-70" aria-hidden="true">
    <path d="M0 0v20.16A3.84 3.84 0 0 0 3.84 24h16.32A3.84 3.84 0 0 0 24 20.16V3.84A3.84 3.84 0 0 0 20.16 0Zm14.256 13.08c1.56 0 2.28 1.08 2.304 2.64h-1.608c.024-.288-.048-.6-.144-.84-.096-.192-.288-.264-.552-.264-.456 0-.696.264-.696.84-.024.576.288.888.768 1.08.72.288 1.608.744 1.92 1.296q.432.648.432 1.656c0 1.608-.912 2.592-2.496 2.592-1.656 0-2.4-1.032-2.424-2.688h1.68c0 .792.264 1.176.792 1.176.264 0 .456-.072.552-.24.192-.312.24-1.176-.048-1.512-.312-.408-.912-.6-1.32-.816q-.828-.396-1.224-.936c-.24-.36-.36-.888-.36-1.536 0-1.44.936-2.472 2.424-2.448m5.4 0c1.584 0 2.304 1.08 2.328 2.64h-1.608c0-.288-.048-.6-.168-.84-.096-.192-.264-.264-.528-.264-.48 0-.72.264-.72.84s.288.888.792 1.08c.696.288 1.608.744 1.92 1.296.264.432.408.984.408 1.656.024 1.608-.888 2.592-2.472 2.592-1.68 0-2.424-1.056-2.448-2.688h1.68c0 .744.264 1.176.792 1.176.264 0 .456-.072.552-.24.216-.312.264-1.176-.048-1.512-.288-.408-.888-.6-1.32-.816-.552-.264-.96-.576-1.2-.936s-.36-.888-.36-1.536c-.024-1.44.912-2.472 2.4-2.448m-11.031.018c.711-.006 1.419.198 1.839.63.432.432.672 1.128.648 1.992H9.336c.024-.456-.096-.792-.432-.96-.312-.144-.768-.048-.888.24-.12.264-.192.576-.168.864v3.504c0 .744.264 1.128.768 1.128a.65.65 0 0 0 .552-.264c.168-.24.192-.552.168-.84h1.776c.096 1.632-.984 2.712-2.568 2.688-1.536 0-2.496-.864-2.472-2.472v-4.032c0-.816.24-1.44.696-1.848.432-.408 1.146-.624 1.857-.63" />
  </svg>
);

function Code({ text }: { text: string }) {
  let copied = $state(false);
  const lines = $derived(
    text.trimEnd().split("\n").map((line, at) => {
      const [, name = line, value = ""] = colour.exec(line) ?? [];
      return { at, name, value, look: value && (value.includes("(") ? value : `hsl(${value})`) };
    }),
  );
  return (
    <figure class="relative mt-2 overflow-hidden rounded-xl bg-code text-code-foreground">
      <figcaption class="flex items-center gap-2 border-b border-border/50 px-4 py-2.5 font-mono text-sm">
        <FileCss />
        app/globals.css
      </figcaption>
      <Button
        size="icon"
        variant="ghost"
        aria-label={copied ? "Copied" : "Copy"}
        class="group/copy absolute top-2 end-2 z-10 size-7 bg-code text-code-foreground shadow-none"
        data-copied={copied || undefined}
        onClick={async () => {
          await navigator.clipboard.writeText(text);
          copied = true;
          setTimeout(() => (copied = false), 2000);
        }}
      >
        <IconCopy class="group-data-copied/copy:hidden" />
        <IconCheck class="hidden group-data-copied/copy:block" />
      </Button>
      <pre tabindex={0} dir="ltr" class="no-scrollbar max-h-[300px] min-w-0 overflow-auto py-3.5 font-mono text-sm leading-[23px] outline-none md:max-h-[450px]">
        <code class="grid [counter-reset:line]">
          {lines.map(({ at, name, value, look }) => (
            <span key={at} class="min-h-lh pe-4 whitespace-pre [counter-increment:line] before:me-8 before:inline-block before:w-10 before:text-end before:text-muted-foreground before:content-[counter(line)]">
              {name}
              {value ? (
                <span>
                  {" "}
                  <span class="inline-block size-3 border border-border/50" style={{ "background-color": look }} /> {value};
                </span>
              ) : null}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}

export function ThemeCode() {
  let theme = $state("neutral");
  const texts = $resource(
    async ({ signal }) => {
      const answer = await fetch("/themes.json", { signal });
      if (!answer.ok) throw new Error(`The server answered ${answer.status}`);
      return (await answer.json()) as Record<string, ThemeText>;
    },
    { when: "manual", initial: {} as Record<string, ThemeText> },
  );
  const text = $derived(texts.value[theme]);
  return (
    <div
      class="contents"
      onClick={() => {
        const name = [...document.documentElement.classList].find((each) => each.startsWith("theme-"))?.slice(6);
        theme = name && name !== "default" ? name : "neutral";
        if (!text) texts.refresh();
      }}
    >
      <Dialog>
        <DialogTrigger
          render={<Button variant="secondary" size="icon-sm" class="rounded-lg border-border bg-transparent" />}
        >
          <IconCopy />
          <span class="sr-only">Copy Code</span>
        </DialogTrigger>
        <DialogContent class="rounded-2xl border-none bg-clip-padding shadow-2xl ring-4 ring-neutral-200/80 outline-none md:max-w-2xl dark:bg-neutral-800 dark:ring-neutral-900">
          <DialogHeader>
            <DialogTitle class="capitalize">{theme}</DialogTitle>
            <DialogDescription>Copy and paste the following code into your CSS file.</DialogDescription>
          </DialogHeader>
          {texts.error ? <p role="alert">The code could not be loaded.</p> : null}
          <Tabs defaultValue="oklch" class="min-w-0" aria-busy={texts.loading}>
            <TabsList class="shrink-0">
              <TabsTrigger value="oklch">OKLCH</TabsTrigger>
              <TabsTrigger value="hsl">HSL</TabsTrigger>
              <TabsTrigger value="v3">Tailwind v3</TabsTrigger>
            </TabsList>
            <TabsContent value="oklch">
              <Code text={text?.oklch ?? ""} />
            </TabsContent>
            <TabsContent value="hsl">
              <Code text={text?.hsl ?? ""} />
            </TabsContent>
            <TabsContent value="v3">
              <Code text={text?.v3 ?? ""} />
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}
