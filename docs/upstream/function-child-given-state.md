# A component cannot give its state to a function that it gets as children

Severity: medium. StatoSphere 0.9.0 (`release/0.9.0`, 954cfc8e7). Refused with SS1131 and SS1900.

## Smallest code

```tsx src/components/root.tsx
import type { Children } from "statosphere";

export function Root({ children }: { children: (given: { payload: string | null }) => Children }) {
  let payload = $state<string | null>(null);
  return (
    <div>
      <button type="button" onClick={() => (payload = "one")}>One</button>
      <button type="button" onClick={() => (payload = "two")}>Two</button>
      {children({ payload })}
    </div>
  );
}
```

```tsx src/pages/index.tsx
import { Root } from "../components/root";

export default () => (
  <main>
    <Root>{({ payload }) => <p>Chosen {payload}</p>}</Root>
  </main>
);
```

## Expected

The build calls the function once and writes `<p>Chosen </p>`. `payload` in it is a live text: a press on "One" shows `Chosen one`, a press on "Two" shows `Chosen two`. The function is known where the component is used, so its markup can be compiled there with the parameter bound to the state of the component.

## What happened

- SS1131: the type of `children` cannot be written as JSON, because the function would have to go to the browser as data.
- SS1900: `{children({ payload })}` follows state and is neither text nor a number.

With `children: Children | ((given: …) => Children)`, which is what a component that takes both has, it is SS1900 and SS1003.

A function as children that gets only values the build knows works in 0.9.0.

## Blocks

`payload` of Base UI: several triggers share one popup, each trigger has a `payload`, and the popup shows the payload of the trigger that opened it. It is the function between the tags of Dialog, Alert Dialog, Popover, Dropdown Menu, Tooltip and Hover Card. shadcn/ui passes it on and has no example of it. Eleven tests of Base UI wait for it.

Built in 0.10.0, seen in the local build 6126b2c2a: `payload` works on every popup, also where no page gives a function. `packages/ui/test/browser/payload.test.ts` holds it.
