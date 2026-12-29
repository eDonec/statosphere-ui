# An optional function that no use passes is refused beside a context value that follows state

Severity: high for this library: it stops the build of the site. `statosphere` 0.9.0 (`a1b1d30cd`), refused with `SS1131` and `SS1900`.

## Smallest code

```tsx
import type { Children } from "statosphere";

const Bar = $context<{ value: number }>({ value: 0 });

function Value({ children }: { children?: (value: number) => Children }) {
  const bar = $use(Bar);
  return <span>{children ? children(bar.value) : bar.value}</span>;
}

function Page() {
  let count = $state(1);
  return (
    <div>
      <button type="button" onClick={() => (count += 1)}>More</button>
      <Bar.Provider value={{ value: count }}>
        <Value />
      </Bar.Provider>
    </div>
  );
}

export default () => <Page />;
```

## Expected

It compiles. The only use of `Value` passes no `children`, which is known in the build, so the binding is `bar.value` and its type is `number`.

## What happened

- `SS1131`: client code reads `children`, whose type `((value: number) => Children) | undefined` cannot be written into the page as JSON.
- `SS1900`: a text binding whose type is not `string` or `number` is not supported.

With `{bar.value}` in place of the condition it compiles, and the text follows the state.

0.8.0 (`0ee408f92`) builds the code above, but the text stays `1` after a click. So 0.9.0 refuses what was silently wrong before.

## Blocks

`ProgressValue` of `packages/ui/src/ui/progress.tsx`, line 111. `src/examples/form-state-password.tsx` gives `Progress` a value from state, and that stops the build of the whole site, although the example does not use `ProgressValue`.

In 0.8.1: it compiles, and the text stays 1 after a click.
