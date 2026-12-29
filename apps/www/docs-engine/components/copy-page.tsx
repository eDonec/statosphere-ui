import { IconCheck, IconChevronDown, IconCopy } from "@statosphere/ui/icons/tabler";
import { ChatGpt, Claude, Markdown, Scira, V0 } from "./icons";

const prompt = (base: string, url: string) =>
  `${base}?q=${encodeURIComponent(`I'm looking at this StatoSphere UI documentation: ${url}.\nHelp me understand how to use it. Be ready to explain concepts, give examples, or help debug based on it.\n`)}`;

const item = "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-foreground outline-none hover:bg-accent focus-visible:bg-accent [&_svg]:size-4 [&_svg]:text-muted-foreground";

function CopyButton({ file }: { file: string }) {
  let copied = $state(false);

  async function copy() {
    const text = fetch(file).then(async (response) => new Blob([await response.text()], { type: "text/plain" }));
    await navigator.clipboard.write([new ClipboardItem({ "text/plain": text })]);
    copied = true;
    setTimeout(() => (copied = false), 2000);
  }

  return (
    <button type="button" data-slot="button" class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-l-lg px-3 text-sm font-medium outline-none hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-ring/50 md:h-7 md:text-[0.8rem] [&_svg]:size-4" onClick={copy}>
      {copied ? <IconCheck /> : <IconCopy />} Copy Page
    </button>
  );
}

export function CopyPage({ url, file }: { url: string; file: string }) {
  const menu = $id();
  return (
    <div class="relative flex rounded-lg bg-secondary text-secondary-foreground">
      <CopyButton file={file} />
      <span aria-hidden="true" class="my-1 w-px bg-foreground/5" />
      <button
        type="button"
        popovertarget={menu}
        aria-label="Open this page in"
        class="inline-flex size-8 cursor-pointer items-center justify-center rounded-r-lg outline-none hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-ring/50 md:size-7 [&_svg]:size-4"
      >
        <IconChevronDown />
      </button>
      <div id={menu} popover="auto" class="inset-auto m-0 mt-1 w-52 rounded-lg border bg-popover p-1 text-popover-foreground [position-area:block-end_span-inline-start]">
        <a class={item} href={file} target="_blank" rel="noopener">
          <Markdown /> View as Markdown
        </a>
        <a class={item} href={prompt("https://v0.dev", url)} target="_blank" rel="noopener noreferrer">
          <V0 /> Open in v0
        </a>
        <a class={item} href={prompt("https://chatgpt.com", url)} target="_blank" rel="noopener noreferrer">
          <ChatGpt /> Open in ChatGPT
        </a>
        <a class={item} href={prompt("https://claude.ai/new", url)} target="_blank" rel="noopener noreferrer">
          <Claude /> Open in Claude
        </a>
        <a class={item} href={prompt("https://scira.ai/", url)} target="_blank" rel="noopener noreferrer">
          <Scira /> Open in Scira
        </a>
      </div>
    </div>
  );
}
