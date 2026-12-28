import { useHighlightedCode } from "@statosphere/ui/hooks/use-highlighted-code";
import { record } from "./record";

const code = "const a = `\nconst b\n`\n// done\nlet c = 1\n";

export default (element: HTMLPreElement) => {
  void (async () => {
    const whole = await useHighlightedCode("ts")(code);
    const highlight = useHighlightedCode("ts");
    let before: Awaited<ReturnType<typeof highlight>> = [];
    let kept = true;
    for (let end = 0; end <= code.length; end += 1) {
      const lines = await highlight(code.slice(0, end));
      const finished = code.slice(0, end - 1).split("\n").length - 1;
      kept &&= (before ?? []).slice(0, finished).every((line, index) => line === lines?.[index]);
      before = lines;
    }
    record("streamed", JSON.stringify(before) === JSON.stringify(whole), kept, before?.map((line) => line.map(({ content }) => content).join("")));
    record("replaced", (await highlight("let d"))?.length);
    record("unknown", await useHighlightedCode("klingon")("a"));
    element.dataset.done = "";
  })();
};
