import tailwind from "@tailwindcss/postcss";
import { transform } from "esbuild";
import postcss from "postcss";

export async function stylesheet(source: string, from: string): Promise<string> {
  const { css } = await postcss([tailwind({ base: from.replace(/[\\/][^\\/]*$/, ""), optimize: false })]).process(source, { from });
  return (await transform(css, { loader: "css", minify: true, target: "es2024" })).code;
}
