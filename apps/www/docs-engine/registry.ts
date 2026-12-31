import { join } from "node:path";
import { createRegistry } from "../../../packages/cli/scripts/registry/create.ts";

let files: ReturnType<typeof createRegistry>["files"] | undefined;

const registry = () =>
  (files ??= createRegistry({
    components: join(process.cwd(), "../../packages/ui"),
    blocks: join(process.cwd(), "src/blocks"),
    charts: join(process.cwd(), "src/charts"),
  }).files);

export const registryFile = (path: string) => {
  const contentOf = registry().get(path);
  if (!contentOf) throw new Error(`The registry has no ${path}.`);
  return contentOf();
};

export const registryPaths = (pattern: RegExp) =>
  [...registry().keys()].flatMap((path) => {
    const params = pattern.exec(path)?.groups;
    return params ? [{ params: { ...params } }] : [];
  });
