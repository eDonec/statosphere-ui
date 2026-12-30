# A behaviour is not stopped when a condition hides its element

Open in the local build 456d2973b of 0.10.0: the probe still sees the behaviour running.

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

The modal popups showed it too: taken away while open, a dialog left the one around it scaled back, and a menu left the page locked. `whileOpen` now looks for this itself with a `MutationObserver`, only while a popup is open.

## What the compiler's specification says today

Read in `SPEC.md` of StatoSphere on `release/0.9.0`, 0bf8cd4b2. What happened above is what it states, in five places:

- Section 14: the returned function "is used in dev and in a mount only".
- Section 8.10: while a side is hidden, "bindings, `$resource`, `$client` code and behaviours go on".
- Section 8.7: an instance in a side "is never started twice".
- Sections 11.2 and 14: when a row leaves its list, what a behaviour started goes on, "as with an element that is removed on any page".

A change is therefore a decision of the owner. Nothing is built, and the port does not need it before it is published.

## Proposal

1. When the element of a behaviour leaves the document, because a side of a condition is hidden or its row leaves the list, the function that the behaviour returned runs. An element that is moved within one task has not left.
2. When the element comes back, the behaviour starts again with the same props. With a `load`, it waits for that trigger again.
3. A behaviour that returns nothing starts once, as today. It has shown no way to undo its work, and a second start would double its listeners.
4. `$client` code stays as it is.

How: the script of a page already looks for new elements with a `MutationObserver` where a side was hidden at build. It would keep the returned functions there and call those whose element is no longer in the document. The code of components and of behaviours does not change. A late component needs nothing more for a behaviour that is still being fetched: it is not started once its element has gone. On the root of a component, the behaviour starts again after the component, with its own props.

Cost: 70 to 100 bytes on a page with a behaviour in a side or in a row of a client list. This is an estimate, not measured. A page whose sides are all shown at build and start at once has no observer today and would also pay for that. Every other page stays as it is.
