import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { delimiter, resolve } from "node:path";
import { build, type Plugin } from "esbuild";
import { measured } from "../src/ours.ts";
import { app, referenceStyle, root, shadcn, slashes } from "../src/reference.ts";

const pages = `${root}/bench/site/src/pages`;
const out = `${root}/bench/speed/dist`;
const folder = `${app}/registry/bases/base/ui`;

const twin: Plugin = {
  name: "twin",
  setup(build) {
    build.onResolve({ filter: /^@statosphere\/ui\// }, ({ path }) => {
      const file = `${folder}/${path.slice("@statosphere/ui/".length)}.tsx`;
      return existsSync(file) ? { path: resolve(file) } : { errors: [{ text: `no twin of ${path}` }] };
    });
  },
};

const built: string[] = [];
const skipped: string[] = [];
const wanted = process.argv.slice(2);
for (const name of measured().filter((page) => wanted.length === 0 || wanted.includes(page))) {
  try {
    const { outputFiles, metafile } = await build({
      bundle: true,
      write: false,
      minify: true,
      format: "esm",
      jsx: "automatic",
      jsxImportSource: "react",
      target: "es2022",
      define: { "process.env.NODE_ENV": '"production"' },
      legalComments: "none",
      metafile: true,
      absWorkingDir: root,
      logLevel: "silent",
      tsconfigRaw: { compilerOptions: { jsx: "react-jsx", jsxImportSource: "react" } },
      nodePaths: (process.env.NODE_PATH ?? "").split(delimiter).filter(Boolean),
      stdin: {
        contents: `import Page from ${JSON.stringify(slashes(`${pages}/${name}.tsx`))};\nimport { createElement } from "react";\nimport { createRoot } from "react-dom/client";\ncreateRoot(document.getElementById("root")).render(createElement(Page));`,
        resolveDir: resolve(root, "bench/src"),
        loader: "ts",
      },
      plugins: [twin, shadcn],
    });
    const sources = Object.keys(metafile.inputs).filter((path) => path.includes("/registry/bases/") || path.includes("bench/site/src/pages/"));
    mkdirSync(`${out}/${name}`, { recursive: true });
    writeFileSync(`${out}/${name}/page.js`, outputFiles[0]!.text);
    writeFileSync(`${out}/${name}/style.css`, await referenceStyle(sources));
    writeFileSync(
      `${out}/${name}/index.html`,
      `<!doctype html><html lang="en" class="style-nova"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Bench</title><link rel="stylesheet" href="./style.css"></head><body><div id="root"></div><script type="module" src="./page.js"></script></body></html>`,
    );
    built.push(name);
  } catch (error) {
    skipped.push(`${name}: ${String((error as { errors?: { text: string }[] }).errors?.[0]?.text ?? error).slice(0, 100)}`);
  }
}
console.log(`built ${built.length}: ${built.join(" ")}`);
console.log(`skipped ${skipped.length}:\n${skipped.join("\n")}`);
