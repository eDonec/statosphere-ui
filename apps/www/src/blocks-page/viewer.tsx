import { Button, buttonVariants } from "@statosphere/ui/button";
import { CheckIcon, FullscreenIcon, MonitorIcon, RotateCwIcon, SmartphoneIcon, TabletIcon, TerminalIcon } from "@statosphere/ui/icons/lucide";
import { panelApi, ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@statosphere/ui/resizable";
import { Separator } from "@statosphere/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@statosphere/ui/toggle-group";
import type { Children } from "statosphere";
import copy from "../behaviours/copy-code.client";
import { type Block, tree, viewStyle } from "./data";
import { CodePanel } from "./code";
import { Viewer } from "./state";
import { Tree } from "./tree";
import "../../docs-engine/palette.css";
import "../../docs-engine/docs.css";

const tab =
  "inline-flex h-6 cursor-pointer items-center justify-center rounded-sm border border-transparent px-2 text-xs font-medium whitespace-nowrap text-foreground/60 transition-all outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-selected:bg-background aria-selected:text-foreground aria-selected:shadow-sm dark:text-muted-foreground dark:aria-selected:border-input dark:aria-selected:bg-input/30 dark:aria-selected:text-foreground";
const small = "size-6 rounded-sm p-0";

const turn = (event: KeyboardEvent & { currentTarget: HTMLElement }) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  const next = event.currentTarget.querySelector<HTMLElement>("[aria-selected=false]");
  next?.focus();
  next?.click();
};

function Frame({ name, description, height, first, code, tree: files, picture }: { name: string; description: string; height: string; first: string; code: Children; tree: Children; picture: Children }) {
  let view = $state<"preview" | "code">("preview");
  let file = $state(first);
  let width = $state("100%");
  const frame = $ref<HTMLIFrameElement>();
  const panel = `${name}-panel`;
  const address = `/view/${viewStyle}/${name}/`;

  const resize = (next = width) => {
    view = "preview";
    width = next;
    panelApi(panel).resize(next);
  };

  return (
    <article
      id={name}
      data-view={view}
      class="group/block-view-wrapper flex min-w-0 scroll-mt-24 flex-col-reverse items-stretch gap-4 overflow-hidden md:flex-col"
      style={{ "--height": height }}
    >
      <Viewer.Provider value={{ view, file }}>
        <div class="hidden w-full items-center gap-2 ps-2 md:pe-6 lg:flex">
          <div role="tablist" aria-label="View" onKeyDown={turn} class="grid h-8 grid-cols-2 items-center rounded-lg bg-muted p-1 text-muted-foreground">
            <button type="button" role="tab" aria-selected={view === "preview"} tabindex={view === "preview" ? 0 : -1} class={tab} onClick={() => (view = "preview")}>
              Preview
            </button>
            <button type="button" role="tab" aria-selected={view === "code"} tabindex={view === "code" ? 0 : -1} class={tab} onClick={() => (view = "code")}>
              Code
            </button>
          </div>
          <Separator orientation="vertical" class="mx-2 h-4! self-center!" />
          <h2 class="flex-1 text-center text-sm font-medium md:flex-auto md:text-start">
            <a href={`#${name}`} class="underline-offset-2 hover:underline">
              {description.replace(/\.$/, "")}
            </a>
          </h2>
          <div class="ms-auto flex items-center gap-2">
            <div class="flex h-8 items-center gap-1 rounded-md border p-[3px] shadow-none">
              <ToggleGroup
                aria-label="Width of the preview"
                value={[width]}
                onValueChange={([next]) => resize(next)}
                spacing={1}
                class="*:data-[slot=toggle-group-item]:size-6! *:data-[slot=toggle-group-item]:min-w-0! *:data-[slot=toggle-group-item]:rounded-sm! *:data-[slot=toggle-group-item]:p-0!"
              >
                <ToggleGroupItem value="100%" title="Desktop" aria-label="Desktop">
                  <MonitorIcon />
                </ToggleGroupItem>
                <ToggleGroupItem value="60%" title="Tablet" aria-label="Tablet">
                  <TabletIcon />
                </ToggleGroupItem>
                <ToggleGroupItem value="30%" title="Mobile" aria-label="Mobile">
                  <SmartphoneIcon />
                </ToggleGroupItem>
              </ToggleGroup>
              <Separator orientation="vertical" class="h-4! self-center!" />
              <a href={address} target="_blank" title="Open in New Tab" data-slot="button" class={buttonVariants({ size: "icon", variant: "ghost", class: small })}>
                <span class="sr-only">Open in New Tab</span>
                <FullscreenIcon />
              </a>
              <Separator orientation="vertical" class="h-4! self-center!" />
              <Button size="icon" variant="ghost" class={small} title="Refresh Preview" onClick={() => frame.contentWindow?.location.reload()}>
                <RotateCwIcon />
                <span class="sr-only">Refresh Preview</span>
              </Button>
            </div>
            <Separator orientation="vertical" class="mx-1 h-4! self-center!" />
            <div use={copy}>
              <Button variant="outline" size="sm" class="group/copy w-fit gap-1 px-2 shadow-none" value={`npx @statosphere/ui-cli@latest add ${name}`}>
                <CheckIcon class="hidden group-data-copied/copy:block" />
                <TerminalIcon class="group-data-copied/copy:hidden" />
                <span>{`npx @statosphere/ui-cli add ${name}`}</span>
              </Button>
            </div>
          </div>
        </div>
        <div class="hidden group-data-[view=code]/block-view-wrapper:hidden md:h-(--height) lg:flex">
          <div class="relative grid w-full gap-4">
            <div class="absolute inset-0 end-4 [background-image:radial-gradient(#d4d4d4_1px,transparent_1px)] [background-size:20px_20px] dark:[background-image:radial-gradient(#404040_1px,transparent_1px)]" />
            <ResizablePanelGroup
              orientation="horizontal"
              class="relative z-10 after:absolute after:inset-0 after:end-3 after:z-0 after:rounded-xl after:bg-surface/50"
            >
              <ResizablePanel id={panel} defaultSize="100%" minSize="30%" class="relative aspect-[4/2.5] overflow-hidden rounded-lg border bg-background md:aspect-auto md:rounded-xl">
                <iframe ref={frame} src={address} title={description} height={Number.parseInt(height, 10)} loading="lazy" class="relative z-20 no-scrollbar w-full bg-background" />
              </ResizablePanel>
              <ResizableHandle
                aria-label="Width of the preview"
                class="relative hidden w-3 bg-transparent p-0 after:absolute after:inset-y-auto after:start-auto after:end-0 after:top-1/2 after:h-8 after:w-[6px] after:translate-x-[-1px] after:-translate-y-1/2 after:rounded-full after:bg-border after:transition-all after:hover:h-10 md:block"
              />
              <ResizablePanel defaultSize="0%" minSize="0%" />
            </ResizablePanelGroup>
          </div>
        </div>
        <div class="me-[14px] hidden overflow-hidden rounded-xl border bg-code text-code-foreground group-data-[view=preview]/block-view-wrapper:hidden md:h-(--height) lg:flex">
          <nav aria-label={`Files of ${name}`} class="flex w-72 shrink-0 flex-col overflow-y-auto border-e bg-sidebar text-sidebar-foreground">
            <p class="flex h-12 shrink-0 items-center border-b px-4 text-sm font-medium text-sidebar-foreground/70">Files</p>
            {files}
          </nav>
          {code}
        </div>
        <div class="flex flex-col gap-2 lg:hidden">
          <div class="flex items-center gap-2 px-2">
            <div class="line-clamp-1 text-sm font-medium">{description}</div>
            <div class="ms-auto shrink-0 font-mono text-xs text-muted-foreground">{name}</div>
          </div>
          {picture}
        </div>
      </Viewer.Provider>
    </article>
  );
}

const Picture = ({ name }: { name: string }) => (
  <a href={`/view/${viewStyle}/${name}/`} class="block overflow-hidden rounded-xl border">
    <img src={`/blocks/${name}-light.png`} alt={name} width={1440} height={900} loading="lazy" class="object-cover dark:hidden" />
    <img src={`/blocks/${name}-dark.png`} alt={name} width={1440} height={900} loading="lazy" class="hidden object-cover dark:block" />
  </a>
);

export const BlockViewer = ({ name, description, height, files }: Block) => (
  <Frame
    name={name}
    description={description}
    height={height}
    first={files[0]?.target ?? ""}
    tree={<Tree branches={tree(files)} />}
    code={files.map((file) => <CodePanel {...file} />)}
    picture={<Picture name={name} />}
  />
);
