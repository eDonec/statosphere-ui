import { Button } from "@statosphere/ui/button";
import { Copy01Icon, Tick02Icon } from "@statosphere/ui/icons/hugeicons";

interface CopyProps {
  text: string;
  label: string;
}

export function CopyButton({ text, label }: CopyProps) {
  let copied = $state(false);
  let timer = $state(0);

  async function copy() {
    await navigator.clipboard.writeText(text);
    copied = true;
    clearTimeout(timer);
    timer = window.setTimeout(() => (copied = false), 2000);
  }

  return (
    <Button class="h-9 w-full shrink-0" onClick={copy}>
      {copied ? "Copied" : label}
    </Button>
  );
}

export function CopyIcon({ text, label }: CopyProps) {
  let copied = $state(false);
  let timer = $state(0);

  async function copy() {
    await navigator.clipboard.writeText(text);
    copied = true;
    clearTimeout(timer);
    timer = window.setTimeout(() => (copied = false), 2000);
  }

  return (
    <Button size="icon-sm" variant="ghost" class="group/copy ml-auto" data-copied={copied} onClick={copy}>
      <Copy01Icon class="group-data-[copied=true]/copy:hidden" />
      <Tick02Icon class="hidden group-data-[copied=true]/copy:block" />
      <span class="sr-only">{label}</span>
    </Button>
  );
}
