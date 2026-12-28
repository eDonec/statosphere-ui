# StatoSphere + StatoSphere UI

A site built with [StatoSphere](https://www.statosphere.dev) and [StatoSphere UI](https://ui.statosphere.dev).

| Command | Does |
| ------- | ---- |
| `npm run dev` | Serves the site and applies each edit to the open page |
| `npm run check` | Reports type errors and compiler errors |
| `npm run build` | Writes the site to `dist/` |
| `npm run preview` | Serves `dist/` |

## Adding components

```bash
npx @statosphere/ui-cli@latest add button
```

This places the component in `src/components/ui`.

## Using components

```tsx
import { Button } from "@/components/ui/button";
```
