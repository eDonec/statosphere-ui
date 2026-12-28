export function dedent(strings: TemplateStringsArray, ...values: unknown[]) {
  const raw = strings.raw.map((text) => text.replace(/\\`/g, "`"));
  const indents = raw.flatMap((text) => [...text.matchAll(/\n([ \t]+)\S/g)].map((match) => match[1].length));
  const indent = indents.length ? Math.min(...indents) : 0;
  const pattern = new RegExp(`\\n[ \\t]{${indent}}`, "g");
  return raw
    .map((text) => (indent ? text.replace(pattern, "\n") : text))
    .reduce((result, text, index) => result + String(values[index - 1]) + text)
    .trim();
}
