import type { Config } from "../get-config.ts";
import type { registryBaseColorSchema } from "../schema/schema.ts";
import type { z } from "../schema/z.ts";
import { getTextFromFirstToken, stripByteOrderMark } from "./source-text.ts";
import { transformCleanup } from "./transform-cleanup.ts";
import { transformCssVars } from "./transform-css-vars.ts";
import { transformIcons } from "./transform-icons.ts";
import { transformImport } from "./transform-import.ts";
import { transformRsc } from "./transform-rsc.ts";
import { transformRtl } from "./transform-rtl.ts";
import { transformTwPrefixes } from "./transform-tw-prefix.ts";

export type TransformOpts = {
  filename: string;
  raw: string;
  config: Config;
  baseColor?: z.infer<typeof registryBaseColorSchema>;
  isRemote?: boolean;
  supportedFontMarkers?: string[];
};

export type Transformer = (code: string, opts: TransformOpts) => string | Promise<string>;

export async function transform(
  opts: TransformOpts,
  transformers: Transformer[] = [
    transformImport,
    transformRsc,
    transformCssVars,
    transformTwPrefixes,
    transformRtl,
    transformIcons,
    transformCleanup,
  ],
) {
  let code = stripByteOrderMark(opts.raw);
  for (const transformer of transformers) {
    code = await transformer(code, opts);
  }

  return getTextFromFirstToken(code);
}
