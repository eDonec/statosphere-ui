import { Button } from "@statosphere/ui/button";
import { CheckIcon, ClipboardIcon } from "@statosphere/ui/icons/lucide";
import { raw } from "statosphere";
import { Language } from "../../docs-engine/components/icons";
import type { BlockFile } from "./data";
import copy from "../behaviours/copy-code.client";
import { Viewer } from "./state";

export function CodePanel({ target, language, html }: BlockFile) {
  const viewer = $use(Viewer);
  return (
    <figure data-rehype-pretty-code-figure hidden={viewer.file !== target} class="mx-0! mt-0! flex min-w-0 flex-1 flex-col rounded-xl border-none [[hidden]]:hidden">
      <figcaption class="flex h-12 shrink-0 items-center gap-2 border-b px-4 py-2 text-sm text-code-foreground [&_svg]:size-4 [&_svg]:text-code-foreground [&_svg]:opacity-70">
        <Language name={language} />
        {target}
        <Copy />
      </figcaption>
      <pre tabindex={0} class="no-scrollbar min-w-0 flex-1 overflow-auto px-0 py-3.5 outline-none">
        <code data-line-numbers data-language={language}>
          {raw(html)}
        </code>
      </pre>
    </figure>
  );
}

const Copy = () => (
  <div use={copy} class="ms-auto">
    <Button variant="ghost" size="icon" class="group/copy size-7" title="Copy the file">
      <ClipboardIcon class="group-data-copied/copy:hidden" />
      <CheckIcon class="hidden group-data-copied/copy:block" />
      <span class="sr-only">Copy the file</span>
    </Button>
  </div>
);
