# A behaviour is not stopped when a condition hides its element

Severity: medium. StatoSphere 0.9.0 (`release/0.9.0`, ccd2434a5).

## Smallest code

```tsx src/components/root.tsx
import type { Children } from "statosphere";
import watch from "./watch.client";

const Part = ({ children }: { children?: Children }) => <div use={watch}>{children}</div>;

export function Root() {
  let shown = $state(true);
  return (
    <div>
      {shown && (
        <div>
          <Part>
            <button type="button" onClick={() => (shown = false)}>Remove</button>
          </Part>
        </div>
      )}
    </div>
  );
}
```

```ts src/components/watch.client.ts
export default (element: HTMLElement) => {
  document.title = "started";
  return () => {
    document.title = "stopped";
  };
};
```

## Expected

A press on "Remove" takes the element out of the page and calls the function that the behaviour returned, as the topic `effects` says of an effect: "A returned function runs before the next run and when the component is hidden by a condition". When the condition shows the element again, the behaviour starts again.

## What happened

The element goes and the title stays `started`. The script of `Root` replaces the element with a `<template>` and nothing calls the function. The guide does not say it of a behaviour.

## Blocks

Every popup in a condition keeps its listeners on the document. A drawer that a page takes away in the middle of a swipe keeps the marks of the swipe, and has them when it is shown again. One test of Base UI waits: "clears the backdrop data-swiping attribute when the drawer unmounts mid-swipe".
