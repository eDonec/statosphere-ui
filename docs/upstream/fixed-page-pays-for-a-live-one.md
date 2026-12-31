# A fixed page ships the script that a live use on another page needs

Open in 0.12.0, and in the local build 96f417fee.

Severity: low. Nothing breaks. A page gets bigger because of a page it has nothing to do with.

## Smallest code

```tsx
const Field = ({ value, onValue }: { value?: string; onValue?: (value: string) => void }) => {
  let seen = $state(0);
  return <input value={value} data-seen={seen} onInput={() => (seen += 1)} onChange={(event) => onValue?.(event.currentTarget.value)} />;
};

export const Box = ({ value, onValue }: { value?: string; onValue?: (value: string) => void }) => (
  <p>
    <Field value={value} onValue={onValue} />
  </p>
);
```

```tsx
import { Box } from "../box";

export default () => <main><Box /></main>;
```

```tsx
import { Box } from "../box";

export default function Live() {
  let value = $state("a");
  return <main><Box value={value} onValue={(next) => (value = next)} /></main>;
}
```

## Expected

The first page gives `Box` neither a value nor a function. It loads the 202 bytes that count `seen`, as it does without the second page.

## What happened

With the second page in the site, the first one loads 1701 bytes (minified, without gzip): the code that keeps `value`, and the code of `Box`, which has no script otherwise. A part without any state of its own does not have the fault: there the first page stays at 0.

If one script for all uses of a component is meant to be, this is no fault but a cost to know of.

## What it blocks

Nothing. On the port's website the stock card of a preview is the first Combobox whose value follows state. `/docs/components/combobox/` grew by 461 bytes with gzip and `/preview/combobox-example/` by 565, and four pages with a Select by 155. Without `value` and `onValueChange` on that one card, the growth is gone (-2 and 2 bytes).
