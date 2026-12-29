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

No test. Every popup in a condition keeps its listeners on the document after a page took it away, which costs work and memory, and no visitor sees it. The drawer did show it: taken away in the middle of a swipe it kept the marks of the swipe, and the drawer around it stayed scaled back. It now looks for this itself, with the `ResizeObserver` it has anyway, which also runs when its element leaves the page.
