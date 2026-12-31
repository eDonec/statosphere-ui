import { rmSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { createRegistry, type RegistryOptions } from "./create.ts";

export async function buildRegistry({ output, ...options }: RegistryOptions & { output: string }) {
  const { files, items } = createRegistry(options);
  if (!options.styles) {
    for (const entry of ["styles", "colors", "icons"]) {
      rmSync(join(output, entry), { recursive: true, force: true });
    }
  }
  for (const [path, contentOf] of files) {
    const file = join(output, path);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, contentOf());
  }
  return { files: files.size, items };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL("../../../../", import.meta.url));
  const { values } = parseArgs({
    options: {
      components: { type: "string", default: join(root, "packages/ui") },
      blocks: { type: "string", default: join(root, "apps/www/src/blocks") },
      charts: { type: "string", default: join(root, "apps/www/src/charts") },
      output: { type: "string", short: "o", default: join(root, ".tmp/r") },
      style: { type: "string", multiple: true },
    },
  });
  const result = await buildRegistry({
    components: resolve(values.components),
    blocks: resolve(values.blocks),
    charts: resolve(values.charts),
    output: resolve(values.output),
    styles: values.style,
  });
  console.log(`${result.items} items, ${result.files} files in ${values.output}`);
}
