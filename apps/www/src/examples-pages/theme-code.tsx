import { Button } from "@statosphere/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { IconCheck, IconCopy } from "@statosphere/ui/icons/tabler";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@statosphere/ui/tabs";
import type { ThemeText } from "./theme-text";

const colour = /^(\s*--(?!radius)[\w-]+:) (.+);$/;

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
        <FileCss class="size-4" />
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
                  <span class="inline-block size-3 border border-border/50" style={{ backgroundColor: look }} /> {value};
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
    >
      <Dialog>
        <DialogTrigger
          render={<Button variant="secondary" size="icon-sm" class="rounded-lg border bg-transparent" />}
          onClick={() => {
            const name = [...document.documentElement.classList].find((each) => each.startsWith("theme-"))?.slice(6);
            theme = name && name !== "default" ? name : "neutral";
            if (!text) texts.refresh();
          }}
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
            <TabsList>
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
