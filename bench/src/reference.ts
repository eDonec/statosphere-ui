import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { Plugin } from "esbuild";
import { recast } from "../../parity/cast.ts";
import { utilities } from "../../packages/ui/scripts/look.ts";
import { stylesheet } from "./css.ts";

export const root = resolve(import.meta.dirname, "../..");
export const app = `${root}/.reference/ui/apps/v4`;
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
    build.onLoad({ filter: /[\\/](registry|examples)[\\/].*\.tsx$/ }, async ({ path }) => {
      const icons = new Set<string>();
      const source = recast(await readFile(path, "utf8"), path)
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
