import { Button, buttonVariants } from "@statosphere/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@statosphere/ui/drawer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@statosphere/ui/tabs";
import type { Children } from "statosphere";
import { commands, managers } from "../../docs-engine/commands";
import { preferences } from "../../docs-engine/preferences";
import { codeOf, importTypeset } from "./code";
import { Copy } from "./copy";
import { typeset } from "./store";

const pre = "scrollbar-none overflow-x-auto p-3 font-mono text-sm leading-relaxed";
const box = "relative rounded-lg bg-muted/60";

const Step = ({ step, title, children }: { step: number; title: string; children: Children }) => (
  <section class="flex flex-col gap-2.5">
    <h3 class="text-sm font-medium">
      {`${step}. ${title}`}
    </h3>
    {children}
  </section>
);

const Prose = ({ children }: { children: Children }) => <p class="text-sm leading-relaxed text-muted-foreground">{children}</p>;

function Picked({ part, class: look }: { part: "imports" | "preset" | "usage" | "prompt"; class?: string }) {
  return (
    <div class={box}>
      <pre class={[pre, look]} tabindex={0}>
        {codeOf(typeset.params)[part]}
      </pre>
    </div>
  );
}

function Install() {
  return (
    <div class="rounded-lg bg-muted/60">
      <div class="flex items-center gap-3 px-3 pt-2">
        {managers.map((name) => (
          <button
            type="button"
            aria-pressed={preferences.manager === name}
            class="font-mono text-xs text-muted-foreground transition-colors hover:text-foreground aria-pressed:text-foreground"
            onClick={() => (preferences.manager = name)}
          >
            {name}
          </button>
        ))}
      </div>
      <pre class="scrollbar-none overflow-x-auto p-3 font-mono text-xs leading-relaxed" tabindex={0}>
        {commands(codeOf(typeset.params).install)![preferences.manager]}
      </pre>
    </div>
  );
}

function CopyPrompt() {
  return <Copy text={codeOf(typeset.params).prompt} label="Copy Prompt" />;
}

const Docs = () => (
  <Tabs defaultValue="docs" class="flex min-h-0 flex-1 flex-col gap-0">
    <div class="flex items-center justify-between gap-2 border-b px-4 py-3">
      <TabsList>
        <TabsTrigger value="docs">Docs</TabsTrigger>
        <TabsTrigger value="prompt">Prompt</TabsTrigger>
      </TabsList>
    </div>
    <div class="min-h-0 flex-1 scroll-fade scrollbar-none overflow-y-auto p-4 md:p-6">
      <TabsContent value="docs" class="flex flex-col gap-6">
        <Step step={1} title="Create typeset.css">
          <Prose>
            Copy the stylesheet into a <code class="font-mono">typeset.css</code> file next to your main CSS file, then import it:
          </Prose>
          <Copy file="/typeset.css" label="Copy typeset.css" />
          <div class={box}>
            <pre class={pre} tabindex={0}>
              {importTypeset}
            </pre>
          </div>
        </Step>
        <Step step={2} title="Add the fonts">
          <Install />
          <Prose>Then import them in your CSS file:</Prose>
          <Picked part="imports" />
        </Step>
        <Step step={3} title="Create your custom typeset">
          <Picked part="preset" />
        </Step>
        <Step step={4} title="Wrap your content">
          <Picked part="usage" />
        </Step>
      </TabsContent>
      <TabsContent value="prompt" class="flex flex-col gap-2.5">
        <Prose>One prompt with your picks baked in. Copy it and paste it into your coding agent.</Prose>
        <Picked part="prompt" class="max-h-102 scroll-fade overflow-y-auto whitespace-pre-wrap" />
        <CopyPrompt />
      </TabsContent>
    </div>
  </Tabs>
);

export const Panel = () => (
  <div class="hidden w-88 flex-col items-start gap-3 xl:flex 2xl:w-104">
    <div class="isolate flex max-h-[calc(100vh-16rem)] w-full flex-col overflow-hidden rounded-2xl bg-background ring-1 ring-foreground/10">
      <Docs />
    </div>
    <a href="/docs/typeset/" data-slot="button" class={buttonVariants({ variant: "link", size: "sm", class: "text-muted-foreground" })}>
      Read the docs
    </a>
  </div>
);

const Sheet = ({ side, name, look }: { side: "down" | "right"; name: string; look?: string }) => (
  <Drawer swipeDirection={side}>
    <DrawerContent data-dialog={name} class={look}>
      <DrawerHeader>
        <DrawerTitle>Get Code</DrawerTitle>
        <DrawerDescription>Install typeset with the values you picked.</DrawerDescription>
      </DrawerHeader>
      <Docs />
      <DrawerFooter>
        <DrawerClose render={<Button variant="outline" />}>Done</DrawerClose>
      </DrawerFooter>
    </DrawerContent>
  </Drawer>
);

export const GetCode = () => (
  <>
    <Sheet side="right" name="code" />
    <Sheet side="down" name="code-narrow" look="max-h-[85svh]" />
  </>
);
