# A component whose root is a provider cannot take a handler

Severity: high. `statosphere` 0.5.0. `Select` and `Combobox` can be shown, but no page can follow what is picked.

## Smallest code

```tsx
import type { Children } from "statosphere";

const Root = $context<{ first: string | null }>();

function Store({ value, onChange }: { value?: string; onChange?: (value: string) => void }) {
  return <input value={value ?? ""} onInput={(event) => onChange?.(event.currentTarget.value)} />;
}

function Choice({ first = null, onChange, children }: { first?: string | null; onChange?: (value: string) => void; children?: Children }) {
  return (
    <Root.Provider value={{ first }}>
      {children}
      <Store onChange={onChange} />
    </Root.Provider>
  );
}

export function Pager() {
  let size = $state("10");
  return (
    <div>
      <Choice first="10" onChange={(value) => (size = value)}>
        <p>Rows</p>
      </Choice>
      <output>{size}</output>
    </div>
  );
}
```

## Expected

It compiles. `Choice` does nothing with the handler but hand it to `Store`, which has one element and is where the script belongs.

## What happened

```text
SS1001 `Choice` is a live component and must return one HTML element.
The prop `onChange` is a handler, because `<Choice onChange={…}>` passes it.
```

One `<div>` inside the provider, around the children and `Store`, gives the same. In a library an element around the parts is no way out either: `Select` has none in shadcn's, and a layout such as `FieldLabel` beside `SelectTrigger` depends on it.

`value` from state meets the same refusal, and `SS1105` for `const first = value === undefined ? defaultValue : value` in the root.

## Blocks

`value`, `open`, `onValueChange` and `onOpenChange` of `Select`, which no example or test of ours uses yet, and `Combobox`, which is built the same way. `docs/held/blocks/dashboard-01` needs it twice: for the rows of a page, and for the range of the chart.

Still in 0.7.0: `SS1001` for `Choice`: it "must return one HTML element".
