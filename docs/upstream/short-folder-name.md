# A site in a folder with a short Windows name cannot use a component of a package

Severity: low. `statosphere` 0.6.0, Windows only.

## Smallest code

A site that imports a `.tsx` file of a package in `node_modules`, in a folder that is named by its short name, as `%TEMP%` does on many machines:

```
cd /d C:\Users\RUNNER~1\AppData\Local\Temp\site
stato check
```

```tsx src/pages/index.tsx
import { Icon } from "@statosphere/ui/icons";
```

## Expected

The same as in `C:\Users\runneradmin\AppData\Local\Temp\site`, which is the same folder.

## What happened

```
error: C:\Users\RUNNER~1\…\site\node_modules\@statosphere\ui\src\icons\lucide.tsx is not part of
the project C:\Users\RUNNER~1\…\site\tsconfig.json.
```

A guess, from outside: TypeScript names the file of a package by its real path, `C:\Users\runneradmin\…`, and the compiler looks for the path it was started with.

## Blocks

Nothing. `packages/cli/test/cli/tests/site.test.ts` makes its sites in the real path of the temporary folder.

Still in 0.8.1: with `TEMP` set to its short name, `site.test.ts` gives the same error 113 times for a site with every component. The monorepo of pnpm stops with `A render context must come from createContext`. A site with one small component of a copied package, started in a short folder, builds.
