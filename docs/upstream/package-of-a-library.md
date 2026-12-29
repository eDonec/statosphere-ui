# A package that a library of the workspace needs is looked up from the site

Severity: high. `statosphere` 0.4.0 to 0.7.0. No site in a pnpm monorepo can use a library that has a dependency of its own. With npm it works only because npm puts every package at the root.

## Smallest code

```
pnpm-workspace.yaml              packages: ["apps/*", "packages/*"]
packages/kit/package.json        { "name": "kit", "type": "module", "statosphere": true,
                                   "exports": { ".": "./src/index.tsx" },
                                   "dependencies": { "clsx": "2.1.1" } }
packages/kit/src/index.tsx       import { clsx } from "clsx";
                                 export const Kit = () => <p class={clsx("a", "b")}>kit</p>;
apps/web/package.json            { "type": "module",
                                   "dependencies": { "kit": "workspace:*", "statosphere": "0.5.0" } }
apps/web/src/pages/index.tsx     import { Kit } from "kit";
                                 export default function Page() { return <Kit />; }
```

`pnpm install`, then `stato build` in `apps/web`.

## Expected

The page holds `<p class="a b">kit</p>`. `kit` declares `clsx` and has it in `packages/kit/node_modules`, which is where Node looks for an import of a file of `kit`.

## What happened

```
Loading the render entry failed: Cannot find package 'clsx' imported from
apps/web/node_modules/.cache/statosphere/chunks/chunk-YFXCP3YG.mjs
```

The server build leaves the import of `clsx` as it is and writes the module into the cache of the site, so Node looks for it from there. `stato check` passes.

## Blocks

`stato-ui init --monorepo` with pnpm: `packages/ui` depends on `cn`. The test "is created as a monorepo with pnpm, and builds" in `packages/cli/test/cli/tests/site.test.ts` is on the list `waiting.json` until this is fixed. A site can add the package to its own dependencies meanwhile, which the CLI does not do for it.
