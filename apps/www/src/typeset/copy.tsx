import { Button } from "@statosphere/ui/button";
import { CheckIcon, CopyIcon } from "@statosphere/ui/icons/lucide";

export function Copy({ text = "", file = "", label }: { text?: string; file?: string; label: string }) {
  let copied = $state(false);
  let timer = $state(0);

  async function copy() {
    const load = async () => new Blob([file ? await (await fetch(file)).text() : text], { type: "text/plain" });
    await navigator.clipboard.write([new ClipboardItem({ "text/plain": load() })]);
    copied = true;
    clearTimeout(timer);
    timer = window.setTimeout(() => (copied = false), 2000);
  }

  return (
    <Button variant="outline" size="sm" class="w-fit" onClick={copy}>
      {copied ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
      {label}
    </Button>
  );
}
