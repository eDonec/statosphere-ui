# A `$context` value that follows state keeps its first value, in silence

Severity: high. `statosphere` 0.4.0 to 0.7.0. Wrong output without an error.

## Smallest code

```tsx
import type { Children } from "statosphere";

const Bar = $context<{ value: number }>({ value: 0 });

function Progress({ value, children }: { value: number; children: Children }) {
  return (
    <div role="progressbar">
      <Bar.Provider value={{ value }}>{children}</Bar.Provider>
    </div>
  );
}

function Value() {
  const bar = $use(Bar);
  return <span>{bar.value}</span>;
}

export function Demo() {
  let value = $state(13);
  return (
    <div>
      <button type="button" onClick={() => (value = 66)}>Go</button>
      <Progress value={value}><Value /></Progress>
    </div>
  );
}
```

## Expected

The text of `Value` becomes 66: the value of a provider is a prop like any other, and a consumer reads it as it reads a prop that follows state. A controlled compound component is exactly this: the page holds the state, the root takes it as a prop, the parts read it.

If that is not wanted, the provider is refused with a code.

## What happened

`stato check` and `stato build` accept it. The page shows 13 for ever: the provider writes the value of the build and nothing follows it.

`$context.live` does not help, because its fields are `$state` variables of the provider, and a `$state` made from a prop takes the first value only. Copying the prop into state in an effect is what the guide tells us not to do.

## Blocks

`ProgressValue` and `ProgressIndicator` under a value that changes (`progress-demo`, `progress-controlled`). Every other compound component whose value the page controls has the same shape: tabs, toggle group, radio group, accordion, select.

Still in 0.7.0: it compiles, and the text of `Value` stays 13.
