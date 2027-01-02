# A context beside a function leaves `$context` in the browser's script

Open in 0.12.0, closed in the local build 612ddb422. Delete this report with the version that brings it.

Severity: high. The build passes and the page is dead. StatoSphere 0.12.0.

## Smallest code

```ts
export const Names = $context<{ names: string[] }>({ names: [] });
export const percent = (share: number): string => `${share * 100}%`;
```

```tsx
import { percent } from "../both";

export default function Page() {
  let half = $state(0.5);
  return <button onClick={() => (half = 1)}>{percent(half)}</button>;
}
```

## Expected

The button shows 50% and, after a press, 100%. Or, if a context has to have a file of its own, a refusal from the build: `stato guide shared` gives it as advice.

## What happened

`stato build` and `stato check` say nothing. The script of the page starts with `var r=$context({names:[]})`, so it stops with "ReferenceError: $context is not defined" and no handler of the page works. Without the value in the brackets, `$context<…>()`, the line is left out and the page works.

## What it blocks

Nothing now: `percent` of the charts moved from `charts/parts.ts`, which holds their contexts, to `lib/chart/layout.ts`. It was found only by opening the pages.
