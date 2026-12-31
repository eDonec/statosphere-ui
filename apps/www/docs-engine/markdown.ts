import { address } from "./address";
import type { Context, Source } from "./mdx";

const attribute = (tag: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
const fence = (source: Source | undefined) => {
  if (!source) return "";
  const { code, file } = source;
  return `\`\`\`${file.split(".").at(-1)}\n${code.trimEnd()}\n\`\`\``;
};

const plain = (text: string): string =>
  text
    .split(/(^```[\s\S]*?^```$)/m)
    .map((piece, index) => (index % 2 ? piece : piece.replace(/(<[A-Za-z][^<>]*?)\s+className="[^"]*"/g, "$1")))
    .join("");

export async function markdown(raw: string, context: Context): Promise<string> {
  const pieces: string[] = [];
  let at = 0;
  for (const match of raw.matchAll(/<(ComponentPreview|ComponentSource)\b[^>]*?\/>/g)) {
    const [tag, part] = match;
    const name = attribute(tag, "name");
    const src = attribute(tag, "src");
    pieces.push(plain(raw.slice(at, match.index)));
    at = match.index + tag.length;
    if (attribute(tag, "type") === "block") pieces.push(`[${name}](${context.site}/view/vega/${name}/)`);
    else if (part === "ComponentPreview") pieces.push(fence(await context.example(name ?? "")));
    else pieces.push(fence(await context.source({ name, src })));
  }
  pieces.push(plain(raw.slice(at)));
  return pieces.join("").replace(/\]\((\/[^)\s]*)\)/g, (_, path: string) => `](${context.site}${address(path)})`);
}
