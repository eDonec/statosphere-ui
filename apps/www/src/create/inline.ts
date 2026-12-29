import { build } from "esbuild";

const scripts = new Map<string, Promise<string>>();

const bundle = async (entry: string): Promise<string> => {
  const { outputFiles } = await build({ entryPoints: [entry], bundle: true, minify: true, format: "iife", target: "es2022", write: false, logLevel: "error" });
  return outputFiles[0]!.text.trim();
};

export function inline(entry: string): Promise<string> {
  const known = scripts.get(entry) ?? bundle(entry);
  scripts.set(entry, known);
  return known;
}
