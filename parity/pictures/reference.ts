import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { build, type Plugin } from "esbuild";
import { app, referenceStyle, root, shadcn, slashes } from "../../bench/src/reference.ts";

const next: Plugin = {
  name: "next",
  setup(build) {
    build.onResolve({ filter: /^next\/(image|link)$/ }, ({ path }) => ({ path, namespace: "next" }));
    build.onResolve({ filter: /^next\/font\/google$/ }, ({ path }) => ({ path, namespace: "font" }));
    build.onLoad({ filter: /.*/, namespace: "font" }, () => ({ contents: 'export const Vazirmatn = () => ({ className: "" });' }));
    build.onLoad({ filter: /.*/, namespace: "next" }, ({ path }) => ({
      contents: `import { jsx } from "react/jsx-runtime"; export default ({ fill, priority, unoptimized, prefetch, ...props }) => jsx("${path === "next/link" ? "a" : "img"}", props);`,
      resolveDir: `${import.meta.dirname}/../../bench`,
      loader: "js",
    }));
  },
};

export async function referencePage(name: string, look: string, body: string): Promise<string> {
  const file = [`${app}/examples/base/${name}.tsx`, `${app}/registry/bases/base/examples/${name}.tsx`].find(existsSync)!;
  const toasts = /from "(?:[^"]*\/ui\/(toast)|(sonner))"/.exec(await readFile(file, "utf8"))?.slice(1).find(Boolean);
  const { outputFiles, metafile } = await build({
    stdin: {
      contents: `import { createRoot } from "react-dom/client"; import { createElement, Fragment } from "react"; import * as all from ${JSON.stringify(slashes(file))}; import { DirectionProvider } from ${JSON.stringify(slashes(`${app}/registry/bases/base/ui/direction.tsx`))};
${toasts ? `import { Toaster } from "@/registry/bases/base/ui/${toasts}";` : "const Toaster = Fragment;"}
createRoot(document.getElementById("root")).render(createElement(DirectionProvider, { direction: ${JSON.stringify(name.endsWith("-rtl") ? "rtl" : "ltr")} }, [createElement(all.default ?? Object.values(all).find((value) => typeof value === "function"), { key: "example" }), createElement(Toaster, { key: "toasts" })]));`,
      resolveDir: `${import.meta.dirname}/../../bench/src`,
      loader: "ts",
    },
    bundle: true,
    write: false,
    format: "iife",
    logLevel: "error",
    jsx: "automatic",
    target: "es2022",
    define: { "process.env.NODE_ENV": '"production"' },
    metafile: true,
    absWorkingDir: `${import.meta.dirname}/../..`,
    alias: { react: `${root}/node_modules/react`, "react-dom": `${root}/node_modules/react-dom` },
    plugins: [next, shadcn],
  });
  const style = await referenceStyle(
    Object.keys(metafile.inputs).filter((path) => path.includes("apps/v4/")),
    look,
  );
  return body.replace("<!--head-->", () => `<style>${style}</style>`).replace("<!--main-->", () => `<div id="root" style="display:contents"></div><script>${outputFiles[0]!.text.replaceAll("</script", "<\\/script")}</script>`);
}
