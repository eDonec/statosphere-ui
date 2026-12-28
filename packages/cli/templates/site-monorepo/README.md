# StatoSphere + StatoSphere UI

A monorepo with a site built with [StatoSphere](https://www.statosphere.dev) and [StatoSphere UI](https://ui.statosphere.dev).

| Command | Does |
| ------- | ---- |
| `pnpm dev` | Serves the site and applies each edit to the open page |
| `pnpm check` | Reports type errors and compiler errors |
| `pnpm build` | Writes the site to `apps/web/dist/` |
| `pnpm preview` | Serves `apps/web/dist/` |

## Adding components

```bash
npx @statosphere/ui-cli@latest add button -c apps/web
```

This places the component in `packages/ui/src/components`.

## Using components

```tsx
import { Button } from "@workspace/ui/components/button";
```
