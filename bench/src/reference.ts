import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { build, type Plugin } from "esbuild";
import { utilities } from "../../packages/ui/scripts/look.ts";
import { stylesheet } from "./css.ts";

export const root = resolve(import.meta.dirname, "../..");
export const app = `${root}/.reference/ui/apps/v4`;
const folder = `${app}/registry/bases/base/ui`;
export const slashes = (path: string): string => path.replaceAll("\\", "/");

export const shadcn: Plugin = {
  name: "shadcn",
  setup(build) {
    build.onResolve({ filter: /^@\// }, ({ path }) => {
      const at = path.replace(/^@\/(components\/ui|styles\/base-\w+\/ui(-rtl)?)\//, "@/registry/bases/base/ui/");
      return build.resolve(`./${at.slice(2)}`, { resolveDir: app, kind: "import-statement" });
    });
    build.onResolve({ filter: /^[@\w]/ }, ({ path, kind, pluginData }) =>
      pluginData === "again" || /^(@\/|[A-Za-z]:|react(-dom)?(\/|$))/.test(path) ? undefined : build.resolve(path, { resolveDir: import.meta.dirname, kind, pluginData: "again" }),
    );
    build.onLoad({ filter: /[\\/]registry[\\/].*\.tsx$/ }, async ({ path }) => {
      const icons = new Set<string>();
      const source = (await readFile(path, "utf8"))
        .replace(/import \{ IconPlaceholder \} from "[^"]+"\n/, "")
        .replace(/<IconPlaceholder([\s\S]*?)\/>/g, (_, attributes: string) => {
          const name = /lucide="(\w+)"/.exec(attributes)![1]!;
          icons.add(name);
          return `<${name}${attributes.replace(/(lucide|tabler|hugeicons|phosphor|remixicon)="\w+"/g, "")}/>`;
        });
      const names = [...icons].filter((name) => !new RegExp(`import[^"]*\\b${name}\\b[^"]*"lucide-react"`).test(source));
      return { contents: names.length > 0 ? `import { ${names.join(", ")} } from "lucide-react"\n${source}` : source, loader: "tsx" };
    });
  },
};

const options = {
  bundle: true,
  write: false,
  minify: true,
  format: "esm",
  jsx: "automatic",
  target: "es2022",
  define: { "process.env.NODE_ENV": '"production"' },
  legalComments: "none",
  metafile: true,
  absWorkingDir: root,
} as const;

export interface Built {
  script: string;
  style: string;
}

export async function reference(names: readonly string[]): Promise<Built> {
  const contents = names.map((name, index) => `import * as c${index} from ${JSON.stringify(slashes(`${folder}/${name}.tsx`))};`).join("\n");
  const { outputFiles, metafile } = await build({
    ...options,
    stdin: { contents: `${contents}\nexport { ${names.map((_, index) => `c${index}`).join(", ")} };`, resolveDir: import.meta.dirname, loader: "ts" },
    external: ["react", "react-dom", "react/jsx-runtime"],
    plugins: [shadcn],
  });
  const sources = Object.keys(metafile.inputs).filter((path) => path.includes("/registry/bases/"));
  return { script: outputFiles[0]!.text, style: await referenceStyle(sources) };
}

export const referenceStyle = async (sources: readonly string[], look = "nova"): Promise<string> =>
  stylesheet(
    `@import "tailwindcss" source(none);
@import "tw-animate-css";
@import "../../.reference/ui/packages/shadcn/src/tailwind.css";
@import "../../packages/ui/src/styles/theme.css";
@custom-variant dark (&:is(.dark *));
@import "./reference-theme.css";
${sources.map((path) => `@source "../../${slashes(path)}";`).join("\n")}
${utilities(await readFile(`${app}/registry/styles/style-${look}.css`, "utf8"), `style-${look}`, "shadcn")}`,
    slashes(`${import.meta.dirname}/reference.css`),
  );

export async function react(): Promise<string> {
  const { outputFiles } = await build({
    ...options,
    stdin: { contents: 'export * as r from "react"; export * as j from "react/jsx-runtime"; export * as d from "react-dom"; export * as c from "react-dom/client";', resolveDir: import.meta.dirname, loader: "ts" },
  });
  return outputFiles[0]!.text;
}
