# Client code cannot import a function that a component module re-exports

Severity: medium. `statosphere` 0.4.0.

## Smallest code

```ts
// size.ts
export const size = (id: string) => document.getElementById(id)?.offsetWidth ?? 0;
```

```tsx
// box.tsx
export { size } from "./size";

export function Box({ id }: { id: string }) {
  return <div id={id} />;
}
```

```tsx
// page
import { Box, size } from "./box";

export function Example() {
  let width = $state(0);
  return (
    <div>
      <button type="button" onClick={() => (width = size("a"))}>{width}</button>
      <Box id="a" />
    </div>
  );
}
```

## Expected

It compiles, as it does when `size` comes from `./size`.

## What happened

The client build stops with an error of esbuild, without an `SS` code:

```
No matching export in "box.tsx" for import "size"
```

## Blocks

Nothing: `groupApi`, `panelApi`, `loadLayout` and `saveLayout` of the resizable panels are imported from `@statosphere/ui/lib/resizable`. shadcn's users expect them beside the component.
