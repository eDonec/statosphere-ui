# A component whose root is a context provider cannot take a handler or state

Severity: high. `statosphere` 0.5.0.

## Smallest code

```tsx
import type { Children } from "statosphere";

const Name = $context<string>("");

function Choice({ value, onPick, children }: { value: string; onPick?: (next: string) => void; children: Children }) {
  return (
    <Name.Provider value="choice">
      {children}
      <select data-value={value} onChange={(event) => onPick?.(event.currentTarget.value)} />
    </Name.Provider>
  );
}

export function Page() {
  let value = $state("a");
  return (
    <div>
      <Choice value={value} onPick={(next) => (value = next)}>
        <p>{value}</p>
      </Choice>
    </div>
  );
}
```

## Expected

It compiles. The provider writes no element, and `Choice` has several: the instance could live on the one that needs it, the `<select>`.

## What happened

`SS1001 Choice is a live component and must return one HTML element.`

## Blocks

`value`, `open`, `onValueChange` and `onOpenChange` of `Select`, as soon as a page passes state or a handler: `SS1001` at the provider, and `SS1105` for the plain value it works out. No example or test case passes one yet, so nothing was red. The website listens to the `change` event of the store of the select, which bubbles, and sets `data-value` on it, in `apps/www/src/lib/pick.ts`. That goes when this is there.

Still in 0.8.1: `SS1001` for `Choice`: it "must return one HTML element".
