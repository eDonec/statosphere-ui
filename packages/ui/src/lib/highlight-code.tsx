import type { Children } from "statosphere";
import { loadHighlighter } from "./highlighter";

export async function highlightCode(code: string, language: string): Promise<Children[]> {
  const text = code.replace(/\n$/, "");
  const highlighter = await loadHighlighter(language);
  if (!highlighter) return text.split("\n");

  return highlighter.highlight(text).lines.map((line) =>
    line.map(({ content, style }) => (
      <span class="text-(--shiki-light) dark:text-(--shiki-dark)" style={style}>
        {content}
      </span>
    )),
  );
}
