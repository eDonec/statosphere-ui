import { Button } from "@statosphere/ui/button";
import { codeOf } from "./design";
import { create } from "./store";

export function CopyPreset({ class: look }: { class: string }) {
  let copied = $state(false);
  let timer = $state(0);
  const text = $derived(`--preset ${codeOf(create.design)}`);

  async function copy() {
    await navigator.clipboard.writeText(text);
    copied = true;
    clearTimeout(timer);
    timer = window.setTimeout(() => (copied = false), 2000);
  }

  return (
    <Button variant="outline" class={look} title={text} onClick={copy}>
      <span dir="ltr" class="block min-w-0 truncate">{copied ? "Copied" : text}</span>
    </Button>
  );
}
