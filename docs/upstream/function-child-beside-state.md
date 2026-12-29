# A part that takes a function as its child is refused as soon as any page changes the value beside it

StatoSphere 0.9.0 (`release/0.9.0`, a1b1d30cd). Severity: high for 0.9.0. It stops the build of our library and of its test site.

## Code

```tsx src/components/bar.tsx
import type { Children } from "statosphere";

const Bar = $context<{ value: number }>();

export function Progress({ value, children }: { value: number; children?: Children }) {
  return (
    <Bar.Provider value={{ value }}>
      <div role="progressbar" aria-valuenow={value}>{children}</div>
    </Bar.Provider>
  );
}

export function ProgressValue({ children }: { children?: (value: number) => Children }) {
  const { value } = $use(Bar);
  return <span>{children ? children(value) : value}</span>;
}
```

```tsx src/pages/index.tsx
import { Progress, ProgressValue } from "../components/bar";

function Changing() {
  let value = $state(50);
  return (
    <div>
      <button type="button" onClick={() => (value = 77)}>Go on</button>
      <Progress value={value} />
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <Changing />
      <Progress value={3}><ProgressValue>{(value) => <b>{value} of 10</b>}</ProgressValue></Progress>
    </main>
  );
}
```

`Changing` has no `ProgressValue`. The only `ProgressValue` stands under a `value` that never changes.

## Expected

The page builds. The function runs in the build, as it does without `Changing`. An error is right only where a use has both, a function and a value that follows state, and it names that use.

## What happened

SS1131 and SS1900, both in `ProgressValue` at `children ? children(value) : value`. The message says that `value` follows state because of `<Progress value={…}>` in `Changing`. Its fix, `String(…)`, writes no elements, so it does not fit a function that returns JSX.

Whoever writes the library cannot prevent it: one page that changes `value` breaks the part for all other pages.

## What waits

`static/ChangingBar` in `packages/ui/test/site/src/cases/static.tsx` builds with 0.7.0. With 0.9.0 it breaks `ProgressValue` in `packages/ui/src/ui/progress.tsx`, and with it the site of the cases. The component is not changed.

In 0.8.1: `SS1001` for `Progress`, whose root is a provider.
