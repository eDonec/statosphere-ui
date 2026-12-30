import { useHighlightedCode } from "@statosphere/ui/hooks/use-highlighted-code";

const step = 3;
const pause = 16;

export default (root: HTMLElement) => {
  const replay = root.querySelector<HTMLButtonElement>("[data-replay]")!;
  const blocks = [...root.querySelectorAll<HTMLElement>("[data-language]")].map((block) => {
    const code = block.querySelector("code")!;
    return { block, code, lines: [...code.children], copy: block.querySelector<HTMLButtonElement>("[data-slot=code-block-copy-button]") };
  });
  let run = 0;

  const stream = async () => {
    const own = ++run;
    replay.disabled = true;
    for (const { block, code, copy } of blocks) {
      block.hidden = true;
      code.replaceChildren();
      if (copy) copy.disabled = true;
    }
    for (const { block, code, lines, copy } of blocks) {
      const text = lines.map((line) => line.textContent!.replace(/\n$/, "")).join("\n");
      const highlight = useHighlightedCode(block.dataset.language!);
      let shown: Awaited<ReturnType<typeof highlight>> = [];
      block.hidden = false;
      for (let end = step; end < text.length + step; end += step) {
        const next = await highlight(text.slice(0, end));
        await new Promise((done) => setTimeout(done, pause));
        if (own !== run) return;
        for (const [at, tokens] of (next ?? []).entries()) {
          if (tokens === shown?.[at]) continue;
          const line = lines[at]!.cloneNode(true) as HTMLElement;
          line.firstElementChild!.replaceChildren(
            ...tokens.map(({ content, style }) => {
              const token = document.createElement("span");
              token.className = "text-(--shiki-light) dark:text-(--shiki-dark)";
              for (const [name, value] of Object.entries(style)) token.style.setProperty(name, value);
              token.textContent = content;
              return token;
            }),
          );
          if (code.children[at]) code.children[at].replaceWith(line);
          else code.append(line);
        }
        shown = next;
      }
      code.replaceChildren(...lines);
      if (copy) copy.disabled = false;
    }
    replay.disabled = false;
  };

  replay.addEventListener("click", stream);
  return () => {
    run += 1;
    replay.removeEventListener("click", stream);
  };
};
