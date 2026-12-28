import { raw } from "statosphere";
import { type Commands, managers } from "../commands";
import { preferences } from "../preferences";
import { IconCheck, IconCopy, IconTerminal } from "@statosphere/ui/icons/tabler";
import { Language } from "./icons";

const pre =
  "no-scrollbar min-w-0 overflow-x-auto overflow-y-auto overscroll-x-contain overscroll-y-auto px-4 py-3.5 outline-none has-data-highlighted-line:px-0 has-data-line-numbers:px-0";
const quiet = "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md text-sm font-medium transition-all outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50";

export const CopyButton = ({ class: name }: { class?: string }) => (
  <button type="button" data-slot="copy-button" data-code-copy class={[quiet, "group/copy absolute right-2 z-10 size-7 opacity-70 hover:opacity-100 focus-visible:opacity-100 [&_svg]:size-4", name ?? "top-3 bg-code"]}>
    <span class="sr-only">Copy</span>
    <IconCopy class="group-data-copied/copy:hidden" />
    <IconCheck class="hidden group-data-copied/copy:block" />
  </button>
);

export interface CodeProps {
  html: string;
  language: string;
  title?: string | undefined;
  numbers?: boolean;
  prompt?: boolean;
  collapsible?: boolean;
  class?: string;
}

export const CodeBlock = ({ html, language, title, numbers = false, prompt = false, collapsible = false, class: name }: CodeProps) => (
  <figure data-code data-rehype-pretty-code-figure data-state={collapsible ? "closed" : undefined} data-not-typeset class={name}>
    {title ? (
      <figcaption data-rehype-pretty-code-title class="flex items-center gap-2 text-code-foreground [&_svg]:size-4 [&_svg]:text-code-foreground [&_svg]:opacity-70">
        <Language name={language} />
        {title}
      </figcaption>
    ) : null}
    <CopyButton />
    <pre tabindex={0} data-language={language} data-prompt={prompt ? "" : undefined} class={[pre, collapsible && "[[data-state=closed]>&]:max-h-64 [[data-state=closed]>&]:overflow-y-hidden"]}>
      <code data-line-numbers={numbers ? "" : undefined}>{raw(html)}</code>
    </pre>
    {collapsible ? <Expand /> : null}
  </figure>
);

const Expand = () => (
  <>
    <button type="button" data-code-open aria-expanded="false" class={[quiet, "group/open absolute top-1.5 right-10 z-10 h-7 px-2 text-muted-foreground"]}>
      <span class="group-aria-expanded/open:hidden">Expand</span>
      <span class="hidden group-aria-expanded/open:inline">Collapse</span>
    </button>
    <button
      type="button"
      data-code-open
      tabindex={-1}
      aria-hidden="true"
      class="absolute inset-x-0 bottom-0 hidden h-20 cursor-pointer items-center justify-center bg-gradient-to-b from-code/70 to-code text-sm text-muted-foreground [[data-state=closed]>&]:flex"
    >
      Expand
    </button>
  </>
);

export const ComponentSource = ({ html, language, title, collapsible = true }: CodeProps) => (
  <CodeBlock html={html} language={language} title={title} numbers collapsible={collapsible} class="[&>pre]:max-h-96" />
);

const arrow = (event: KeyboardEvent & { currentTarget: HTMLElement }) => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (!step) return;
  const tabs = [...event.currentTarget.querySelectorAll<HTMLElement>("[role=tab]")];
  const next = tabs.at((tabs.indexOf(document.activeElement as HTMLElement) + step) % tabs.length);
  next?.focus();
  next?.click();
};

export function PackageCommand(props: Commands) {
  const id = $id();
  return (
    <figure data-code data-rehype-pretty-code-figure data-not-typeset>
      <div class="flex items-center gap-2 border-b border-border/50 px-3 py-1">
        <div class="flex size-4 items-center justify-center rounded-[1px] bg-foreground opacity-70">
          <IconTerminal class="size-3 text-code" />
        </div>
        <div role="tablist" aria-label="Package manager" class="inline-flex h-9 items-center" onKeyDown={arrow}>
          {managers.map((name) => (
            <button
              type="button"
              role="tab"
              id={`${id}-${name}`}
              aria-controls={`${id}-${name}-panel`}
              aria-selected={preferences.manager === name}
              tabindex={preferences.manager === name ? 0 : -1}
              class="inline-flex h-7 cursor-pointer items-center rounded-md border border-transparent px-2 pt-0.5 text-sm font-medium text-foreground/60 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-selected:border-input aria-selected:bg-background aria-selected:text-foreground"
              onClick={() => (preferences.manager = name)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      {managers.map((name) => (
        <pre role="tabpanel" id={`${id}-${name}-panel`} aria-labelledby={`${id}-${name}`} tabindex={0} data-manager-panel={name} class="no-scrollbar overflow-x-auto px-4 py-3.5 outline-none">
          <code class="relative font-mono text-sm leading-none" data-language="bash">
            {props[name]}
          </code>
        </pre>
      ))}
      <CopyButton class="top-2" />
    </figure>
  );
}
