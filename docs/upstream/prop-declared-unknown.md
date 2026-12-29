# A prop declared `unknown` cannot follow state

StatoSphere 0.9.0 (`release/0.9.0`, a1b1d30cd). Severity: high for Select and Combobox, and for any library with options.

## Smallest code

```tsx src/components/item.tsx
const keyOf = (value: unknown): string => (typeof value === "object" ? JSON.stringify(value) : String(value));

export function Item({ value }: { value: unknown }) {
  let told = $state("");
  return <button type="button" data-key={keyOf(value)} onClick={() => (told = keyOf(value))}>{told}</button>;
}
```

```tsx src/pages/index.tsx
import { Item } from "../components/item";

function Example() {
  let count = $state(0);
  return <div><button type="button" onClick={() => (count += 1)}>Add</button><Item value={count} /></div>;
}

export default function Home() {
  return <main><Example /></main>;
}
```

## Expected

It compiles. The page passes a `number`, which can be written into the page. The type of an option's value belongs to the page, so the component cannot name it.

## What happened

`SS1131` in the component: "Client code reads `value`, whose type `unknown` cannot be written into the page as JSON." One page that passes state is enough, and every other use is stopped with it.

A narrower type in the component is no way out. With `string | number | boolean | null | { [name: string]: string | number | boolean | null }`, `stato check` stops at `packages/ui/test/site/src/cases/combobox.tsx:456`, whose values are `{ value: unknown; label: Children }`, and dates, nested objects and interfaces in uses without state would be refused too.

## Blocks

`changing-rows/*`: rows of a Select and a Combobox that come from state.

Built on the branch `feat/page-functions` of statosphere, not yet released: each use that passes state is judged by the type of what it passes.
