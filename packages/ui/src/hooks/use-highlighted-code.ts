import { type Highlighter, loadHighlighter, type Token } from "../lib/highlighter";

export function useHighlightedCode(language: string): (code: string) => Promise<Token[][] | null> {
  let loading: Promise<Highlighter | null> | undefined;
  let done = "";
  let lines: Token[][] = [];
  let state: ReturnType<Highlighter["highlight"]>["state"];

  return async (code) => {
    loading ??= loadHighlighter(language);
    const highlighter = await loading;
    if (!highlighter) return null;

    if (!code.startsWith(done)) {
      done = "";
      lines = [];
      state = undefined;
    }

    const end = code.lastIndexOf("\n") + 1;
    if (end > done.length) {
      const added = highlighter.highlight(code.slice(done.length, end - 1), state);
      done = code.slice(0, end);
      lines = [...lines, ...added.lines];
      state = added.state;
    }

    const rest = code.slice(end);
    return rest || end === 0 ? [...lines, ...highlighter.highlight(rest, state).lines] : lines;
  };
}
