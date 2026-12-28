import type { StyleMap } from "./create-style-map.ts";
import { transformStyleMap } from "./transform-style-map.ts";

export type TransformerStyle = (code: string, styleMap: StyleMap) => string | Promise<string>;

export async function transformStyle(
  source: string,
  { styleMap, transformers = [transformStyleMap] }: { styleMap: StyleMap; transformers?: TransformerStyle[] },
) {
  let code = source;
  for (const transformer of transformers) {
    code = await transformer(code, styleMap);
  }
  return code;
}
